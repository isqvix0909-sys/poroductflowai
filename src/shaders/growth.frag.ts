import { MAX_WAVE_PULSES } from '../utils/neuralIntro';
import { NEURAL_COMMON_GLSL } from './neuralCommon';

/**
 * Intro organic contour neural web shader.
 * Starts completely pure black (#000000) in idle state (with only a whisper-subtle
 * hover halo around «НАЧАТЬ»), then blooms outward along the exact expanding organic
 * frontier of the growing 3D procedural branches into the signature ProductFlow.ai
 * contour-line neural network.
 */
export const NEURAL_GROWTH_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform vec2 uButtonPos;
  uniform float uButtonHover;
  uniform vec4 uWaves[${MAX_WAVE_PULSES}];
  uniform vec2 uClickPos;
  uniform float uPulse;
  uniform float uBranchGrowth;
  uniform float uWebMorph;
  uniform float uCameraZoom;
  uniform float uQuality;

  ${NEURAL_COMMON_GLSL}

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    vec2 btn = (uButtonPos - 0.5) * vec2(aspect, 1.0);
    vec2 clickP = (uClickPos - 0.5) * vec2(aspect, 1.0);

    vec2 toMouse = p - m;
    float mDist = length(toMouse);
    float mouseFalloff = exp(-mDist * mDist * 4.5) * uMouseActive;
    vec2 mouseBend = -toMouse * (0.22 * mouseFalloff);

    float bDist = length(p - btn);
    float buttonAura = exp(-bDist * bDist * 14.0) * uButtonHover;

    vec2 waveBend = vec2(0.0);
    float waveGlow = 0.0;
    for (int i = 0; i < ${MAX_WAVE_PULSES}; i++) {
      vec4 w = uWaves[i];
      if (w.w > 0.001) {
        vec2 wp = (w.xy - 0.5) * vec2(aspect, 1.0);
        vec2 fromW = p - wp;
        float wd = length(fromW);
        float radius = w.z * 0.78;
        float ring = exp(-pow((wd - radius) * 12.5, 2.0)) * exp(-w.z * 1.6) * w.w;
        waveGlow += ring;
        waveBend += normalize(fromW + vec2(0.0001)) * ring * 0.06;
      }
    }

    // Subtle zoom compression synced with the 3D PerspectiveCamera zoom-in
    float zoomScale = 1.0 - uCameraZoom * 0.16;
    vec2 zoomedP = p * zoomScale;

    // Asymmetric spatial density matching the homepage's persistent neural web
    float focalShift = smoothstep(-0.75, 0.75, zoomedP.x - 0.35 * aspect);
    float densityBias = 0.94 + 0.34 * focalShift;
    vec2 baseCoord = (zoomedP + mouseBend * 0.32 + waveBend) * (2.15 * densityBias) + vec2(0.55, 0.12);
    vec2 warped = baseCoord + biologicalWarp(baseCoord, uTime * 0.82);

    vec4 v1 = organicVoronoi(warped, uTime * 0.85, 0.20);
    float wallW1 = 0.046 + 0.052 * v1.z + 0.008 * sin(uTime * 0.46 + v1.w) + 0.025 * uPulse;
    float sdf1 = v1.x - wallW1;

    vec2 rendered1 = renderOrganicField(
      sdf1,
      v1.y,
      v1.z,
      v1.w,
      44.0,
      uTime * 0.88,
      waveGlow + uPulse * 0.8
    );

    float lum = rendered1.x;
    float coverage = rendered1.y;

    // Subtle secondary depth contour filaments for 3D richness
    if (uQuality > 0.5 && uWebMorph > 0.01) {
      vec2 depthCoord = baseCoord * 1.58 + vec2(-2.14, 1.85);
      vec4 v2 = organicVoronoi(depthCoord + biologicalWarp(depthCoord, uTime * 0.5) * 0.52, uTime * 0.55, 0.19);
      float sdf2 = v2.x - (0.032 + 0.034 * v2.z);
      vec2 sub = renderOrganicField(sdf2, v2.y, v2.z, v2.w, 34.0, uTime * 0.65, waveGlow * 0.4);
      lum = max(lum, sub.x * 0.22);
    }

    // Irregular organic radial expansion mask radiating directly from the «НАЧАТЬ» button center
    vec2 fromClick = p - clickP;
    float clickDist = length(fromClick);
    float clickAngle = atan(fromClick.y, fromClick.x);

    float organicFrontWarp =
      sin(clickAngle * 6.0 + sin(clickDist * 4.8) * 1.35) * 0.16 +
      cos(clickAngle * 11.0 - clickDist * 3.6) * 0.10 +
      sin(clickAngle * 3.0 + 0.9) * 0.12;

    float expandFront = uWebMorph * 2.15 + organicFrontWarp * (0.22 + 0.78 * uWebMorph);
    float morphMask = uWebMorph > 0.001
      ? smoothstep(expandFront + 0.22, expandFront - 0.18, clickDist)
      : 0.0;

    // In idle state: pure black screen with only a whisper-quiet contour glint on button hover
    float hoverHint = buttonAura * 0.24 * (1.0 - smoothstep(0.0, 0.2, uBranchGrowth));
    float revealWeight = clamp(max(morphMask * smoothstep(0.0, 0.28, uWebMorph), hoverHint), 0.0, 1.0);

    // Match homepage's right-biased focus and serene left reading pocket as the morph completes
    float distFromFocal = length(vec2((p.x - 0.82 * aspect * 0.42) * 0.85, p.y * 0.95));
    float focalPresence = mix(0.45, 1.0, exp(-distFromFocal * distFromFocal * 0.76));
    vec2 readOffset = vec2((p.x + 0.64 * aspect * 0.36) * 1.05, p.y * 1.15);
    float readPocket = 1.0 - 0.78 * exp(-dot(readOffset, readOffset) * 1.65);
    float targetHomeEnvelope = 0.9 * focalPresence * readPocket;

    float envelope = mix(1.05, targetHomeEnvelope, smoothstep(0.55, 1.0, uWebMorph));
    float finalLum = lum * revealWeight * envelope;

    // Luminous ignition ring & warm-silver expanding growth edge
    if (uPulse > 0.001) {
      float pulseRadius = (1.0 - uPulse) * 0.34 + 0.02;
      float pulseRing = exp(-pow((clickDist - pulseRadius) * 26.0, 2.0)) * uPulse;
      float pulseCore = exp(-clickDist * clickDist * 110.0) * uPulse;
      finalLum += pulseRing * 0.75 + pulseCore * 0.95;
    }

    if (uWebMorph > 0.02 && uWebMorph < 0.96) {
      float frontierGlow = exp(-pow((clickDist - expandFront) * 13.0, 2.0)) * (1.0 - uWebMorph * 0.65);
      finalLum += frontierGlow * (0.16 + 0.55 * coverage);
    }

    // Subtle cool silver-mercury tint on highlights against pure #000000 black
    vec3 silverTint = mix(vec3(0.86, 0.91, 0.98), vec3(1.0), clamp(finalLum * 1.1, 0.0, 1.0));
    gl_FragColor = vec4(silverTint * clamp(finalLum, 0.0, 1.0), 1.0);
  }
`;
