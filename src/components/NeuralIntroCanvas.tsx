import { useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { NEURAL_GROWTH_FRAGMENT_SHADER } from '../shaders/growth.frag';
import { NEURAL_VERTEX_SHADER } from '../shaders/neural.vert';
import { MAX_WAVE_PULSES, type GrowthPhase, type WavePulse } from '../utils/neuralIntro';
import {
  computeIntroCameraState,
  computeSegmentDrawRatio,
  generateProceduralNeuralTree,
} from '../utils/proceduralBranching';

export interface NeuralInteractionState {
  targetMouseX: number;
  targetMouseY: number;
  mouseActive: number;
  buttonHover: number;
  buttonX: number;
  buttonY: number;
  waves: WavePulse[];
  clickX: number;
  clickY: number;
  // GSAP-choreographed continuous intro parameters
  pulse: number;
  branchGrowth: number;
  webMorph: number;
  cameraZoom: number;
  branchFade: number;
  phase: GrowthPhase;
}

interface NeuralIntroCanvasProps {
  interactionRef: RefObject<NeuralInteractionState>;
}

function detectWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      (probeCanvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probeCanvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return {
      supported: true,
      isSoftwareGl: /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu),
    };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

function NeuralFallbackCanvas({ active }: { active: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      data-testid="neural-intro-canvas"
      data-renderer-mode="fallback"
      className="absolute inset-0 h-full w-full bg-black transition-opacity duration-700"
      style={{ opacity: active ? 0.85 : 0 }}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="#e6f0ff" strokeOpacity="0.65" strokeWidth="1.2">
        <path d="M720 470 C 820 420, 960 360, 1180 240 C 1300 175, 1410 120, 1500 60" />
        <path d="M720 470 C 610 410, 460 320, 260 220 C 140 160, 40 110, -40 80" />
        <path d="M720 470 C 830 540, 980 650, 1210 780 C 1320 840, 1420 880, 1500 920" />
        <path d="M720 470 C 620 560, 470 680, 260 800 C 150 860, 50 900, -40 940" />
        <path d="M720 470 C 745 340, 780 210, 840 -40" />
        <path d="M720 470 C 700 610, 665 750, 620 940" />
      </g>
    </svg>
  );
}

const _tipDummy = new THREE.Object3D();

export function NeuralIntroCanvas({ interactionRef }: NeuralIntroCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const rawContainer = mountRef.current;
    if (!rawContainer) return;
    const container: HTMLDivElement = rawContainer;

    const { supported, isSoftwareGl } = detectWebGL();
    if (!supported) {
      setWebglFailed(true);
      return;
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 1);
    const maxDpr = isSoftwareGl ? 1 : isMobile ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);
    container.setAttribute('data-renderer-mode', isSoftwareGl ? 'webgl-software' : 'webgl');

    // Pass 1: Full-screen organic contour-line neural web blooming from the button center
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const waveUniforms = Array.from(
      { length: MAX_WAVE_PULSES },
      () => new THREE.Vector4(0.5, 0.5, 10, 0),
    );

    const bgUniforms = {
      uResolution: { value: new THREE.Vector2(width, height) },
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uButtonPos: { value: new THREE.Vector2(0.5, 0.42) },
      uButtonHover: { value: 0 },
      uWaves: { value: waveUniforms },
      uClickPos: { value: new THREE.Vector2(0.5, 0.42) },
      uPulse: { value: 0 },
      uBranchGrowth: { value: 0 },
      uWebMorph: { value: 0 },
      uCameraZoom: { value: 0 },
      uQuality: { value: isSoftwareGl || isMobile ? 0 : 1 },
    };

    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      uniforms: bgUniforms,
      vertexShader: NEURAL_VERTEX_SHADER,
      fragmentShader: NEURAL_GROWTH_FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    // Pass 2: Real 3D Procedural Glowing Branches growing physically from the «НАЧАТЬ» button center
    const fgScene = new THREE.Scene();
    const fgCamera = new THREE.PerspectiveCamera(46, Math.max(1, width) / Math.max(1, height), 0.1, 40);
    fgCamera.position.set(0, 0, 9.2);

    const treeRoot = new THREE.Group();
    fgScene.add(treeRoot);

    const tree = generateProceduralNeuralTree(9, 3);
    const branchEntries: Array<{
      line: THREE.Line;
      geo: THREE.BufferGeometry;
      mat: THREE.LineBasicMaterial;
      segment: (typeof tree.segments)[number];
      totalPts: number;
    }> = [];

    // Build smooth spline-sampled glowing organic curves for every recursive branch segment
    for (const seg of tree.segments) {
      const vecPts = seg.points.map((pt) => new THREE.Vector3(pt.x, pt.y, pt.z));
      const curve = new THREE.CatmullRomCurve3(vecPts);
      const sampled = curve.getPoints(seg.depth === 0 ? 28 : seg.depth === 1 ? 20 : 14);
      const geo = new THREE.BufferGeometry().setFromPoints(sampled);
      geo.setDrawRange(0, 0);

      const mat = new THREE.LineBasicMaterial({
        color: seg.depth <= 1 ? 0xffffff : 0xd6e6ff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const line = new THREE.Line(geo, mat);
      treeRoot.add(line);

      // Subtle glowing halo twin slightly offset for root/secondary nerve thickness
      if (seg.depth <= 1) {
        const haloLine = new THREE.Line(geo, mat);
        haloLine.position.set(0.014, 0.01, -0.02);
        treeRoot.add(haloLine);
      }

      branchEntries.push({ line, geo, mat, segment: seg, totalPts: sampled.length });
    }

    // Luminous leading growth tip sparks racing ahead of every actively growing branch
    const tipGeo = new THREE.SphereGeometry(1, 10, 8);
    const tipMat = new THREE.MeshBasicMaterial({
      color: 0xf4f9ff,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const maxTips = Math.min(48, branchEntries.length);
    const tipsMesh = new THREE.InstancedMesh(tipGeo, tipMat, maxTips);
    tipsMesh.frustumCulled = false;
    treeRoot.add(tipsMesh);

    // Subtle organic center spark at the button's exact 3D origin
    const coreGeo = new THREE.RingGeometry(0.18, 0.22, 48);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xeaf4ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const coreRing = new THREE.Mesh(coreGeo, coreMat);
    treeRoot.add(coreRing);

    renderer.autoClear = false;

    let frameId = 0;
    let isDisposed = false;
    let frameCount = 0;
    const startMs = performance.now();
    let lastMs = startMs;
    let smoothMouseX = 0.5;
    let smoothMouseY = 0.5;
    let smoothMouseActive = 0;
    let smoothButtonHover = 0;

    function projectUvToWorldOrigin(uvX: number, uvY: number) {
      const ndcX = uvX * 2 - 1;
      const ndcY = uvY * 2 - 1;
      const halfH = Math.tan(THREE.MathUtils.degToRad(fgCamera.fov * 0.5)) * fgCamera.position.z;
      const halfW = halfH * fgCamera.aspect;
      treeRoot.position.set(ndcX * halfW, ndcY * halfH, 0);
    }

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (isDisposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 70);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNext() {
      if (isDisposed) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    function tick() {
      if (isDisposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastMs) / 1000, 0.1);
      lastMs = now;
      const elapsedSec = (now - startMs) / 1000;

      const state = interactionRef.current;
      const mouseDamp = 1 - Math.exp(-5.5 * dt);
      smoothMouseX += (state.targetMouseX - smoothMouseX) * mouseDamp;
      smoothMouseY += (state.targetMouseY - smoothMouseY) * mouseDamp;
      smoothMouseActive += (state.mouseActive - smoothMouseActive) * (1 - Math.exp(-3.5 * dt));
      smoothButtonHover += (state.buttonHover - smoothButtonHover) * (1 - Math.exp(-6.0 * dt));

      // Update background organic contour web uniforms
      bgUniforms.uTime.value = reducedMotion ? 1.2 : elapsedSec;
      bgUniforms.uMouse.value.set(smoothMouseX, smoothMouseY);
      bgUniforms.uMouseActive.value = reducedMotion ? 0 : smoothMouseActive;
      bgUniforms.uButtonPos.value.set(state.buttonX, state.buttonY);
      bgUniforms.uButtonHover.value = smoothButtonHover;
      bgUniforms.uClickPos.value.set(state.clickX, state.clickY);
      bgUniforms.uPulse.value = state.pulse;
      bgUniforms.uBranchGrowth.value = state.branchGrowth;
      bgUniforms.uWebMorph.value = state.webMorph;
      bgUniforms.uCameraZoom.value = state.cameraZoom;

      for (let i = 0; i < MAX_WAVE_PULSES; i++) {
        const wave = state.waves[i];
        if (wave) {
          const age = Math.max(0, (now - wave.time) / 1000);
          waveUniforms[i].set(wave.x, wave.y, age, age < 2.4 ? wave.strength : 0);
        } else {
          waveUniforms[i].set(0.5, 0.5, 10, 0);
        }
      }

      // Smooth 3D camera zoom-in & cursor parallax
      const cx = (smoothMouseX - 0.5) * 2;
      const cy = (smoothMouseY - 0.5) * 2;
      const camState = computeIntroCameraState(
        state.cameraZoom,
        elapsedSec,
        cx,
        cy,
        reducedMotion,
      );
      fgCamera.position.set(camState.position.x, camState.position.y, camState.position.z);
      fgCamera.lookAt(camState.lookAt.x, camState.lookAt.y, camState.lookAt.z);

      // Anchor growing procedural branches to the exact «НАЧАТЬ» button center
      const originX = state.branchGrowth > 0.001 ? state.clickX : state.buttonX;
      const originY = state.branchGrowth > 0.001 ? state.clickY : state.buttonY;
      projectUvToWorldOrigin(originX, originY);

      // Subtle living rotation as branches expand
      treeRoot.rotation.z = Math.sin(elapsedSec * 0.25) * 0.03 * state.branchGrowth;

      // Update procedural branch draw ranges and glowing leading growth tips
      const growth = state.branchGrowth;
      const fadeOut = 1 - state.branchFade;
      let activeTipIndex = 0;

      for (let i = 0; i < branchEntries.length; i++) {
        const entry = branchEntries[i];
        const ratio = computeSegmentDrawRatio(entry.segment, growth);

        if (ratio <= 0.001 || fadeOut <= 0.01) {
          entry.geo.setDrawRange(0, 0);
          entry.mat.opacity = 0;
          continue;
        }

        const drawCount = Math.max(2, Math.floor(ratio * entry.totalPts));
        entry.geo.setDrawRange(0, drawCount);
        entry.mat.opacity = entry.segment.brightness * fadeOut * (0.55 + 0.45 * Math.min(1, ratio * 2.2));

        // Place a bright luminous tip spark on actively growing branches
        if (ratio > 0.04 && ratio < 0.99 && activeTipIndex < maxTips) {
          const posAttr = entry.geo.attributes.position;
          const idx = Math.min(posAttr.count - 1, drawCount - 1);
          const sparkSize = (0.042 - entry.segment.depth * 0.007) * fadeOut;
          _tipDummy.position.set(posAttr.getX(idx), posAttr.getY(idx), posAttr.getZ(idx));
          _tipDummy.scale.setScalar(Math.max(0.012, sparkSize));
          _tipDummy.updateMatrix();
          tipsMesh.setMatrixAt(activeTipIndex++, _tipDummy.matrix);
        }
      }

      for (let t = activeTipIndex; t < maxTips; t++) {
        _tipDummy.position.set(0, 0, -100);
        _tipDummy.scale.setScalar(0);
        _tipDummy.updateMatrix();
        tipsMesh.setMatrixAt(t, _tipDummy.matrix);
      }
      tipsMesh.instanceMatrix.needsUpdate = true;

      // Ignition center ring pulse from «НАЧАТЬ» button
      const ringScale = 1 + state.pulse * 4.5 + smoothButtonHover * 0.35;
      coreRing.scale.setScalar(ringScale);
      coreMat.opacity = Math.max(
        state.pulse * 0.72 * fadeOut,
        smoothButtonHover * 0.16 * (1 - Math.min(1, growth * 4)),
      );

      renderer.clear();
      renderer.render(bgScene, bgCamera);
      renderer.clearDepth();
      renderer.render(fgScene, fgCamera);

      frameCount += 1;
      if (frameCount <= 3 || frameCount % 4 === 0) {
        container.setAttribute('data-frame-count', String(frameCount));
        container.setAttribute('data-branch-growth', growth.toFixed(2));
      }

      scheduleNext();
    }

    tick();
    setReady(true);

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      renderer.setSize(nextW, nextH, false);
      bgUniforms.uResolution.value.set(nextW, nextH);
      fgCamera.aspect = Math.max(1, nextW) / Math.max(1, nextH);
      fgCamera.fov = nextW < 768 ? 56 : 46;
      fgCamera.updateProjectionMatrix();
    });
    resizeObserver.observe(container);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      bgGeo.dispose();
      bgMat.dispose();
      tipGeo.dispose();
      tipMat.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      for (const entry of branchEntries) {
        entry.geo.dispose();
        entry.mat.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactionRef]);

  if (webglFailed) {
    return <NeuralFallbackCanvas active={interactionRef.current.branchGrowth > 0.01} />;
  }

  return (
    <div
      ref={mountRef}
      data-testid="neural-intro-canvas"
      data-webgl-ready={ready ? 'true' : 'false'}
      aria-hidden="true"
      className="absolute inset-0 h-full w-full bg-black"
    />
  );
}
