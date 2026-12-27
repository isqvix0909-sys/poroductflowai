import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
} from 'react';
import { EASE_OUT_EXPO } from '../../data/content';
import { useLanguage } from '../../i18n/LanguageContext';
import { computeCardTilt, SPRING_TILT } from '../../utils/motion';
import {
  buildDeformedSegmentPath,
  buildOrganicTravelCurve,
  computeTravelDurationMs,
  computeWaveHighlight,
  curveToSvgPath,
  easeOrganicTravel,
  sampleCubicBezier,
  sampleCurveTrail,
  type CubicCurve,
  type Point2D,
} from '../../utils/workflowCurve';
import { emitNeuralPulse } from './neuralPulseBus';
import { OrganicButton } from '../ui/OrganicButton';

export interface WorkflowNodeItem {
  id: string;
  index: string;
  title: string;
  shortDescription?: string;
  summary: string;
  secondaryNote?: string;
  outcomeLabel?: string;
  x: number;
  y: number;
}

interface AnimatedWorkflowProps<T extends WorkflowNodeItem> {
  workflowId: string;
  nodes: T[];
  variant: 'solutions' | 'process';
  viewBoxWidth: number;
  viewBoxHeight: number;
  ambientContours?: string[];
  scrollProgress?: number;
  controlledActiveIndex?: number;
  onActiveChange?: (index: number, isUserInteraction: boolean) => void;
  actionLabel?: string;
  onAction?: (activeNode: T) => void;
  ariaLabel: string;
  testId?: string;
}

interface LiveMotionState {
  pos: Point2D;
  curve: CubicCurve;
  travelStartMs: number | null;
  travelDurationMs: number;
  travelProgress: number;
  arrivalStartMs: number | null;
  arrivalNodeIndex: number;
  cursorTargetSvg: Point2D | null;
  cursorSmoothSvg: Point2D | null;
  cursorActive: number;
  launchStartMs: number | null;
  launchDurationMs: number;
  hoveredNodeIndex: number | null;
}

export function AnimatedWorkflow<T extends WorkflowNodeItem>({
  workflowId,
  nodes,
  variant,
  viewBoxWidth,
  viewBoxHeight,
  ambientContours = [],
  scrollProgress = 0.5,
  controlledActiveIndex,
  onActiveChange,
  actionLabel,
  onAction,
  ariaLabel,
  testId,
}: AnimatedWorkflowProps<T>) {
  const { isEn } = useLanguage();
  const uid = useId().replace(/:/g, '');
  const glowFilterId = `neural-particle-glow-${uid}`;

  const [internalActive, setInternalActive] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [isLaunching, setIsLaunching] = useState(false);

  const activeIndex =
    controlledActiveIndex !== undefined
      ? Math.max(0, Math.min(nodes.length - 1, controlledActiveIndex))
      : internalActive;
  const activeNode = nodes[activeIndex] ?? nodes[0];

  const containerRef = useRef<HTMLDivElement>(null);
  const spotRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Direct SVG DOM refs for zero-re-render 60fps particle travel, trails, waves & Bézier deformation
  const particleGroupRef = useRef<SVGGElement>(null);
  const particleCoreRef = useRef<SVGCircleElement>(null);
  const particleHaloRef = useRef<SVGCircleElement>(null);
  const trailPrimaryRef = useRef<SVGPathElement>(null);
  const trailGhostARef = useRef<SVGPathElement>(null);
  const trailGhostBRef = useRef<SVGPathElement>(null);
  const travelBridgeRef = useRef<SVGPathElement>(null);
  const arrivalRippleRef = useRef<SVGCircleElement>(null);
  const arrivalOuterRippleRef = useRef<SVGCircleElement>(null);
  const segmentGlowRefs = useRef<(SVGPathElement | null)[]>([]);
  const segmentCoreRefs = useRef<(SVGPathElement | null)[]>([]);
  const nodeWaveRingRefs = useRef<(SVGCircleElement | null)[]>([]);
  const nodeOuterRingRefs = useRef<(SVGCircleElement | null)[]>([]);

  const launchTimeoutRef = useRef<number | null>(null);
  const rafIdRef = useRef<number>(0);
  const reducedMotionRef = useRef(false);
  const prevActiveIndexRef = useRef(activeIndex);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;
  const scrollProgressRef = useRef(scrollProgress);
  scrollProgressRef.current = scrollProgress;

  const initialNode = nodes[activeIndex] ?? { x: 0, y: 0 };
  const motionRef = useRef<LiveMotionState>({
    pos: { x: initialNode.x, y: initialNode.y },
    curve: buildOrganicTravelCurve(
      { x: initialNode.x, y: initialNode.y },
      { x: initialNode.x, y: initialNode.y },
    ),
    travelStartMs: null,
    travelDurationMs: 850,
    travelProgress: 1,
    arrivalStartMs: null,
    arrivalNodeIndex: activeIndex,
    cursorTargetSvg: null,
    cursorSmoothSvg: null,
    cursorActive: 0,
    launchStartMs: null,
    launchDurationMs: 920,
    hoveredNodeIndex: null,
  });

  // Subtle restrained 3D perspective tilt via unified spring physics
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, SPRING_TILT);
  const rotateY = useSpring(rawRotateY, SPRING_TILT);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const applyFrameToDom = useCallback(
    (now: number, dt: number) => {
      const m = motionRef.current;
      const reduced = reducedMotionRef.current;
      let keepRunning = false;

      // 1. Smooth cursor SVG damping
      if (m.cursorTargetSvg && !reduced) {
        if (!m.cursorSmoothSvg) {
          m.cursorSmoothSvg = { ...m.cursorTargetSvg };
        } else {
          const damp = 1 - Math.exp(-9 * dt);
          m.cursorSmoothSvg.x += (m.cursorTargetSvg.x - m.cursorSmoothSvg.x) * damp;
          m.cursorSmoothSvg.y += (m.cursorTargetSvg.y - m.cursorSmoothSvg.y) * damp;
        }
        m.cursorActive += (1 - m.cursorActive) * (1 - Math.exp(-7 * dt));
        keepRunning = true;
      } else if (m.cursorActive > 0.004) {
        m.cursorActive *= Math.exp(-7.5 * dt);
        if (m.cursorActive <= 0.004) {
          m.cursorActive = 0;
          m.cursorSmoothSvg = null;
        } else {
          keepRunning = true;
        }
      }

      // 2. Curved Bézier particle flight (smoothly handles mid-flight retargeting)
      let travelFade = 0;
      let trailD = '';
      let ghostAD = '';
      let ghostBD = '';
      let bridgeD = '';

      if (m.travelStartMs !== null) {
        const rawT = Math.min(1, (now - m.travelStartMs) / Math.max(1, m.travelDurationMs));
        const easedT = reduced ? 1 : easeOrganicTravel(rawT);
        m.travelProgress = rawT;
        m.pos = sampleCubicBezier(m.curve, easedT);

        if (rawT < 1) {
          keepRunning = true;
          travelFade = Math.sin(rawT * Math.PI);
          trailD = sampleCurveTrail(m.curve, easedT, 0.34, 14);
          ghostAD = sampleCurveTrail(m.curve, Math.max(0, easedT - 0.03), 0.24, 10);
          ghostBD = sampleCurveTrail(m.curve, Math.max(0, easedT - 0.07), 0.18, 8);
          bridgeD = curveToSvgPath(m.curve);
        } else {
          m.travelStartMs = null;
          m.travelProgress = 1;
          m.pos = { x: m.curve.p3.x, y: m.curve.p3.y };
          m.arrivalStartMs = now;
          m.arrivalNodeIndex = activeIndexRef.current;
          keepRunning = true;
        }
      }

      // 3. Subtle magnetic attraction of active particle toward cursor
      let renderX = m.pos.x;
      let renderY = m.pos.y;
      if (m.cursorSmoothSvg && m.cursorActive > 0.01 && !reduced) {
        const cdx = m.cursorSmoothSvg.x - m.pos.x;
        const cdy = m.cursorSmoothSvg.y - m.pos.y;
        const cDist = Math.hypot(cdx, cdy);
        if (cDist > 0.5 && cDist < 260) {
          const pull = (1 - cDist / 260) * 5.8 * m.cursorActive;
          renderX += (cdx / cDist) * pull;
          renderY += (cdy / cDist) * pull;
        }
      }

      // 4. Arrival pulse & neighbor ripple propagation
      let arrivalScale = 1;
      let arrivalRippleR = 11;
      let arrivalRippleOpacity = 0;
      let arrivalOuterR = 16;
      let arrivalOuterOpacity = 0;
      let arrivalWaveFront: number | null = null;
      let arrivalWaveStrength = 0;

      if (m.arrivalStartMs !== null && !reduced) {
        const aT = (now - m.arrivalStartMs) / 760;
        if (aT < 1) {
          keepRunning = true;
          const easeOut = 1 - Math.pow(1 - aT, 3);
          arrivalScale = 1 + Math.sin(aT * Math.PI) * 0.28;
          arrivalRippleR = 11 + easeOut * 36;
          arrivalRippleOpacity = (1 - easeOut) * 0.78;
          arrivalOuterR = 16 + easeOut * 54;
          arrivalOuterOpacity = (1 - easeOut) * 0.36;
          arrivalWaveFront = m.arrivalNodeIndex;
          arrivalWaveStrength = Math.sin(aT * Math.PI);
        } else {
          m.arrivalStartMs = null;
        }
      }

      // 5. Launch sequence luminous wave sweeping sequentially across all nodes
      let launchWaveFront: number | null = null;
      let launchPulseBoost = 0;
      if (m.launchStartMs !== null) {
        const lT = (now - m.launchStartMs) / m.launchDurationMs;
        if (lT < 1) {
          keepRunning = true;
          launchWaveFront = lT * (nodes.length + 0.4) - 0.2;
          launchPulseBoost = Math.sin(lT * Math.PI * 3) * 0.28 + 0.35;
        } else {
          m.launchStartMs = null;
        }
      }

      // Apply particle group transform & glow scaling directly to SVG DOM
      const activeScale =
        (1 + travelFade * 0.18 + launchPulseBoost * 0.35) * arrivalScale;
      if (particleGroupRef.current) {
        particleGroupRef.current.setAttribute(
          'transform',
          `translate(${renderX.toFixed(2)} ${renderY.toFixed(2)}) scale(${activeScale.toFixed(3)})`,
        );
      }
      if (particleHaloRef.current) {
        const haloR = variant === 'solutions' ? 21 + travelFade * 7 + launchPulseBoost * 10 : 16 + travelFade * 5;
        particleHaloRef.current.setAttribute('r', haloR.toFixed(2));
        particleHaloRef.current.setAttribute(
          'fill-opacity',
          (0.24 + travelFade * 0.26 + launchPulseBoost * 0.35).toFixed(3),
        );
      }
      if (particleCoreRef.current) {
        particleCoreRef.current.setAttribute(
          'r',
          (variant === 'solutions' ? 7.2 : 5.8).toFixed(2),
        );
      }

      // Apply luminous motion trails & morphing travel arc
      if (trailPrimaryRef.current) {
        trailPrimaryRef.current.setAttribute('d', trailD);
        trailPrimaryRef.current.setAttribute('stroke-opacity', (travelFade * 0.92).toFixed(3));
      }
      if (trailGhostARef.current) {
        trailGhostARef.current.setAttribute('d', ghostAD);
        trailGhostARef.current.setAttribute('stroke-opacity', (travelFade * 0.42).toFixed(3));
      }
      if (trailGhostBRef.current) {
        trailGhostBRef.current.setAttribute('d', ghostBD);
        trailGhostBRef.current.setAttribute('stroke-opacity', (travelFade * 0.22).toFixed(3));
      }
      if (travelBridgeRef.current) {
        travelBridgeRef.current.setAttribute('d', bridgeD);
        travelBridgeRef.current.setAttribute('stroke-opacity', (travelFade * 0.34).toFixed(3));
      }

      // Apply arrival ripples at destination node
      const arrivalTarget = nodes[m.arrivalNodeIndex] ?? nodes[activeIndexRef.current];
      if (arrivalRippleRef.current && arrivalTarget) {
        arrivalRippleRef.current.setAttribute('cx', String(arrivalTarget.x));
        arrivalRippleRef.current.setAttribute('cy', String(arrivalTarget.y));
        arrivalRippleRef.current.setAttribute('r', arrivalRippleR.toFixed(2));
        arrivalRippleRef.current.setAttribute('stroke-opacity', arrivalRippleOpacity.toFixed(3));
      }
      if (arrivalOuterRippleRef.current && arrivalTarget) {
        arrivalOuterRippleRef.current.setAttribute('cx', String(arrivalTarget.x));
        arrivalOuterRippleRef.current.setAttribute('cy', String(arrivalTarget.y));
        arrivalOuterRippleRef.current.setAttribute('r', arrivalOuterR.toFixed(2));
        arrivalOuterRippleRef.current.setAttribute(
          'stroke-opacity',
          arrivalOuterOpacity.toFixed(3),
        );
      }

      // Apply dynamic cursor-deformed & wave-illuminated Bézier connecting segments
      const curIdx = activeIndexRef.current;
      const influencePoint =
        m.travelStartMs !== null || m.cursorActive > 0.05 ? { x: renderX, y: renderY } : null;

      for (let i = 0; i < nodes.length - 1; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        const segPath = buildDeformedSegmentPath(
          a,
          b,
          m.cursorActive > 0.02 ? m.cursorSmoothSvg : null,
          influencePoint,
        );

        const isDirect = i === curIdx || i === curIdx - 1;
        const isLit = i < curIdx;

        // Neighbor wave boost on arrival or launch sweep
        let waveBoost = 0;
        if (launchWaveFront !== null) {
          waveBoost = Math.max(waveBoost, computeWaveHighlight(i + 0.5, launchWaveFront, 1.05));
        }
        if (arrivalWaveFront !== null) {
          const distFromArrival = Math.abs(i + 0.5 - arrivalWaveFront);
          if (distFromArrival < 1.35) {
            waveBoost = Math.max(waveBoost, (1 - distFromArrival / 1.35) * arrivalWaveStrength * 0.7);
          }
        }

        const coreOpacity = Math.min(
          1,
          (isDirect ? 0.88 : isLit ? 0.56 : 0.22) + waveBoost * 0.65 + travelFade * 0.14,
        );
        const coreWidth = (isDirect ? 1.85 : 1.25) + waveBoost * 1.4;
        const glowOpacity = Math.min(0.42, (isDirect ? 0.18 : 0.07) + waveBoost * 0.28);

        const glowEl = segmentGlowRefs.current[i];
        if (glowEl) {
          glowEl.setAttribute('d', segPath);
          glowEl.setAttribute('stroke-opacity', glowOpacity.toFixed(3));
        }
        const coreEl = segmentCoreRefs.current[i];
        if (coreEl) {
          coreEl.setAttribute('d', segPath);
          coreEl.setAttribute('stroke-opacity', coreOpacity.toFixed(3));
          coreEl.setAttribute('stroke-width', coreWidth.toFixed(2));
        }
      }

      // Apply per-node wave glow ring & gentle hover expansion
      for (let i = 0; i < nodes.length; i++) {
        let nodeWave = 0;
        if (launchWaveFront !== null) {
          nodeWave = Math.max(nodeWave, computeWaveHighlight(i, launchWaveFront, 0.85));
        }
        if (arrivalWaveFront !== null && i !== arrivalWaveFront) {
          const d = Math.abs(i - arrivalWaveFront);
          if (d <= 1.2) {
            nodeWave = Math.max(nodeWave, (1 - d / 1.2) * arrivalWaveStrength * 0.55);
          }
        }

        const waveRing = nodeWaveRingRefs.current[i];
        if (waveRing) {
          const baseR = variant === 'solutions' ? 30 : 20;
          waveRing.setAttribute('r', (baseR + nodeWave * 16).toFixed(2));
          waveRing.setAttribute('stroke-opacity', (nodeWave * 0.82).toFixed(3));
        }

        const outerRing = nodeOuterRingRefs.current[i];
        if (outerRing) {
          const isAct = i === curIdx;
          const isHov = i === m.hoveredNodeIndex;
          const baseOuter = variant === 'solutions' ? (isAct ? 40 : 28) : isAct ? 22 : 16;
          const hoverBoost = isHov ? 5 : 0;
          outerRing.setAttribute('r', (baseOuter + hoverBoost + nodeWave * 5).toFixed(2));
        }
      }

      return keepRunning;
    },
    [nodes, variant],
  );

  const ensureLoopRunning = useCallback(() => {
    if (rafIdRef.current !== 0) return;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const shouldContinue = applyFrameToDom(now, dt);
      if (shouldContinue) {
        rafIdRef.current = window.requestAnimationFrame(step);
      } else {
        rafIdRef.current = 0;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(step);
  }, [applyFrameToDom]);

  // Trigger smooth curved particle flight whenever activeIndex changes (from click or scroll)
  useEffect(() => {
    const targetNode = nodes[activeIndex];
    if (!targetNode) return;

    const m = motionRef.current;
    const prevIdx = prevActiveIndexRef.current;
    prevActiveIndexRef.current = activeIndex;

    if (prevIdx !== activeIndex) {
      const startPt = { x: m.pos.x, y: m.pos.y };
      const targetPt = { x: targetNode.x, y: targetNode.y };

      if (reducedMotionRef.current) {
        m.pos = targetPt;
        m.travelStartMs = null;
        m.arrivalStartMs = null;
      } else {
        m.curve = buildOrganicTravelCurve(startPt, targetPt, variant === 'process' ? 0.55 : 1);
        m.travelDurationMs = computeTravelDurationMs(startPt, targetPt);
        m.travelStartMs = performance.now();
        m.travelProgress = 0;
      }
      ensureLoopRunning();
    } else {
      // Ensure initial resting geometry renders cleanly on mount
      applyFrameToDom(performance.now(), 0.016);
    }
  }, [activeIndex, nodes, variant, ensureLoopRunning, applyFrameToDom]);

  // Cleanup animation frames & timers cleanly on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== 0) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = 0;
      }
      if (launchTimeoutRef.current !== null) {
        window.clearTimeout(launchTimeoutRef.current);
        launchTimeoutRef.current = null;
      }
    };
  }, []);

  const handleSelectNode = useCallback(
    (index: number, clientX?: number, clientY?: number) => {
      if (index < 0 || index >= nodes.length) return;

      if (clientX !== undefined && clientY !== undefined) {
        emitNeuralPulse(clientX, clientY, 1.05);
      }

      if (index === activeIndexRef.current) {
        // Re-clicking active node emits a crisp arrival pulse & neighbor wave without breaking flight
        motionRef.current.arrivalStartMs = performance.now();
        motionRef.current.arrivalNodeIndex = index;
        ensureLoopRunning();
        onActiveChange?.(index, true);
        return;
      }

      if (controlledActiveIndex === undefined) {
        setInternalActive(index);
      }
      onActiveChange?.(index, true);
    },
    [nodes.length, controlledActiveIndex, onActiveChange, ensureLoopRunning],
  );

  const handleContainerPointerMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reducedMotionRef.current) return;
    const container = containerRef.current;
    if (container) {
      const rect = container.getBoundingClientRect();
      const relX = event.clientX - rect.left;
      const relY = event.clientY - rect.top;
      const tilt = computeCardTilt(
        relX,
        relY,
        rect.width,
        rect.height,
        variant === 'solutions' ? 1.85 : 1.5,
      );
      rawRotateX.set(tilt.rotateX);
      rawRotateY.set(tilt.rotateY);
      if (spotRef.current) {
        spotRef.current.style.opacity = '1';
        spotRef.current.style.background = `radial-gradient(420px circle at ${relX.toFixed(1)}px ${relY.toFixed(1)}px, rgba(255,255,255,0.06), transparent 68%)`;
      }
    }

    const svg = svgRef.current;
    if (svg) {
      const svgRect = svg.getBoundingClientRect();
      if (svgRect.width > 0 && svgRect.height > 0) {
        const sx = ((event.clientX - svgRect.left) / svgRect.width) * viewBoxWidth;
        const sy = ((event.clientY - svgRect.top) / svgRect.height) * viewBoxHeight;
        motionRef.current.cursorTargetSvg = { x: sx, y: sy };
        ensureLoopRunning();
      }
    }
  };

  const handleContainerPointerLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    if (spotRef.current) {
      spotRef.current.style.opacity = '0';
    }
    motionRef.current.cursorTargetSvg = null;
    motionRef.current.hoveredNodeIndex = null;
    setHoveredIndex(null);
    ensureLoopRunning();
  };

  const handleNodeHover = (idx: number | null) => {
    setHoveredIndex(idx);
    motionRef.current.hoveredNodeIndex = idx;
    ensureLoopRunning();
  };

  const handleTriggerLaunch = (event: MouseEvent<HTMLButtonElement>) => {
    if (isLaunching) return;

    const btnX = event.clientX;
    const btnY = event.clientY;
    emitNeuralPulse(btnX, btnY, 1.55);

    if (reducedMotionRef.current) {
      onAction?.(activeNode);
      return;
    }

    setIsLaunching(true);
    const now = performance.now();
    motionRef.current.arrivalStartMs = now;
    motionRef.current.arrivalNodeIndex = activeIndexRef.current;
    motionRef.current.launchStartMs = now;
    motionRef.current.launchDurationMs = 920;
    ensureLoopRunning();

    // Emit secondary subtle background pulse mid-wave
    const midPulseTimer = window.setTimeout(() => {
      emitNeuralPulse(btnX, btnY - 90, 1.0);
    }, 280);

    launchTimeoutRef.current = window.setTimeout(() => {
      window.clearTimeout(midPulseTimer);
      launchTimeoutRef.current = null;
      setIsLaunching(false);
      onAction?.(activeNode);
    }, 920);
  };

  // Shared SVG neural layer rendered in both Solutions and Process variants
  const renderNeuralSvg = (svgClassName: string) => (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
      preserveAspectRatio={variant === 'process' ? 'none' : 'xMidYMid meet'}
      className={svgClassName}
      fill="none"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <filter id={glowFilterId} x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Ambient organic contour lattice */}
      {ambientContours.map((d, idx) => (
        <path
          key={idx}
          d={d}
          stroke="#ffffff"
          strokeOpacity={0.13 + scrollProgressRef.current * 0.12}
          strokeWidth={idx < 2 ? 0.9 : 0.75}
        />
      ))}

      {/* Dynamically deformed organic connecting Bézier segments (attributes owned by rAF loop) */}
      {nodes.slice(0, -1).map((node, idx) => {
        const next = nodes[idx + 1];
        return (
          <g key={`${node.id}-${next.id}`}>
            <path
              ref={(el) => {
                segmentGlowRefs.current[idx] = el;
              }}
              stroke="#ffffff"
              strokeWidth={variant === 'solutions' ? '8' : '6'}
              strokeLinecap="round"
            />
            <path
              ref={(el) => {
                segmentCoreRefs.current[idx] = el;
              }}
              stroke="#ffffff"
              strokeLinecap="round"
            />
          </g>
        );
      })}

      {/* Translucent synaptic travel bridge & multi-thread luminous motion trail (attributes owned by rAF loop) */}
      <path
        ref={travelBridgeRef}
        stroke="#ffffff"
        strokeWidth="1"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />
      <path
        ref={trailGhostBRef}
        stroke="#ffffff"
        strokeWidth="5.5"
        strokeLinecap="round"
        filter={`url(#${glowFilterId})`}
      />
      <path
        ref={trailGhostARef}
        stroke="#ffffff"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        ref={trailPrimaryRef}
        data-testid={`${workflowId}-trail`}
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        filter={`url(#${glowFilterId})`}
      />

      {/* Interactive organic cellular node rings */}
      {nodes.map((node, idx) => {
        const isActive = idx === activeIndex;
        const isHovered = idx === hoveredIndex;
        const isLit = idx <= activeIndex;

        return (
          <g
            key={node.id}
            className="cursor-pointer"
            onMouseEnter={() => handleNodeHover(idx)}
            onMouseLeave={() => handleNodeHover(null)}
            onClick={(e) => handleSelectNode(idx, e.clientX, e.clientY)}
          >
            {/* Wave propagation ring (r & stroke-opacity owned by rAF loop) */}
            <circle
              ref={(el) => {
                nodeWaveRingRefs.current[idx] = el;
              }}
              cx={node.x}
              cy={node.y}
              stroke="#ffffff"
              strokeWidth="1.2"
            />

            {/* Outer organic cellular contour ring (r owned by rAF loop) */}
            <circle
              ref={(el) => {
                nodeOuterRingRefs.current[idx] = el;
              }}
              cx={node.x}
              cy={node.y}
              stroke="#ffffff"
              strokeOpacity={isActive ? 0.5 : isHovered ? 0.42 : isLit ? 0.2 : 0.1}
              strokeWidth="0.9"
              style={{ transition: 'stroke-opacity 280ms ease' }}
            />

            {variant === 'solutions' ? (
              <circle
                cx={node.x}
                cy={node.y}
                r={isActive ? 27 : isHovered ? 23 : 20}
                stroke="#ffffff"
                strokeOpacity={isActive ? 0.78 : isHovered ? 0.55 : isLit ? 0.34 : 0.15}
                strokeWidth="1"
                style={{ transition: 'all 280ms cubic-bezier(0.16, 1, 0.3, 1)' }}
              />
            ) : null}

            {/* Node socket */}
            <circle
              cx={node.x}
              cy={node.y}
              r={variant === 'solutions' ? 11 : 10}
              fill="#050505"
              stroke="#ffffff"
              strokeOpacity={isActive ? 0.95 : isHovered ? 0.8 : isLit ? 0.68 : 0.32}
              strokeWidth="1.35"
              style={{ transition: 'stroke-opacity 240ms ease' }}
            />

            {/* Quiet resting center pin (covered by glowing traveling particle when active) */}
            <circle
              cx={node.x}
              cy={node.y}
              r="2.8"
              fill="#ffffff"
              fillOpacity={isActive ? 0.95 : isHovered ? 0.85 : isLit ? 0.65 : 0.35}
            />

            {/* Clean label on Solutions topology */}
            {variant === 'solutions' ? (
              <text
                x={node.x}
                y={node.y > 150 ? node.y + 62 : node.y - 52}
                textAnchor="middle"
                fill="#ffffff"
                fillOpacity={isActive ? 1 : isHovered ? 0.88 : isLit ? 0.68 : 0.42}
                fontSize="13"
                fontWeight={isActive ? '500' : '400'}
                fontFamily="var(--font-display)"
                style={{ transition: 'fill-opacity 240ms ease' }}
              >
                {node.title}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* Destination arrival pulse rings (cx, cy, r, stroke-opacity owned by rAF loop) */}
      <circle
        ref={arrivalOuterRippleRef}
        stroke="#ffffff"
        strokeWidth="0.9"
        pointerEvents="none"
      />
      <circle
        ref={arrivalRippleRef}
        stroke="#ffffff"
        strokeWidth="1.5"
        pointerEvents="none"
      />

      {/* Single continuous luminous active particle travelling along curved Bézier pathways (transform owned by rAF loop) */}
      <g
        ref={particleGroupRef}
        data-testid={`${workflowId}-active-particle`}
        pointerEvents="none"
      >
        <circle
          ref={particleHaloRef}
          cx="0"
          cy="0"
          fill="#ffffff"
          filter={`url(#${glowFilterId})`}
        />
        <circle
          cx="0"
          cy="0"
          r={variant === 'solutions' ? '11.5' : '9.5'}
          fill="#ffffff"
          fillOpacity="0.95"
          filter={`url(#${glowFilterId})`}
        />
        <circle
          ref={particleCoreRef}
          cx="0"
          cy="0"
          fill="#ffffff"
        />
        <circle cx="0" cy="0" r="2.6" fill="#000000" />
      </g>
    </svg>
  );

  if (variant === 'process') {
    return (
      <div style={{ perspective: '1100px' }}>
        <motion.div
          ref={containerRef}
          data-testid={testId ?? `workflow-${workflowId}`}
          data-active-index={activeIndex}
          data-launching={isLaunching ? 'true' : 'false'}
          onMouseMove={handleContainerPointerMove}
          onMouseLeave={handleContainerPointerLeave}
          style={{
            rotateX,
            rotateY,
            transformStyle: 'preserve-3d',
          }}
          className="relative pt-2 will-change-transform"
        >
          {renderNeuralSvg('mb-4 hidden h-20 w-full sm:block')}

          {/* Three architectural stage columns — identical format, upgraded interactive highlight */}
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-6">
            {nodes.map((stage, idx) => {
              const isSelected = activeIndex === idx;
              const isHovered = hoveredIndex === idx;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onMouseEnter={() => handleNodeHover(idx)}
                  onMouseLeave={() => handleNodeHover(null)}
                  onClick={(e) => handleSelectNode(idx, e.clientX, e.clientY)}
                  aria-expanded={isSelected}
                  className={`group relative border-t pt-6 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
                    isSelected
                      ? 'border-white/80 opacity-100'
                      : isHovered
                        ? 'border-white/45 opacity-90'
                        : 'border-white/[0.16] opacity-65 hover:border-white/45 hover:opacity-90'
                  }`}
                >
                  <span className="font-[var(--font-mono)] text-xs font-medium tracking-[0.08em] tabular-nums text-white/60">
                    {stage.index} —
                  </span>
                  <h3 className="mt-2 font-[var(--font-display)] text-2xl font-medium tracking-[-0.02em] text-white">
                    {stage.title}
                  </h3>
                  {stage.shortDescription ? (
                    <p className="mt-3 text-sm leading-[1.62] text-[#A0A0A0] transition-colors group-hover:text-white/80">
                      {stage.shortDescription}
                    </p>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Active stage expanded detail with frosted obsidian glass depth */}
          <div className="frosted-obsidian-slab relative mt-8 overflow-hidden rounded-[22px] p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 10, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.99 }}
                transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
              >
                <div className="max-w-[54ch]">
                  <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#A0A0A0]">
                    {isEn ? 'Stage' : 'Этап'} {activeNode.index} · {activeNode.title}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-white/90">
                    {activeNode.summary}
                  </p>
                </div>
                {activeNode.outcomeLabel ? (
                  <p className="text-xs text-[#A0A0A0] sm:text-right">
                    <span className="text-white/85">{isEn ? 'Deliverable:' : 'Результат:'}</span>{' '}
                    {activeNode.outcomeLabel}
                  </p>
                ) : null}
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  // Solutions variant — preserves exact existing table proportions, 5-column strip, and bottom area
  return (
    <div style={{ perspective: '1200px' }}>
      <motion.div
        ref={containerRef}
        data-testid={testId ?? `workflow-${workflowId}`}
        data-active-index={activeIndex}
        data-launching={isLaunching ? 'true' : 'false'}
        onMouseMove={handleContainerPointerMove}
        onMouseLeave={handleContainerPointerLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        className="frosted-obsidian-slab relative mt-12 overflow-hidden rounded-[22px] p-5 will-change-transform sm:p-8 lg:p-10"
      >
        {/* Subtle cursor-following monochrome light field (mutated directly via spotRef) */}
        <span
          ref={spotRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
        />

        <div className="relative z-10 w-full overflow-x-auto pb-2">
          {renderNeuralSvg('h-auto w-full min-w-[760px]')}
        </div>

        {/* Interactive 5-stage selector strip */}
        <div className="relative z-10 mt-6 grid grid-cols-1 gap-2.5 border-t border-white/[0.08] pt-6 sm:grid-cols-2 lg:grid-cols-5">
          {nodes.map((node, idx) => {
            const isActive = idx === activeIndex;
            const isHovered = idx === hoveredIndex;
            return (
              <button
                key={node.id}
                type="button"
                onMouseEnter={() => handleNodeHover(idx)}
                onMouseLeave={() => handleNodeHover(null)}
                onClick={(e) => handleSelectNode(idx, e.clientX, e.clientY)}
                aria-pressed={isActive}
                className={`relative overflow-hidden rounded-xl border px-4 py-3.5 text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isActive
                    ? 'frosted-obsidian-slab-active text-white'
                    : isHovered
                      ? 'border-white/25 bg-white/[0.04] text-white/90'
                      : 'border-white/[0.08] bg-white/[0.02] text-[#8E8E96] hover:border-white/25 hover:text-white'
                }`}
              >
                <span className="font-[var(--font-mono)] text-[11px] tabular-nums text-white/55">
                  {node.index}
                </span>
                <p className="mt-1 font-[var(--font-display)] text-sm font-medium leading-snug text-inherit">
                  {node.title}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Node Explanation with smooth depth transition & launching button choreography */}
        <div className="relative z-10 mt-6 border-t border-white/[0.12] pt-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="min-h-[84px] max-w-[64ch]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeNode.id}
                  initial={{ opacity: 0, y: 10, scale: 0.99 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.99 }}
                  transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
                >
                  <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#A0A0A0]">
                    {isEn ? 'Node' : 'Узел'} {activeNode.index} · {activeNode.title}
                  </p>
                  <p className="mt-2 text-[16px] leading-relaxed text-white">
                    {activeNode.summary}
                  </p>
                  {activeNode.secondaryNote ? (
                    <p className="mt-2 text-sm text-[#A0A0A0]">{activeNode.secondaryNote}</p>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>

            {actionLabel && onAction ? (
              <div className="shrink-0">
                <OrganicButton
                  variant="outline"
                  pulseStrength={1.55}
                  testId={`${workflowId}-action-btn`}
                  onClick={handleTriggerLaunch}
                  className={isLaunching ? 'border-white/80 bg-white/[0.12]' : ''}
                >
                  <span>
                    {isLaunching
                      ? isEn
                        ? 'Connecting layer…'
                        : 'Подключаем контур…'
                      : actionLabel}
                  </span>
                  <ArrowRight
                    className={`h-4 w-4 transition-transform duration-200 ${
                      isLaunching ? 'translate-x-1.5' : 'group-hover:translate-x-1'
                    }`}
                    aria-hidden="true"
                  />
                </OrganicButton>
              </div>
            ) : null}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
