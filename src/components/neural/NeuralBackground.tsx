import { useEffect, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import type { ScrollMotionState } from '../../hooks/useLenis';
import { NEURAL_BACKGROUND_FRAGMENT_SHADER } from '../../shaders/neural.frag';
import { NEURAL_VERTEX_SHADER } from '../../shaders/neural.vert';
import { computeQuasiPeriodicCamera } from '../../utils/liveBackground3D';
import { computeSectionFieldProfile, type NeuralIntensityLevel } from '../../utils/neuralField';
import { MAX_WAVE_PULSES, normalizeViewportPoint } from '../../utils/neuralIntro';
import { subscribeNeuralPulse } from './neuralPulseBus';

interface NeuralBackgroundProps {
  scrollRef: RefObject<ScrollMotionState>;
  intensityOverride?: NeuralIntensityLevel;
}

interface WaveSlot {
  x: number;
  y: number;
  age: number;
  strength: number;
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

const INTENSITY_MULTIPLIER: Record<NeuralIntensityLevel, number> = {
  subtle: 0.65,
  medium: 0.85,
  high: 1.05,
};

function NeuralBackgroundFallback() {
  return (
    <div
      data-testid="neural-background-canvas"
      data-live-3d="false"
      data-renderer-mode="fallback"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-black"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full opacity-45"
        fill="none"
      >
        <g stroke="#e6eefc" strokeOpacity="0.52" strokeWidth="1.2">
          <path d="M920 -40 C 860 200, 1020 340, 1180 420 C 1320 490, 1410 610, 1480 820" />
          <path d="M540 -40 C 720 180, 910 290, 1180 420 C 980 560, 740 720, 520 940" />
          <path d="M1480 140 C 1280 240, 1120 310, 960 440 C 780 580, 420 710, -40 820" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Persistent unified ProductFlow.ai live neural background.
 * Pass 1 renders the intricate organic contour-line neural network shader
 * matching the intro morph 1-to-1, synchronized with continuous quasi-periodic 3D
 * camera drift, scroll travel, cursor field bend, and click pulse waves.
 * Pass 2 layers real 3D spatial depth nodes & subtle peripheral neural arcs
 * rendered through a live PerspectiveCamera for genuine multi-depth parallax.
 */
export function NeuralBackground({ scrollRef, intensityOverride }: NeuralBackgroundProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const overrideRef = useRef(intensityOverride);
  overrideRef.current = intensityOverride;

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

    renderer.autoClear = false;
    renderer.setClearColor(0x000000, 1);
    const maxDpr = isSoftwareGl ? 1 : isMobile ? 1.5 : 2;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));

    const initialW = container.clientWidth || window.innerWidth;
    const initialH = container.clientHeight || window.innerHeight;
    renderer.setSize(initialW, initialH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    container.setAttribute('data-renderer-mode', isSoftwareGl ? 'webgl-software' : 'webgl');

    // Pass 1: Organic contour-line neural network shader quad
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const waveSlots: WaveSlot[] = Array.from({ length: MAX_WAVE_PULSES }, () => ({
      x: 0.5,
      y: 0.5,
      age: 99,
      strength: 0,
    }));
    const waveUniforms = Array.from({ length: MAX_WAVE_PULSES }, () => new THREE.Vector4(0.5, 0.5, 99, 0));

    const bgUniforms = {
      uResolution: { value: new THREE.Vector2(initialW, initialH) },
      uTime: { value: 0 },
      uScroll: { value: scrollRef.current.progress },
      uScrollVel: { value: 0 },
      uIntensity: { value: 0.9 },
      uDensity: { value: 2.15 },
      uFocalX: { value: 0.82 },
      uReadMaskX: { value: -0.64 },
      uReadMaskStrength: { value: 0.78 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uWaves: { value: waveUniforms },
      uCameraDrift: { value: new THREE.Vector3(0, 0, 0) },
      uQuality: { value: isSoftwareGl || isMobile ? 0 : 1 },
    };

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    const quadMat = new THREE.ShaderMaterial({
      vertexShader: NEURAL_VERTEX_SHADER,
      fragmentShader: NEURAL_BACKGROUND_FRAGMENT_SHADER,
      uniforms: bgUniforms,
      depthWrite: false,
      depthTest: false,
    });
    const quadMesh = new THREE.Mesh(quadGeo, quadMat);
    bgScene.add(quadMesh);

    // Live 3D PerspectiveCamera drives continuous quasi-periodic spatial parallax & depth breathing
    const depthCamera = new THREE.PerspectiveCamera(44, initialW / Math.max(1, initialH), 0.1, 60);
    depthCamera.position.set(0, 0.18, 8.6);

    let nextWaveIndex = 0;
    const spawnWave = (normX: number, normY: number, strength: number) => {
      const slot = waveSlots[nextWaveIndex % MAX_WAVE_PULSES];
      nextWaveIndex += 1;
      slot.x = THREE.MathUtils.clamp(normX, 0, 1);
      slot.y = THREE.MathUtils.clamp(normY, 0, 1);
      slot.age = 0;
      slot.strength = THREE.MathUtils.clamp(strength, 0.2, 1.4);
    };

    let targetMouseX = 0.5;
    let targetMouseY = 0.5;
    let smoothMouseX = 0.5;
    let smoothMouseY = 0.5;
    let targetMouseActive = 0;
    let smoothMouseActive = 0;
    let smoothScroll = scrollRef.current.progress;
    let smoothVelocity = 0;
    let lastWaveSpawnMs = 0;

    const onPointerMove = (event: PointerEvent) => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      const nx = THREE.MathUtils.clamp(event.clientX / w, 0, 1);
      const ny = THREE.MathUtils.clamp(1 - event.clientY / h, 0, 1);
      targetMouseX = nx;
      targetMouseY = ny;
      targetMouseActive = 1;

      const now = performance.now();
      if (!reducedMotion && now - lastWaveSpawnMs > 280) {
        lastWaveSpawnMs = now;
        spawnWave(nx, ny, 0.32);
      }
    };

    const onPointerLeave = () => {
      targetMouseActive = 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      targetMouseX = THREE.MathUtils.clamp(touch.clientX / w, 0, 1);
      targetMouseY = THREE.MathUtils.clamp(1 - touch.clientY / h, 0, 1);
      targetMouseActive = 0.85;
    };

    const unsubscribePulse = subscribeNeuralPulse(({ clientX, clientY, strength }) => {
      if (reducedMotion) return;
      const norm = normalizeViewportPoint(clientX, clientY, window.innerWidth, window.innerHeight);
      spawnWave(norm.x, norm.y, Math.max(0.45, strength * 0.95));
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    let frameId = 0;
    let isDisposed = false;
    let frameCount = 0;
    let startMs = performance.now();
    let lastMs = startMs;
    let hiddenAtMs: number | null = null;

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
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function scheduleNext() {
      if (isDisposed || document.hidden) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    function renderFrame(now: number) {
      const dt = Math.min(Math.max((now - lastMs) / 1000, 0.001), 0.1);
      lastMs = now;
      const elapsedSec = (now - startMs) / 1000;

      const mouseDamp = 1 - Math.exp(-4.2 * dt);
      smoothMouseX += (targetMouseX - smoothMouseX) * mouseDamp;
      smoothMouseY += (targetMouseY - smoothMouseY) * mouseDamp;
      smoothMouseActive += (targetMouseActive - smoothMouseActive) * (1 - Math.exp(-3.4 * dt));

      const scrollDamp = 1 - Math.exp(-5.8 * dt);
      smoothScroll += (scrollRef.current.progress - smoothScroll) * scrollDamp;
      smoothVelocity += (scrollRef.current.velocity - smoothVelocity) * (1 - Math.exp(-5.0 * dt));

      for (let i = 0; i < MAX_WAVE_PULSES; i += 1) {
        const slot = waveSlots[i];
        if (slot.strength > 0.001) {
          slot.age += dt * 1.15;
          if (slot.age > 2.8) {
            slot.strength = 0;
          }
        }
        waveUniforms[i].set(slot.x, slot.y, slot.age, slot.strength);
      }

      const cursorNdcX = (smoothMouseX - 0.5) * 2;
      const cursorNdcY = (smoothMouseY - 0.5) * 2;

      const camPose = computeQuasiPeriodicCamera(
        elapsedSec,
        smoothScroll,
        cursorNdcX,
        cursorNdcY,
        reducedMotion,
      );
      depthCamera.position.set(camPose.position.x, camPose.position.y, camPose.position.z);
      depthCamera.lookAt(camPose.lookAt.x, camPose.lookAt.y, camPose.lookAt.z);
      depthCamera.rotateZ(camPose.roll);

      const profile = computeSectionFieldProfile(smoothScroll);
      const scaleMult = overrideRef.current ? INTENSITY_MULTIPLIER[overrideRef.current] : 1;

      bgUniforms.uTime.value = reducedMotion ? 0 : elapsedSec;
      bgUniforms.uScroll.value = smoothScroll;
      bgUniforms.uScrollVel.value = smoothVelocity;
      bgUniforms.uIntensity.value = profile.intensity * scaleMult;
      bgUniforms.uDensity.value = profile.density;
      bgUniforms.uFocalX.value = profile.focalX;
      bgUniforms.uReadMaskX.value = profile.readMaskX;
      bgUniforms.uReadMaskStrength.value = profile.readMaskStrength;
      bgUniforms.uMouse.value.set(smoothMouseX, smoothMouseY);
      bgUniforms.uMouseActive.value = smoothMouseActive;
      bgUniforms.uCameraDrift.value.set(
        camPose.position.x,
        camPose.position.y - 0.18 + smoothScroll * 2.15,
        camPose.position.z - 8.6,
      );

      renderer.clear();
      renderer.render(bgScene, bgCamera);

      frameCount += 1;
      if (frameCount <= 3 || frameCount % 4 === 0) {
        const cameraPosText = `${camPose.position.x.toFixed(3)},${camPose.position.y.toFixed(3)},${camPose.position.z.toFixed(3)}`;
        container.setAttribute('data-frame-count', String(frameCount));
        container.setAttribute('data-camera-pos', cameraPosText);
        container.setAttribute('data-elapsed-sec', elapsedSec.toFixed(2));
      }
    }

    function tick() {
      if (isDisposed || document.hidden) return;
      renderFrame(performance.now());
      scheduleNext();
    }

    const onVisibilityChange = () => {
      if (isDisposed) return;
      if (document.hidden) {
        hiddenAtMs = performance.now();
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
      } else {
        const now = performance.now();
        if (hiddenAtMs !== null) {
          startMs += now - hiddenAtMs;
          hiddenAtMs = null;
        }
        lastMs = now;
        scheduleNext();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    renderFrame(startMs);
    setReady(true);
    scheduleNext();

    const resizeObserver = new ResizeObserver(() => {
      if (isDisposed) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || window.innerHeight;
      renderer.setSize(nextW, nextH, false);
      bgUniforms.uResolution.value.set(nextW, nextH);
      depthCamera.aspect = nextW / Math.max(1, nextH);
      depthCamera.updateProjectionMatrix();
      renderFrame(performance.now());
    });
    resizeObserver.observe(container);

    return () => {
      isDisposed = true;
      unsubscribePulse();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      quadGeo.dispose();
      quadMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollRef]);

  if (webglFailed) {
    return <NeuralBackgroundFallback />;
  }

  return (
    <div
      ref={mountRef}
      data-testid="neural-background-canvas"
      data-live-3d="true"
      data-webgl-ready={ready ? 'true' : 'false'}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full bg-black"
    />
  );
}
