import { MAX_WAVE_PULSES } from '../utils/neuralIntro';
import { NEURAL_COMMON_GLSL } from './neuralCommon';

export const NEURAL_BACKGROUND_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uResolution;
  uniform float uTime;
  uniform float uScroll;
  uniform float uScrollVel;
  uniform float uIntensity;
  uniform float uDensity;
  uniform float uFocalX;
  uniform float uReadMaskX;
  uniform float uReadMaskStrength;
  uniform vec2 uMouse;
  uniform float uMouseActive;
  uniform vec4 uWaves[${MAX_WAVE_PULSES}];
  uniform vec3 uCameraDrift;
  uniform float uQuality;

  ${NEURAL_COMMON_GLSL}

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);

    // Subtle organic cursor field: bends nearby pathways and expands intersections
    vec2 toMouse = p - m;
    float mDist = length(toMouse);
    float mouseFalloff = exp(-mDist * mDist * 4.5) * uMouseActive;
    vec2 mouseBend = -toMouse * (0.24 * mouseFalloff);
    float localExpand = 0.030 * exp(-mDist * mDist * 6.5) * uMouseActive;

    // Travelling pulse waves from cursor motion and button clicks
    vec2 waveBend = vec2(0.0);
    float waveGlow = 0.0;
    float waveExpand = 0.0;
    for (int i = 0; i < ${MAX_WAVE_PULSES}; i++) {
      vec4 w = uWaves[i];
      if (w.w > 0.001) {
        vec2 wp = (w.xy - 0.5) * vec2(aspect, 1.0);
        vec2 fromW = p - wp;
        float wd = length(fromW);
        float radius = w.z * 0.85;
        float ring = exp(-pow((wd - radius) * 11.5, 2.0)) * exp(-w.z * 1.45) * w.w;
        waveGlow += ring;
        waveExpand += ring * 0.045;
        waveBend += normalize(fromW + vec2(0.0001)) * ring * 0.075;
      }
    }

    // Continuous autonomous 3D camera drift & gentle depth breathing
    vec2 cameraPan = uCameraDrift.xy * 0.115;
    float cameraZoomScale = 1.0 + uCameraDrift.z * 0.032 + sin(uTime * 0.32) * 0.022;
    vec2 pView = p * cameraZoomScale + cameraPan;

    // Gentle perpetual organic glide so the network feels calmly alive even at rest
    vec2 ambientDrift = vec2(
      sin(uTime * 0.24) * 0.16 + cos(uTime * 0.17) * 0.08,
      -uTime * 0.048 + cos(uTime * 0.21) * 0.11
    );

    // Continuous vertical organism travel synchronized with scroll progress
    float scrollTravel = uScroll * 3.15;
    float horizontalSway = sin(uScroll * 4.8) * 0.24;

    // Asymmetric spatial density shifts gracefully along the page narrative
    float focalShift = smoothstep(-0.75, 0.75, (pView.x - uFocalX * aspect * 0.45));
    float densityBias = 0.92 + 0.36 * focalShift;

    vec2 baseCoord = (pView + mouseBend * 0.34 + waveBend) * (uDensity * densityBias)
      + vec2(0.55 + horizontalSway, -scrollTravel + 0.12)
      + ambientDrift;
    vec2 warped = baseCoord + biologicalWarp(baseCoord, uTime * 0.95 + uScroll * 0.9);

    vec4 v1 = organicVoronoi(warped, uTime * 0.92, 0.21);
    float wallW1 =
      0.046 +
      0.052 * v1.z +
      0.013 * sin(uTime * 0.85 + v1.w) +
      localExpand +
      waveExpand +
      abs(uScrollVel) * 0.014;

    float sdf = v1.x - wallW1;
    float contourScalar = v1.y;
    float junction = v1.z;
    float phase = v1.w;

    // Secondary depth layer — subtle ghostly deeper filament web with stronger 3D parallax
    float secondaryLum = 0.0;
    if (uQuality > 0.5) {
      vec2 depthCoord =
        baseCoord * 1.62 +
        vec2(-2.14, 1.85 - scrollTravel * 0.45) +
        cameraPan * 2.4 +
        ambientDrift * 0.65;
      vec4 v2 = organicVoronoi(depthCoord + biologicalWarp(depthCoord, uTime * 0.62) * 0.58, uTime * 0.65, 0.20);
      float sdf2 = v2.x - (0.032 + 0.034 * v2.z);
      vec2 sub = renderOrganicField(sdf2, v2.y, v2.z, v2.w, 34.0, uTime * 0.78, waveGlow * 0.5);
      secondaryLum = sub.x * 0.22;
    }

    vec2 rendered = renderOrganicField(
      sdf,
      contourScalar,
      junction,
      phase,
      44.0,
      uTime * 0.95,
      waveGlow
    );

    float primaryLum = rendered.x;
    float coverage = rendered.y;

    // Combine primary foreground organism and secondary deep neural filaments
    float lum = max(primaryLum, secondaryLum);

    // Subtle spatial focus mask so the neural structure surges on one side while preserving crisp text contrast
    float distFromFocal = length(vec2((p.x - uFocalX * aspect * 0.42) * 0.85, p.y * 0.95));
    float focalPresence = mix(0.45, 1.0, exp(-distFromFocal * distFromFocal * 0.76));

    // Readability pocket over primary copy zones (soft organic attenuation, no harsh edges)
    vec2 readOffset = vec2((p.x - uReadMaskX * aspect * 0.36) * 1.05, p.y * 1.15);
    float readPocket = 1.0 - uReadMaskStrength * exp(-dot(readOffset, readOffset) * 1.65);

    // Final intensity envelope per section (Subtle / Medium / High)
    lum *= uIntensity * focalPresence * readPocket;

    // Gentle travelling synaptic shimmer gliding continuously across the organic walls
    float ambientSynapse = 0.5 + 0.5 * sin(uTime * 1.15 - p.x * 2.6 + p.y * 1.9 + phase * 0.5);
    lum += coverage * pow(ambientSynapse, 3.0) * 0.13 * uIntensity * focalPresence * readPocket;

    // Interactive cursor & pulse illumination along the actual organic contours
    lum += coverage * (waveGlow * 0.46 + mouseFalloff * 0.14) * (0.45 + 0.55 * uIntensity);

    // Subtle cool silver-white highlight tint matching the intro bloom against pure #000000 black
    float clampedLum = clamp(lum, 0.0, 1.0);
    vec3 silverTint = mix(vec3(0.86, 0.91, 0.98), vec3(1.0), clamp(clampedLum * 1.1, 0.0, 1.0));
    gl_FragColor = vec4(silverTint * clampedLum, 1.0);
  }
`;
