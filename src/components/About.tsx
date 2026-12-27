import { motion, useMotionValue, useSpring } from 'framer-motion';
import { useState, type MouseEvent } from 'react';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import { computeCardTilt, SPRING_TILT } from '../utils/motion';
import { NeuralReveal } from './neural/NeuralReveal';
import { SectionHeading } from './ui/SectionHeading';

export function About() {
  const { lang, isEn } = useLanguage();
  const { aboutPrinciples } = getSiteContent(lang);
  const [shift, setShift] = useState({ x: 0, y: 0 });
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, SPRING_TILT);
  const rotateY = useSpring(rawRotateY, SPRING_TILT);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const tilt = computeCardTilt(
      event.clientX - rect.left,
      event.clientY - rect.top,
      rect.width,
      rect.height,
      2.0,
    );
    rawRotateX.set(tilt.rotateX);
    rawRotateY.set(tilt.rotateY);
    setShift({ x: tilt.nx, y: tilt.ny });
  };

  const handleMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
    setShift({ x: 0, y: 0 });
  };

  return (
    <section
      id="about"
      aria-label={isEn ? 'About ProductFlow.ai' : 'О ProductFlow.ai'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-36"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <SectionHeading
              kicker={isEn ? 'About ProductFlow.ai' : 'О ProductFlow.ai'}
              title={isEn ? 'Built around your business.' : 'Создано вокруг вашего бизнеса.'}
              description={
                isEn
                  ? 'Every company has unique workflows, bottlenecks, and goals. We engineer technology precisely around those needs.'
                  : 'У каждой компании свои процессы, задачи и амбиции. Мы строим технологии точно под эти потребности.'
              }
            />

            <NeuralReveal delay={0.12} className="mt-10 divide-y divide-white/[0.12] border-t border-b border-white/[0.12]">
              {aboutPrinciples.map((item) => (
                <div key={item.label} className="py-5">
                  <h3 className="font-[var(--font-display)] text-[15px] font-medium text-white">
                    {item.label}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#A0A0A0]">{item.detail}</p>
                </div>
              ))}
            </NeuralReveal>
          </div>

          <NeuralReveal delay={0.1} className="lg:col-span-6">
            <div style={{ perspective: '1100px' }}>
              <motion.div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className="relative overflow-hidden rounded-[26px] border border-white/[0.18] bg-black/92 p-6 will-change-transform sm:p-8"
              >
              <svg
                viewBox="0 0 540 420"
                className="h-auto w-full"
                fill="none"
                role="img"
                aria-label="Органическая клеточная топология связанных бизнес-систем"
              >
                {/* Asymmetric biological cellular pathways & undulating contour membranes */}
                <g
                  style={{
                    transform: `translate(${shift.x * 7}px, ${shift.y * 6}px)`,
                    transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {/* Sweeping multi-strand exterior branching conduits */}
                  <path
                    d="M -15 78 C 82 108, 152 135, 258 205 C 338 258, 432 285, 555 258"
                    stroke="#ffffff"
                    strokeOpacity="0.46"
                    strokeWidth="1.15"
                  />
                  <path
                    d="M -15 92 C 88 122, 146 150, 254 214 C 334 268, 428 298, 555 272"
                    stroke="#ffffff"
                    strokeOpacity="0.24"
                    strokeWidth="0.8"
                  />
                  <path
                    d="M -15 352 C 110 315, 185 268, 258 205 C 325 148, 412 92, 555 58"
                    stroke="#ffffff"
                    strokeOpacity="0.46"
                    strokeWidth="1.15"
                  />
                  <path
                    d="M -15 338 C 102 302, 178 256, 252 198 C 318 140, 405 82, 555 46"
                    stroke="#ffffff"
                    strokeOpacity="0.24"
                    strokeWidth="0.8"
                  />
                  <path
                    d="M 145 -15 C 178 78, 206 146, 258 205 C 306 262, 344 334, 392 435"
                    stroke="#ffffff"
                    strokeOpacity="0.3"
                    strokeWidth="0.95"
                  />

                  {/* Organic irregular cellular contour lobes */}
                  <path
                    d="M 142 194 C 148 112, 232 76, 308 106 C 378 134, 412 196, 384 262 C 354 332, 266 346, 198 312 C 148 286, 138 242, 142 194 Z"
                    stroke="#ffffff"
                    strokeOpacity="0.28"
                    strokeWidth="1.1"
                  />
                  <path
                    d="M 164 198 C 170 132, 238 102, 298 124 C 356 146, 384 198, 360 252 C 336 306, 266 318, 212 290 C 172 270, 160 236, 164 198 Z"
                    stroke="#ffffff"
                    strokeOpacity="0.38"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M 186 202 C 192 150, 244 128, 288 144 C 334 160, 354 202, 336 244 C 318 282, 266 290, 224 268 C 194 252, 182 230, 186 202 Z"
                    stroke="#ffffff"
                    strokeOpacity="0.48"
                    strokeWidth="0.9"
                  />
                  <path
                    d="M 208 205 C 214 168, 250 152, 280 164 C 312 176, 326 205, 312 234 C 298 260, 264 266, 236 250 C 216 238, 205 224, 208 205 Z"
                    stroke="#ffffff"
                    strokeOpacity="0.62"
                    strokeWidth="0.95"
                  />
                  <path
                    d="M 230 207 C 234 186, 256 176, 274 184 C 292 192, 298 208, 290 224 C 282 238, 262 242, 246 232 C 234 224, 228 216, 230 207 Z"
                    stroke="#ffffff"
                    strokeOpacity="0.82"
                    strokeWidth="1.1"
                  />
                </g>

                {/* Connected satellite process hubs */}
                <g
                  style={{
                    transform: `translate(${shift.x * 13}px, ${shift.y * 10}px)`,
                    transition: 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  {(isEn
                    ? [
                        { cx: 112, cy: 118, label: 'Messaging' },
                        { cx: 424, cy: 108, label: 'AI Layer' },
                        { cx: 126, cy: 310, label: 'Operations' },
                        { cx: 418, cy: 316, label: 'Systems' },
                      ]
                    : [
                        { cx: 112, cy: 118, label: 'Коммуникации' },
                        { cx: 424, cy: 108, label: 'ИИ-слой' },
                        { cx: 126, cy: 310, label: 'Операции' },
                        { cx: 418, cy: 316, label: 'Системы' },
                      ]
                  ).map((node) => (
                    <g key={node.label}>
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r="24"
                        stroke="#ffffff"
                        strokeOpacity="0.22"
                        strokeWidth="0.85"
                      />
                      <circle
                        cx={node.cx}
                        cy={node.cy}
                        r="14"
                        stroke="#ffffff"
                        strokeOpacity="0.54"
                        strokeWidth="0.95"
                        fill="#050505"
                      />
                      <circle cx={node.cx} cy={node.cy} r="3.4" fill="#ffffff" />
                      <text
                        x={node.cx}
                        y={node.cy > 200 ? node.cy + 42 : node.cy - 34}
                        textAnchor="middle"
                        fill="#ffffff"
                        fillOpacity="0.82"
                        fontSize="11.5"
                        fontFamily="var(--font-display)"
                      >
                        {node.label}
                      </text>
                    </g>
                  ))}

                  <circle cx="262" cy="208" r="5.5" fill="#ffffff" />
                </g>
              </svg>
              </motion.div>
            </div>
          </NeuralReveal>
        </div>
      </div>
    </section>
  );
}
