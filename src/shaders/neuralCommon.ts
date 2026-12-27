export const NEURAL_COMMON_GLSL = `
  vec2 hash22(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.xx + p3.yz) * p3.zy);
  }

  float smin(float a, float b, float k) {
    float h = max(k - abs(a - b), 0.0) / k;
    return min(a, b) - h * h * k * 0.25;
  }

  vec2 biologicalWarp(vec2 p, float t) {
    float wx = sin(p.y * 1.14 + t * 0.42) * 0.22 + cos(p.x * 0.84 - t * 0.34) * 0.15;
    float wy = cos(p.x * 1.22 - t * 0.38) * 0.22 + sin(p.y * 0.91 + t * 0.46) * 0.15;
    return vec2(wx, wy);
  }

  // Returns vec4(exactSmoothBorderDist, smoothF1ForContours, junctionFactor, cellPhase)
  vec4 organicVoronoi(vec2 x, float t, float filletK) {
    vec2 n = floor(x);
    vec2 f = fract(x);

    vec2 mg = vec2(0.0);
    vec2 mr = vec2(0.0);
    float md = 8.0;
    float smoothF1 = 8.0;
    float secondD = 8.0;
    float thirdD = 8.0;
    float cellPhase = 0.0;

    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = vec2(float(i), float(j));
        vec2 h = hash22(n + g);
        float speedA = 0.32 + h.x * 0.34;
        float speedB = 0.28 + h.y * 0.36;
        vec2 o = 0.5 + 0.43 * sin(t * vec2(speedA, speedB) + 6.28318 * h);
        vec2 r = g + o - f;
        float d = length(r);

        smoothF1 = smin(smoothF1, d, 0.42);

        if (d < md) {
          thirdD = secondD;
          secondD = md;
          md = d;
          mr = r;
          mg = g;
          cellPhase = h.x * 6.28318;
        } else if (d < secondD) {
          thirdD = secondD;
          secondD = d;
        } else if (d < thirdD) {
          thirdD = d;
        }
      }
    }

    float borderDist = 8.0;
    for (int j = -1; j <= 1; j++) {
      for (int i = -1; i <= 1; i++) {
        vec2 g = mg + vec2(float(i), float(j));
        vec2 h = hash22(n + g);
        float speedA = 0.32 + h.x * 0.34;
        float speedB = 0.28 + h.y * 0.36;
        vec2 o = 0.5 + 0.43 * sin(t * vec2(speedA, speedB) + 6.28318 * h);
        vec2 r = g + o - f;
        vec2 diff = r - mr;
        if (dot(diff, diff) > 0.0001) {
          float edgeD = dot(0.5 * (mr + r), normalize(diff));
          borderDist = smin(borderDist, edgeD, filletK);
        }
      }
    }

    float junction = smoothstep(0.46, 0.04, thirdD - md);
    return vec4(borderDist, smoothF1, junction, cellPhase);
  }

  vec2 renderOrganicField(
    float sdf,
    float contourScalar,
    float junction,
    float cellPhase,
    float contourFreq,
    float t,
    float waveGlow
  ) {
    float aa = max(fwidth(sdf), 0.0018);
    float inside = 1.0 - smoothstep(-aa, aa, sdf);

    float rimWidth = 0.0075 + aa * 0.55;
    float outerRim = smoothstep(rimWidth, rimWidth * 0.12, abs(sdf));
    float outerHalo = exp(-max(sdf, 0.0) * 38.0) * 0.30;

    float phaseFlow = t * (0.78 + 0.22 * sin(cellPhase)) + waveGlow * 2.1;
    float field = contourScalar * contourFreq - phaseFlow;
    float df = max(fwidth(field), 0.05);
    float tri = abs(fract(field) - 0.5);
    float lineThickness = 0.086;
    float contour = 1.0 - smoothstep(lineThickness - df * 0.5, lineThickness + df * 0.5, tri);

    float hubPulse = 0.84 + 0.16 * sin(t * 1.65 + cellPhase) * junction;
    float interior = mix(0.014, 0.92 * hubPulse, contour);

    float lum = inside * interior;
    lum = max(lum, outerRim * 0.96);
    lum += outerHalo * (1.0 - inside);
    return vec2(lum, inside);
  }
`;
