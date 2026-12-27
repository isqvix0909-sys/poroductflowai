import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RotateCcw,
  Send,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import {
  EASE_OUT_EXPO,
  TELEGRAM_BASE_URL,
  TELEGRAM_HANDLE,
  type ServiceId,
} from '../data/content';
import { getSiteContent } from '../data/contentEn';
import { useLanguage } from '../i18n/LanguageContext';
import {
  validateContactSubmission,
  type ContactSubmissionInput,
  type ContactValidationErrors,
} from '../utils/contactValidation';
import { NeuralReveal } from './neural/NeuralReveal';
import { emitNeuralPulse } from './neural/neuralPulseBus';
import { OrganicButton } from './ui/OrganicButton';

interface ContactApiResult {
  status: 'delivered' | 'needs-config' | 'error';
  message: string;
  referenceId?: string;
  delivery?: string;
  formattedMessage?: string;
  telegramUrl?: string;
  missingEnvVars?: string[];
}

interface ContactProps {
  selectedService?: ServiceId;
  onServiceChange?: (serviceId: ServiceId) => void;
  prefillNote?: string;
  prefillNonce?: number;
  compactHeader?: boolean;
}

const CALL_DAYS = [
  { id: 'none', ru: 'Без созвона (чат)', en: 'Chat only (no call)' },
  { id: 'today', ru: 'Сегодня', en: 'Today' },
  { id: 'tomorrow', ru: 'Завтра', en: 'Tomorrow' },
  { id: 'in-2-days', ru: 'Через 2 дня', en: 'In 2 days' },
] as const;

const CALL_TIMES = ['11:00', '14:00', '16:30', '19:00'] as const;

export function Contact({
  selectedService = 'telegram',
  onServiceChange,
  prefillNote,
  prefillNonce = 0,
  compactHeader = false,
}: ContactProps) {
  const { lang, isEn } = useLanguage();
  const { briefServiceOptions } = getSiteContent(lang);

  const [selectedDay, setSelectedDay] = useState<(typeof CALL_DAYS)[number]['id']>('none');
  const [selectedTime, setSelectedTime] = useState<(typeof CALL_TIMES)[number]>('14:00');

  const [form, setForm] = useState<ContactSubmissionInput>({
    name: '',
    company: '',
    contact: '',
    serviceCategory: selectedService,
    description: '',
    callSlot: '',
    website: '',
  });

  useEffect(() => {
    setForm((prev) => ({ ...prev, serviceCategory: selectedService }));
  }, [selectedService]);

  useEffect(() => {
    if (!prefillNote || prefillNonce === 0) return;
    setResult(null);
    setForm((prev) => ({
      ...prev,
      serviceCategory: selectedService,
      description: prefillNote,
    }));
    setErrors((prev) => {
      if (!prev.description) return prev;
      const { description: _, ...rest } = prev;
      return rest;
    });
  }, [prefillNote, prefillNonce, selectedService]);

  useEffect(() => {
    if (selectedDay === 'none') {
      setForm((prev) => ({ ...prev, callSlot: '' }));
      return;
    }
    const dayObj = CALL_DAYS.find((d) => d.id === selectedDay);
    const dayLabel = dayObj ? dayObj[lang] : selectedDay;
    const tz = isEn ? 'UTC+3' : 'МСК';
    setForm((prev) => ({ ...prev, callSlot: `${dayLabel} · ${selectedTime} ${tz}` }));
  }, [selectedDay, selectedTime, lang, isEn]);

  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ContactApiResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [connectionBurst, setConnectionBurst] = useState(false);

  const triggerOrganicExpansion = (clientX: number, clientY: number) => {
    emitNeuralPulse(clientX, clientY, 1.75);
    window.setTimeout(() => emitNeuralPulse(clientX, clientY, 1.15), 110);
    setConnectionBurst(true);
    window.setTimeout(() => setConnectionBurst(false), 680);
  };

  const clearFieldError = (field: keyof ContactValidationErrors) => {
    if (!errors[field]) return;
    setErrors(({ [field]: _, ...rest }) => rest);
  };

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const check = validateContactSubmission(form);
    if (!check.valid) {
      setErrors(check.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setResult(null);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        code?: string;
        message?: string;
        errors?: ContactValidationErrors;
        referenceId?: string;
        delivery?: string;
        formattedMessage?: string;
        telegramUrl?: string;
        missingEnvVars?: string[];
      };

      if (response.ok && payload.ok) {
        setResult({
          status: 'delivered',
          message:
            payload.delivery === 'queued'
              ? isEn
                ? 'Your request is saved and queued for our team. We will get back to you soon.'
                : 'Заявка принята и сохранена. Мы свяжемся с вами в ближайшее время.'
              : payload.message ??
                (isEn
                  ? 'Your project request has been sent to ProductFlow.ai.'
                  : 'Заявка на проект отправлена в ProductFlow.ai.'),
          referenceId: payload.referenceId,
          delivery: payload.delivery,
          formattedMessage: payload.formattedMessage,
          telegramUrl: payload.telegramUrl,
        });
      } else if (payload.code === 'VALIDATION_ERROR' && payload.errors) {
        setErrors(payload.errors);
      } else if (
        payload.code === 'INTEGRATION_NOT_CONFIGURED' ||
        payload.code === 'DELIVERY_FAILED'
      ) {
        setResult({
          status: 'needs-config',
          message:
            payload.message ??
            (isEn
              ? 'Send your ready brief directly to @Productflowai below.'
              : 'Отправьте готовую заявку напрямую в @Productflowai ниже.'),
          formattedMessage: payload.formattedMessage,
          telegramUrl: payload.telegramUrl,
        });
      } else {
        setResult({
          status: 'error',
          message:
            payload.message ??
            (isEn
              ? 'Unable to submit right now. Please try again shortly.'
              : 'Не удалось отправить заявку прямо сейчас. Пожалуйста, попробуйте чуть позже.'),
        });
      }
    } catch {
      setResult({
        status: 'error',
        message: isEn
          ? 'Network error contacting the server. Check your connection or message @Productflowai directly.'
          : 'Сетевая ошибка при обращении к серверу. Проверьте подключение или напишите напрямую в @Productflowai.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setErrors({});
    setSelectedDay('none');
    setForm({
      name: '',
      company: '',
      contact: '',
      serviceCategory: selectedService,
      description: '',
      callSlot: '',
      website: '',
    });
  };

  return (
    <section
      id="contact"
      aria-label={isEn ? 'Contact' : 'Контакты'}
      className={`relative z-10 ${compactHeader ? 'py-10 lg:py-16' : 'border-t border-white/[0.1] py-24 lg:py-32'}`}
    >
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <NeuralReveal>
          <div className="relative overflow-hidden rounded-[26px] border border-white/[0.18] bg-black/92 p-7 sm:p-10 lg:p-14">
            <svg
              aria-hidden="true"
              viewBox="0 0 1200 280"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              fill="none"
            >
              <g
                stroke="#ffffff"
                strokeOpacity={connectionBurst ? 0.45 : 0.12}
                strokeWidth={connectionBurst ? 1.2 : 0.8}
                style={{ transition: 'stroke-opacity 360ms ease, stroke-width 360ms ease' }}
              >
                <path d="M-20 40 C 260 65, 510 175, 860 140 C 1020 124, 1110 70, 1220 35" />
                <path d="M-20 245 C 240 215, 540 120, 860 140 C 1025 152, 1125 215, 1220 250" />
              </g>
            </svg>

            <div className="relative z-10 grid grid-cols-1 gap-12 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <p className="inline-flex items-center gap-3 text-xs font-medium tracking-[0.06em] text-[#A0A0A0]">
                    <span aria-hidden="true" className="h-px w-6 bg-white/40" />
                    <span>{isEn ? 'Contact' : 'Контакты'}</span>
                  </p>
                  <h2 className="mt-4 font-[var(--font-display)] text-[clamp(2rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
                    {isEn ? "Let's build something strong." : 'Давайте создадим сильное решение.'}
                  </h2>
                  <p className="mt-4 max-w-[42ch] text-[15px] leading-[1.68] text-[#A0A0A0]">
                    {isEn
                      ? 'Tell us about your workflows and goals—or pick a 15-minute slot for a live architecture walkthrough.'
                      : 'Расскажите о вашем бизнесе и задаче, которую хотите решить — или выберите удобный слот на 15-минутный разбор.'}
                  </p>
                </div>

                <div className="mt-10 border-t border-white/[0.12] pt-6">
                  <p className="text-xs font-medium text-[#707070]">
                    {isEn ? 'Direct Channel' : 'Прямой канал'}
                  </p>
                  <p className="mt-2 text-sm text-[#A0A0A0]">
                    {isEn
                      ? 'Prefer messaging directly? Reach our engineering team on Telegram.'
                      : 'Удобнее написать напрямую? Свяжитесь с нашей инженерной командой в Telegram.'}
                  </p>
                  <div className="mt-4">
                    <a
                      href={TELEGRAM_BASE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => triggerOrganicExpansion(e.clientX, e.clientY)}
                      className="inline-flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-full border border-white/[0.2] bg-black/80 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/55 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      <Send className="h-4 w-4 text-white/90" aria-hidden="true" />
                      <span>{TELEGRAM_HANDLE}</span>
                    </a>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  {result && (result.status === 'delivered' || result.status === 'needs-config') ? (
                    <motion.div
                      key="contact-result"
                      data-testid="contact-response-panel"
                      data-delivery-status={result.status}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                      className="rounded-2xl border border-white/[0.18] bg-[#050505]/95 p-6 sm:p-7"
                    >
                      <div className="flex items-start gap-3">
                        {result.status === 'delivered' ? (
                          <CheckCircle2
                            className="mt-0.5 h-5 w-5 shrink-0 text-white"
                            aria-hidden="true"
                          />
                        ) : (
                          <AlertCircle
                            className="mt-0.5 h-5 w-5 shrink-0 text-white/85"
                            aria-hidden="true"
                          />
                        )}
                        <div>
                          <p className="font-[var(--font-mono)] text-xs text-[#A0A0A0]">
                            {result.status === 'delivered'
                              ? `${result.delivery === 'queued' ? (isEn ? 'Request saved' : 'Заявка принята') : isEn ? 'Request sent' : 'Заявка отправлена'}${result.referenceId ? ` · ${result.referenceId}` : ''}`
                              : isEn
                                ? 'Direct Telegram handoff'
                                : 'Отправка через Telegram'}
                          </p>
                          <h3 className="mt-1 font-[var(--font-display)] text-lg font-medium text-white">
                            {result.status === 'delivered'
                              ? result.delivery === 'queued'
                                ? isEn
                                  ? 'Your request is received.'
                                  : 'Мы получили вашу заявку.'
                                : isEn
                                  ? 'Your project request has been sent.'
                                  : 'Ваша заявка отправлена в бот.'
                              : isEn
                                ? 'Send your brief to @Productflowai'
                                : 'Отправьте заявку в @Productflowai'}
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-[#A0A0A0]">
                            {result.message}
                          </p>
                        </div>
                      </div>

                      {result.formattedMessage ? (
                        <pre className="mt-5 whitespace-pre-wrap rounded-xl border border-white/[0.12] bg-black p-4 font-[var(--font-mono)] text-xs leading-relaxed text-white/90">
                          {result.formattedMessage}
                        </pre>
                      ) : null}

                      <div className="mt-6 flex flex-wrap items-center gap-3">
                        {result.telegramUrl ? (
                          <OrganicButton
                            href={result.telegramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="primary"
                            onClick={(e) => triggerOrganicExpansion(e.clientX, e.clientY)}
                          >
                            <Send className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {isEn ? `Open in ${TELEGRAM_HANDLE}` : `Открыть в ${TELEGRAM_HANDLE}`}
                            </span>
                          </OrganicButton>
                        ) : null}

                        {result.formattedMessage ? (
                          <button
                            type="button"
                            onClick={() => handleCopy(result.formattedMessage ?? '')}
                            className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/[0.2] px-4 py-2 text-xs font-medium text-white/90 transition-colors hover:border-white/55 hover:text-white"
                          >
                            {copied ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>{isEn ? 'Copied' : 'Скопировано'}</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5 text-[#A0A0A0]" aria-hidden="true" />
                                <span>{isEn ? 'Copy brief' : 'Скопировать заявку'}</span>
                              </>
                            )}
                          </button>
                        ) : null}

                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex min-h-11 items-center gap-1.5 px-3 py-2 text-xs text-[#A0A0A0] transition-colors hover:text-white"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isEn ? 'New request' : 'Новая заявка'}</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="contact-form"
                      onSubmit={handleSubmit}
                      noValidate
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="space-y-5"
                    >
                      {/* Honeypot spam trap — hidden from real users */}
                      <div className="hidden" aria-hidden="true">
                        <label htmlFor="pf-website">Website</label>
                        <input
                          id="pf-website"
                          type="text"
                          tabIndex={-1}
                          autoComplete="off"
                          value={form.website ?? ''}
                          onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="pf-name" className="block text-sm font-medium text-white/90">
                            {isEn ? 'Name *' : 'Имя *'}
                          </label>
                          <input
                            id="pf-name"
                            type="text"
                            autoComplete="name"
                            value={form.name}
                            onChange={(e) => {
                              setForm((prev) => ({ ...prev, name: e.target.value }));
                              clearFieldError('name');
                            }}
                            aria-invalid={Boolean(errors.name)}
                            placeholder={isEn ? 'Alex' : 'Александр'}
                            className="mt-2 w-full rounded-xl border border-white/[0.16] bg-[#050505] px-4 py-3 text-sm text-white placeholder-white/30 transition-colors focus:border-white focus:outline-none"
                          />
                          {errors.name ? (
                            <p role="alert" className="mt-1.5 text-xs text-white/90 underline">
                              {errors.name}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="pf-company"
                            className="block text-sm font-medium text-white/90"
                          >
                            {isEn ? 'Company' : 'Компания'}{' '}
                            <span className="text-[#707070]">
                              ({isEn ? 'optional' : 'необязательно'})
                            </span>
                          </label>
                          <input
                            id="pf-company"
                            type="text"
                            autoComplete="organization"
                            value={form.company}
                            onChange={(e) =>
                              setForm((prev) => ({ ...prev, company: e.target.value }))
                            }
                            placeholder={
                              isEn ? 'Company name or industry' : 'Название компании или сфера бизнеса'
                            }
                            className="mt-2 w-full rounded-xl border border-white/[0.16] bg-[#050505] px-4 py-3 text-sm text-white placeholder-white/30 transition-colors focus:border-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="pf-contact"
                            className="block text-sm font-medium text-white/90"
                          >
                            {isEn ? 'Contact channel *' : 'Контакт для связи *'}
                          </label>
                          <input
                            id="pf-contact"
                            type="text"
                            value={form.contact}
                            onChange={(e) => {
                              setForm((prev) => ({ ...prev, contact: e.target.value }));
                              clearFieldError('contact');
                            }}
                            aria-invalid={Boolean(errors.contact)}
                            placeholder={isEn ? '@username, email, or phone' : '@username, email или телефон'}
                            className="mt-2 w-full rounded-xl border border-white/[0.16] bg-[#050505] px-4 py-3 text-sm text-white placeholder-white/30 transition-colors focus:border-white focus:outline-none"
                          />
                          {errors.contact ? (
                            <p role="alert" className="mt-1.5 text-xs text-white/90 underline">
                              {errors.contact}
                            </p>
                          ) : null}
                        </div>

                        <div>
                          <label
                            htmlFor="pf-service"
                            className="block text-sm font-medium text-white/90"
                          >
                            {isEn ? 'Direction *' : 'Направление *'}
                          </label>
                          <select
                            id="pf-service"
                            value={form.serviceCategory}
                            onChange={(e) => {
                              const next = e.target.value as ServiceId;
                              setForm((prev) => ({ ...prev, serviceCategory: next }));
                              onServiceChange?.(next);
                              clearFieldError('serviceCategory');
                            }}
                            aria-invalid={Boolean(errors.serviceCategory)}
                            className="mt-2 w-full rounded-xl border border-white/[0.16] bg-[#050505] px-4 py-3 text-sm text-white transition-colors focus:border-white focus:outline-none"
                          >
                            {briefServiceOptions.map((option) => (
                              <option key={option.id} value={option.id} className="bg-black text-white">
                                {option.label}
                              </option>
                            ))}
                          </select>
                          {errors.serviceCategory ? (
                            <p role="alert" className="mt-1.5 text-xs text-white/90 underline">
                              {errors.serviceCategory}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {/* 15-Minute Discovery Call Slot Picker */}
                      <div className="rounded-xl border border-white/[0.12] bg-white/[0.025] p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="inline-flex items-center gap-2 text-xs font-medium text-white/90">
                            <Calendar className="h-3.5 w-3.5 text-white/65" aria-hidden="true" />
                            <span>
                              {isEn
                                ? 'Optional 15-min discovery call slot'
                                : 'Удобный слот на 15-минутный созвон (по желанию)'}
                            </span>
                          </p>
                          {form.callSlot ? (
                            <span
                              data-testid="selected-call-slot"
                              className="font-[var(--font-mono)] text-[11px] text-white/80 tabular-nums"
                            >
                              {form.callSlot}
                            </span>
                          ) : null}
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {CALL_DAYS.map((day) => {
                            const active = selectedDay === day.id;
                            return (
                              <button
                                key={day.id}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setSelectedDay(day.id)}
                                className={`min-h-9 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-all duration-150 ${
                                  active
                                    ? 'border-white bg-white text-black'
                                    : 'border-white/[0.12] bg-black/60 text-white/75 hover:border-white/30 hover:text-white'
                                }`}
                              >
                                {day[lang]}
                              </button>
                            );
                          })}
                        </div>

                        {selectedDay !== 'none' ? (
                          <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] pt-2.5">
                            <span className="mr-1 font-[var(--font-mono)] text-[11px] text-[#8A8A92]">
                              {isEn ? 'Time (UTC+3):' : 'Время (МСК):'}
                            </span>
                            {CALL_TIMES.map((time) => {
                              const active = selectedTime === time;
                              return (
                                <button
                                  key={time}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => setSelectedTime(time)}
                                  className={`min-h-8 whitespace-nowrap rounded-md border px-2.5 font-[var(--font-mono)] text-xs tabular-nums transition-all duration-150 ${
                                    active
                                      ? 'border-white/50 bg-white/[0.14] text-white'
                                      : 'border-white/[0.1] bg-black/50 text-white/65 hover:border-white/30 hover:text-white'
                                  }`}
                                >
                                  {time}
                                </button>
                              );
                            })}
                          </div>
                        ) : null}
                      </div>

                      <div>
                        <label
                          htmlFor="pf-description"
                          className="block text-sm font-medium text-white/90"
                        >
                          {isEn ? 'Project details *' : 'Описание задачи *'}
                        </label>
                        <textarea
                          id="pf-description"
                          rows={4}
                          value={form.description}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, description: e.target.value }));
                            clearFieldError('description');
                          }}
                          aria-invalid={Boolean(errors.description)}
                          placeholder={
                            isEn
                              ? 'Describe your current workflows, tools, and what you want to automate or build.'
                              : 'Опишите текущие процессы, используемые сервисы и что вы хотите автоматизировать или разработать.'
                          }
                          className="mt-2 w-full resize-y rounded-xl border border-white/[0.16] bg-[#050505] px-4 py-3 text-sm text-white placeholder-white/30 transition-colors focus:border-white focus:outline-none"
                        />
                        {errors.description ? (
                          <p role="alert" className="mt-1.5 text-xs text-white/90 underline">
                            {errors.description}
                          </p>
                        ) : null}
                      </div>

                      {result?.status === 'error' ? (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-xl border border-white/30 bg-white/[0.06] px-4 py-3 text-xs text-white"
                        >
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{result.message}</span>
                        </div>
                      ) : null}

                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <p className="text-xs text-[#707070]">
                          {isEn ? 'We usually reply within a few hours.' : 'Обычно отвечаем в течение нескольких часов.'}
                        </p>
                        <OrganicButton
                          type="submit"
                          variant="primary"
                          pulseStrength={1.35}
                          testId="send-project-request-btn"
                        >
                          {submitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                              <span>{isEn ? 'Sending request…' : 'Отправляем заявку…'}</span>
                            </>
                          ) : (
                            <>
                              <span>{isEn ? 'Send Request' : 'Отправить заявку'}</span>
                              <ArrowRight className="h-4 w-4" aria-hidden="true" />
                            </>
                          )}
                        </OrganicButton>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </NeuralReveal>
      </div>
    </section>
  );
}
