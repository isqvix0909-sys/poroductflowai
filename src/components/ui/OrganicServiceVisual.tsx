import type { ServiceVisualType } from '../../data/content';

interface OrganicServiceVisualProps {
  type: ServiceVisualType;
  offsetX: number;
  offsetY: number;
  hovered: boolean;
}

export function OrganicServiceVisual({
  type,
  offsetX,
  offsetY,
  hovered,
}: OrganicServiceVisualProps) {
  const shiftX = offsetX * 5.5;
  const shiftY = offsetY * 5.5;
  const innerShiftX = offsetX * 9.5;
  const innerShiftY = offsetY * 9.5;
  const strokeBoost = hovered ? 0.95 : 0.72;

  if (type === 'telegram') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-[74px] w-[74px] shrink-0 overflow-visible"
      >
        <g
          style={{
            transform: `translate(${shiftX * 0.45}px, ${shiftY * 0.45}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M16 58 C 38 45, 70 30, 104 20 C 95 49, 86 77, 79 101 C 67 90, 56 80, 46 72 C 35 67, 25 63, 16 58 Z"
            stroke="#ffffff"
            strokeOpacity={strokeBoost}
            strokeWidth="1.25"
            fill="rgba(255,255,255,0.03)"
          />
          <path
            d="M27 57 C 46 47, 70 36, 95 27 C 88 50, 81 72, 75 91 C 66 83, 57 75, 49 69"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.65 : 0.42}
            strokeWidth="0.9"
          />
          <path
            d="M38 56 C 53 48, 70 41, 86 35 C 81 52, 76 68, 72 81"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.5 : 0.3}
            strokeWidth="0.8"
          />
          <path
            d="M46 72 C 58 58, 77 40, 104 20"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.9 : 0.62}
            strokeWidth="1.05"
          />
        </g>
        <g
          style={{
            transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M8 70 C 22 66, 36 64, 46 72 C 50 82, 52 94, 56 105"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.55 : 0.28}
            strokeWidth="0.85"
          />
          <circle cx="104" cy="20" r="2.2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.75} />
          <circle cx="46" cy="72" r="2.5" fill="#ffffff" fillOpacity={hovered ? 0.95 : 0.65} />
          <circle cx="79" cy="101" r="1.8" fill="#ffffff" fillOpacity={hovered ? 0.85 : 0.5} />
        </g>
      </svg>
    );
  }

  if (type === 'whatsapp') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-[74px] w-[74px] shrink-0 overflow-visible"
      >
        <g
          style={{
            transform: `translate(${shiftX * 0.45}px, ${shiftY * 0.45}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M61 18 C 84 18, 102 35, 102 58 C 102 81, 84 98, 61 98 C 52 98, 44 95, 37 91 L 20 99 L 27 81 C 22 74, 19 66, 19 58 C 19 35, 37 18, 61 18 Z"
            stroke="#ffffff"
            strokeOpacity={strokeBoost}
            strokeWidth="1.25"
            fill="rgba(255,255,255,0.03)"
          />
          <path
            d="M61 26 C 79 26, 94 40, 94 58 C 94 76, 79 90, 61 90 C 53 90, 46 88, 40 84 L 29 89 L 33 78 C 29 72, 27 65, 27 58 C 27 40, 42 26, 61 26 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.62 : 0.38}
            strokeWidth="0.9"
          />
          <path
            d="M61 34 C 75 34, 86 44, 86 58 C 86 72, 75 82, 61 82 C 47 82, 35 72, 35 58 C 35 44, 47 34, 61 34 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.48 : 0.28}
            strokeWidth="0.8"
          />
        </g>
        <g
          style={{
            transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M46 49 C 47 61, 59 72, 73 71 C 76 70, 77 66, 75 64 C 71 62, 69 61, 66 63 C 61 61, 57 57, 55 52 C 57 49, 56 47, 54 44 C 52 42, 47 44, 46 49 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.95 : 0.72}
            strokeWidth="1.15"
          />
          <circle cx="61" cy="58" r="2" fill="#ffffff" fillOpacity={hovered ? 0.95 : 0.6} />
          <circle cx="94" cy="40" r="1.8" fill="#ffffff" fillOpacity={hovered ? 0.85 : 0.45} />
        </g>
      </svg>
    );
  }

  if (type === 'ai-chip') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-[74px] w-[74px] shrink-0 overflow-visible"
      >
        <g
          style={{
            transform: `translate(${shiftX * 0.4}px, ${shiftY * 0.4}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M60 12 C 62 24, 60 32, 60 36 M60 84 C 60 92, 63 100, 60 108 M12 60 C 24 58, 32 60, 36 60 M84 60 C 92 60, 100 62, 108 60"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.75 : 0.42}
            strokeWidth="0.95"
          />
          <path
            d="M24 24 C 34 32, 40 38, 44 43 M96 24 C 86 32, 80 38, 76 43 M24 96 C 34 88, 40 82, 44 77 M96 96 C 86 88, 80 82, 76 77"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.6 : 0.32}
            strokeWidth="0.9"
          />
          <path
            d="M60 24 C 82 24, 96 38, 96 60 C 96 82, 82 96, 60 96 C 38 96, 24 82, 24 60 C 24 38, 38 24, 60 24 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.55 : 0.32}
            strokeWidth="0.85"
          />
          <path
            d="M60 31 C 77 31, 89 43, 89 60 C 89 77, 77 89, 60 89 C 43 89, 31 77, 31 60 C 31 43, 43 31, 60 31 Z"
            stroke="#ffffff"
            strokeOpacity={strokeBoost}
            strokeWidth="1.2"
            fill="rgba(255,255,255,0.03)"
          />
        </g>
        <g
          style={{
            transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <circle
            cx="60"
            cy="60"
            r="21"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.85 : 0.55}
            strokeWidth="1"
          />
          <text
            x="60"
            y="65"
            textAnchor="middle"
            fill="#ffffff"
            fillOpacity={hovered ? 1 : 0.88}
            fontSize="15"
            fontWeight="500"
            letterSpacing="0.06em"
            fontFamily="var(--font-display)"
          >
            AI
          </text>
          <circle cx="60" cy="12" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="108" cy="60" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="60" cy="108" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="12" cy="60" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
        </g>
      </svg>
    );
  }

  if (type === 'automation') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-[74px] w-[74px] shrink-0 overflow-visible"
      >
        {/* Network connecting separate operational processes into one flowing loop */}
        <g
          style={{
            transform: `translate(${shiftX * 0.45}px, ${shiftY * 0.45}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M22 60 C 22 30, 52 18, 76 32 C 98 45, 102 74, 82 90 C 60 106, 22 92, 22 60 Z"
            stroke="#ffffff"
            strokeOpacity={strokeBoost}
            strokeWidth="1.2"
            fill="rgba(255,255,255,0.025)"
          />
          <path
            d="M32 60 C 32 39, 54 30, 72 41 C 88 50, 90 70, 75 82 C 58 94, 32 82, 32 60 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.6 : 0.34}
            strokeWidth="0.9"
          />
          <path
            d="M14 36 C 32 42, 46 54, 60 60 C 74 66, 90 66, 106 54"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.85 : 0.55}
            strokeWidth="1.05"
          />
          <path
            d="M18 86 C 38 78, 50 68, 60 60 C 72 50, 82 34, 96 22"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.68 : 0.38}
            strokeWidth="0.95"
          />
        </g>
        <g
          style={{
            transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <circle
            cx="60"
            cy="60"
            r="12"
            fill="#050505"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.95 : 0.7}
            strokeWidth="1.2"
          />
          <circle cx="60" cy="60" r="3.2" fill="#ffffff" />
          <circle cx="26" cy="40" r="2.2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="94" cy="24" r="2.2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="98" cy="58" r="2.2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="24" cy="84" r="2.2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
        </g>
      </svg>
    );
  }

  if (type === 'custom-software') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        aria-hidden="true"
        className="h-[74px] w-[74px] shrink-0 overflow-visible"
      >
        {/* Multi-layered organic geometric architecture */}
        <g
          style={{
            transform: `translate(${shiftX * 0.4}px, ${shiftY * 0.4}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M60 16 L 98 37 L 98 83 L 60 104 L 22 83 L 22 37 Z"
            stroke="#ffffff"
            strokeOpacity={strokeBoost}
            strokeWidth="1.2"
            fill="rgba(255,255,255,0.025)"
          />
          <path
            d="M60 28 L 88 44 L 88 76 L 60 92 L 32 76 L 32 44 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.62 : 0.38}
            strokeWidth="0.9"
          />
          <path
            d="M22 37 C 44 48, 52 54, 60 60 C 68 54, 76 48, 98 37"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.72 : 0.45}
            strokeWidth="0.95"
          />
          <path
            d="M60 60 L 60 104"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.72 : 0.45}
            strokeWidth="0.95"
          />
        </g>
        <g
          style={{
            transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
            transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          <path
            d="M60 40 L 76 49 L 76 71 L 60 80 L 44 71 L 44 49 Z"
            stroke="#ffffff"
            strokeOpacity={hovered ? 0.95 : 0.7}
            strokeWidth="1.15"
            fill="#050505"
          />
          <circle cx="60" cy="60" r="3" fill="#ffffff" />
          <circle cx="60" cy="16" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="98" cy="37" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
          <circle cx="22" cy="83" r="2" fill="#ffffff" fillOpacity={hovered ? 1 : 0.65} />
        </g>
      </svg>
    );
  }

  // integrations: two independent organic networks merging into one unified system
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className="h-[74px] w-[74px] shrink-0 overflow-visible"
    >
      <g
        style={{
          transform: `translate(${shiftX * 0.45}px, ${shiftY * 0.45}px)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <path
          d="M42 40 C 56 46, 65 48, 79 42 M40 44 C 46 58, 49 67, 57 79 M80 45 C 74 59, 69 68, 62 80"
          stroke="#ffffff"
          strokeOpacity={hovered ? 0.85 : 0.55}
          strokeWidth="1.05"
        />
        <circle
          cx="38"
          cy="38"
          r="20"
          stroke="#ffffff"
          strokeOpacity={strokeBoost}
          strokeWidth="1.15"
          fill="rgba(255,255,255,0.025)"
        />
        <circle
          cx="38"
          cy="38"
          r="12"
          stroke="#ffffff"
          strokeOpacity={hovered ? 0.58 : 0.35}
          strokeWidth="0.85"
        />
        <circle
          cx="82"
          cy="41"
          r="18"
          stroke="#ffffff"
          strokeOpacity={strokeBoost}
          strokeWidth="1.15"
          fill="rgba(255,255,255,0.025)"
        />
        <circle
          cx="82"
          cy="41"
          r="10"
          stroke="#ffffff"
          strokeOpacity={hovered ? 0.58 : 0.35}
          strokeWidth="0.85"
        />
      </g>
      <g
        style={{
          transform: `translate(${innerShiftX * 0.55}px, ${innerShiftY * 0.55}px)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        <circle
          cx="60"
          cy="82"
          r="21"
          stroke="#ffffff"
          strokeOpacity={strokeBoost}
          strokeWidth="1.2"
          fill="rgba(255,255,255,0.03)"
        />
        <circle
          cx="60"
          cy="82"
          r="13"
          stroke="#ffffff"
          strokeOpacity={hovered ? 0.65 : 0.4}
          strokeWidth="0.85"
        />
        <circle cx="38" cy="38" r="2.5" fill="#ffffff" fillOpacity={hovered ? 1 : 0.7} />
        <circle cx="82" cy="41" r="2.5" fill="#ffffff" fillOpacity={hovered ? 1 : 0.7} />
        <circle cx="60" cy="82" r="2.8" fill="#ffffff" fillOpacity={hovered ? 1 : 0.8} />
      </g>
    </svg>
  );
}
