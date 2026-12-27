import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Play, RotateCcw, Terminal } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EASE_OUT_EXPO, type ServiceId } from '../data/content';
import { useLanguage } from '../i18n/LanguageContext';
import {
  SANDBOX_PRESETS,
  simulateLeadPipeline,
  type SandboxChannel,
  type SandboxSimulationResult,
} from '../utils/liveDemoEngine';
import { NeuralReveal } from './neural/NeuralReveal';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { OrganicButton } from './ui/OrganicButton';
import { SectionHeading } from './ui/SectionHeading';

interface LiveDemoSandboxSectionProps {
  onApplyWorkflowToContact: (serviceId: ServiceId, prefillNote: string) => void;
}

const CHANNELS: { id: SandboxChannel; label: { ru: string; en: string } }[] = [
  { id: 'telegram', label: { ru: 'Telegram', en: 'Telegram' } },
  { id: 'whatsapp', label: { ru: 'WhatsApp', en: 'WhatsApp' } },
  { id: 'web', label: { ru: 'Веб-форма', en: 'Web Form' } },
];

export function LiveDemoSandboxSection({
  onApplyWorkflowToContact,
}: LiveDemoSandboxSectionProps) {
  const { lang, isEn } = useLanguage();
  const [selectedPresetId, setSelectedPresetId] = useState<string>(SANDBOX_PRESETS[0].id);
  const [channel, setChannel] = useState<SandboxChannel>(SANDBOX_PRESETS[0].channel);
  const [inputText, setInputText] = useState<string>(SANDBOX_PRESETS[0].message[lang]);
  const [result, setResult] = useState<SandboxSimulationResult>(() =>
    simulateLeadPipeline(SANDBOX_PRESETS[0].message[lang], SANDBOX_PRESETS[0].channel, lang),
  );
  const [completedSteps, setCompletedSteps] = useState<number>(4);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    // Keep preset text synchronized when switching language if user is still on a preset
    const activePreset = SANDBOX_PRESETS.find((p) => p.id === selectedPresetId);
    if (activePreset) {
      const nextText = activePreset.message[lang];
      setInputText(nextText);
      setResult(simulateLeadPipeline(nextText, channel, lang));
      setCompletedSteps(4);
      setIsRunning(false);
    } else {
      setResult((prev) => simulateLeadPipeline(inputText || SANDBOX_PRESETS[0].message[lang], prev.channel, lang));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const runSimulation = (msg: string, ch: SandboxChannel, clientX?: number, clientY?: number) => {
    const clean = msg.trim();
    if (!clean) return;
    clearTimers();
    if (clientX !== undefined && clientY !== undefined) {
      emitNeuralPulse(clientX, clientY, 1.25);
    }

    const nextResult = simulateLeadPipeline(clean, ch, lang);
    setResult(nextResult);
    setIsRunning(true);
    setCompletedSteps(0);

    [1, 2, 3, 4].forEach((stepNum, idx) => {
      const timer = window.setTimeout(() => {
        setCompletedSteps(stepNum);
        if (stepNum === 4) {
          setIsRunning(false);
        }
      }, 80 + idx * 130);
      timersRef.current.push(timer);
    });
  };

  const handleSelectPreset = (
    presetId: string,
    clientX: number,
    clientY: number,
  ) => {
    const preset = SANDBOX_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(preset.id);
    setChannel(preset.channel);
    setInputText(preset.message[lang]);
    runSimulation(preset.message[lang], preset.channel, clientX, clientY);
  };

  const handleApplyToContact = (clientX: number, clientY: number) => {
    emitNeuralPulse(clientX, clientY, 1.3);
    const note = isEn
      ? `Interested in an automated workflow similar to the Live Demo (${result.crmPayload.systems}). Sample scenario: ${result.intentLabel}.`
      : `Хотим внедрить контур, аналогичный живому демо (${result.crmPayload.systems}). Сценарий: ${result.intentLabel}.`;
    onApplyWorkflowToContact(result.recommendedService, note);
  };

  return (
    <section
      id="live-demo"
      aria-label={isEn ? 'Live AI Pipeline Sandbox' : 'Живое демо автоматизации'}
      className="relative z-10 border-t border-white/[0.1] py-24 lg:py-32"
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <SectionHeading
          kicker={isEn ? 'Interactive Sandbox' : 'Живой симулятор'}
          title={isEn ? 'Test the AI pipeline live.' : 'Проверьте AI-контур вживую.'}
          description={
            isEn
              ? 'Type any customer message or choose a scenario to watch how ProductFlow.ai classifies intent, extracts entities, creates a CRM deal, and sends an instant reply.'
              : 'Введите тестовое сообщение клиента или выберите готовый сценарий — система пошагово покажет AI-квалификацию, заполнение карточки CRM и автоответ.'
          }
        />

        <NeuralReveal delay={0.08} className="mt-12">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch">
            {/* Left Console: Incoming Message Composer */}
            <div className="frosted-obsidian-slab flex flex-col justify-between rounded-[22px] p-6 sm:p-7 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-white/80">
                    <Terminal className="h-4 w-4 text-white/60" aria-hidden="true" />
                    <span>{isEn ? 'Inbound Message Simulator' : 'Входящее обращение'}</span>
                  </div>
                  <span className="font-[var(--font-mono)] text-[11px] text-white/45 tabular-nums">
                    {result.leadId}
                  </span>
                </div>

                {/* Channel segmented switcher */}
                <div className="mt-5">
                  <p className="text-xs text-[#9A9AA2]">
                    {isEn ? 'Source channel' : 'Канал обращения'}
                  </p>
                  <div
                    role="group"
                    aria-label={isEn ? 'Source channel' : 'Канал обращения'}
                    className="mt-2 inline-flex flex-wrap gap-1.5 rounded-xl border border-white/[0.1] bg-black/55 p-1"
                  >
                    {CHANNELS.map((ch) => {
                      const active = channel === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={(e) => {
                            setChannel(ch.id);
                            runSimulation(inputText, ch.id, e.clientX, e.clientY);
                          }}
                          className={`min-h-9 whitespace-nowrap rounded-lg px-3.5 text-xs font-medium transition-all duration-150 ${
                            active
                              ? 'bg-white text-black'
                              : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                          }`}
                        >
                          {ch.label[lang]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Preset scenario buttons */}
                <div className="mt-5">
                  <p className="text-xs text-[#9A9AA2]">
                    {isEn ? 'Ready-to-test scenarios' : 'Готовые сценарии'}
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    {SANDBOX_PRESETS.map((preset) => {
                      const active = selectedPresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={(e) => handleSelectPreset(preset.id, e.clientX, e.clientY)}
                          className={`flex min-h-10 items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-left text-xs transition-all duration-150 ${
                            active
                              ? 'border-white/30 bg-white/[0.08] text-white'
                              : 'border-white/[0.09] bg-black/45 text-[#A0A0A0] hover:border-white/25 hover:text-white'
                          }`}
                        >
                          <span className="truncate">{preset.label[lang]}</span>
                          <span className="shrink-0 font-[var(--font-mono)] text-[10px] text-white/45">
                            {preset.channel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Editable prompt textarea */}
                <div className="mt-5">
                  <label
                    htmlFor="sandbox-message-input"
                    className="block text-xs text-[#9A9AA2]"
                  >
                    {isEn ? 'Customer message (editable)' : 'Сообщение клиента (можно изменить)'}
                  </label>
                  <textarea
                    id="sandbox-message-input"
                    rows={4}
                    value={inputText}
                    onChange={(e) => {
                      setSelectedPresetId('custom');
                      setInputText(e.target.value);
                    }}
                    placeholder={
                      isEn
                        ? 'Enter a customer request mentioning channel, CRM, or budget...'
                        : 'Введите запрос клиента: мессенджер, CRM, задачу или бюджет...'
                    }
                    className="mt-2 w-full resize-y rounded-xl border border-white/[0.14] bg-black/75 px-3.5 py-3 text-[13.5px] leading-relaxed text-white placeholder-white/30 transition-colors focus:border-white/55 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={(e) => handleSelectPreset(SANDBOX_PRESETS[0].id, e.clientX, e.clientY)}
                  className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap text-xs text-[#A0A0A0] transition-colors hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isEn ? 'Reset' : 'Сбросить'}</span>
                </button>

                <button
                  type="button"
                  data-testid="run-sandbox-btn"
                  disabled={!inputText.trim() || isRunning}
                  onClick={(e) => runSimulation(inputText, channel, e.clientX, e.clientY)}
                  className="frosted-pill-white inline-flex min-h-10 items-center gap-2 whitespace-nowrap rounded-full px-5 text-xs font-semibold transition-all disabled:opacity-50"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {isRunning
                      ? isEn
                        ? 'Processing…'
                        : 'Обрабатываем…'
                      : isEn
                        ? 'Run Simulation'
                        : 'Запустить симуляцию'}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Console: Step-by-Step Pipeline Trace & CRM Output */}
            <div
              data-testid="sandbox-output-panel"
              className="frosted-obsidian-slab-active flex flex-col justify-between rounded-[22px] p-6 sm:p-7 lg:col-span-7"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-4">
                  <p className="text-xs font-medium text-white/85">
                    {isEn ? 'Pipeline Execution Trace' : 'Ход обработки конвейера'}
                  </p>
                  <p className="font-[var(--font-mono)] text-[11px] text-white/55 tabular-nums">
                    {result.crmPayload.channel} · {result.latencyMs} {isEn ? 'ms' : 'мс'}
                  </p>
                </div>

                {/* 4 Animated Execution Steps */}
                <ol className="mt-5 space-y-3">
                  {result.steps.map((step, idx) => {
                    const done = completedSteps > idx;
                    return (
                      <motion.li
                        key={`${result.leadId}-${step.index}`}
                        initial={{ opacity: 0.35, y: 4 }}
                        animate={{ opacity: done ? 1 : 0.35, y: done ? 0 : 4 }}
                        transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                        className="flex items-start gap-3.5 border-b border-white/[0.06] pb-3 last:border-b-0 last:pb-0"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-mono transition-colors ${
                            done
                              ? 'border-white/50 bg-white text-black'
                              : 'border-white/20 bg-black text-white/50'
                          }`}
                        >
                          {done ? <Check className="h-3 w-3" /> : step.index}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-sm font-medium text-white">{step.title}</p>
                            <span className="shrink-0 font-[var(--font-mono)] text-[11px] text-white/45 tabular-nums">
                              {step.metric}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[13px] leading-relaxed text-[#9A9AA2]">
                            {step.detail}
                          </p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>

                {/* Extracted CRM Record + Instant Reply Preview */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${result.leadId}-${completedSteps >= 4 ? 'ready' : 'pending'}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: completedSteps >= 3 ? 1 : 0.4, y: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    className="mt-6 grid grid-cols-1 gap-4 border-t border-white/[0.1] pt-5 sm:grid-cols-2"
                  >
                    <div>
                      <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                        {isEn ? 'Generated CRM Record' : 'Карточка сделки в CRM'}
                      </p>
                      <dl className="mt-3 space-y-2 text-xs">
                        <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-1.5">
                          <dt className="text-[#707070]">{isEn ? 'Intent' : 'Категория'}</dt>
                          <dd className="text-right font-medium text-white">{result.intentLabel}</dd>
                        </div>
                        <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-1.5">
                          <dt className="text-[#707070]">{isEn ? 'Priority' : 'Приоритет'}</dt>
                          <dd className="text-right font-medium text-white">{result.priorityLabel}</dd>
                        </div>
                        <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-1.5">
                          <dt className="text-[#707070]">{isEn ? 'Budget / Scope' : 'Бюджет'}</dt>
                          <dd className="text-right font-[var(--font-mono)] text-white tabular-nums">
                            {result.extractedBudget}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3 border-b border-white/[0.06] pb-1.5">
                          <dt className="text-[#707070]">{isEn ? 'CRM Stage' : 'Этап CRM'}</dt>
                          <dd className="text-right text-white/90">{result.crmStage}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-[#707070]">{isEn ? 'Assigned Team' : 'Ответственный'}</dt>
                          <dd className="text-right text-white/90">{result.assignedQueue}</dd>
                        </div>
                      </dl>
                    </div>

                    <div className="flex flex-col justify-between border-t border-white/[0.08] pt-4 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-5">
                      <div>
                        <p className="font-[var(--font-mono)] text-[11px] text-white/50">
                          {isEn ? 'Instant Client Auto-Reply' : 'Автоответ клиенту'}
                        </p>
                        <p className="mt-3 text-[13px] leading-[1.65] text-white/90">
                          {result.autoReply}
                        </p>
                      </div>
                      <p className="mt-4 font-[var(--font-mono)] text-[11px] text-[#707070]">
                        {isEn ? 'Detected systems:' : 'Распознанный стек:'}{' '}
                        <span className="text-white/75">{result.crmPayload.systems}</span>
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
                <p className="text-xs text-[#707070]">
                  {isEn
                    ? 'Deterministic demo of our production intake & routing logic.'
                    : 'Интерактивная демонстрация боевой логики приёма и маршрутизации заявок.'}
                </p>
                <OrganicButton
                  variant="primary"
                  onClick={(e) => handleApplyToContact(e.clientX, e.clientY)}
                >
                  <span>{isEn ? 'Build This Workflow' : 'Внедрить такой контур'}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </OrganicButton>
              </div>
            </div>
          </div>
        </NeuralReveal>
      </div>
    </section>
  );
}
