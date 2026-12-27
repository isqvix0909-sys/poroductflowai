import { ArrowLeft } from 'lucide-react';
import { TELEGRAM_BASE_URL, TELEGRAM_HANDLE } from '../data/content';
import { Link } from '../router/RouterContext';

export function PrivacyPage() {
  return (
    <div className="relative z-10 py-20 lg:py-28">
      <div className="mx-auto max-w-[820px] px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#A0A0A0] transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>На главную</span>
        </Link>

        <h1 className="mt-8 font-[var(--font-display)] text-[clamp(2.1rem,4vw,3.2rem)] font-medium tracking-[-0.03em] text-white">
          Политика конфиденциальности
        </h1>
        <p className="mt-3 font-[var(--font-mono)] text-xs text-[#707070]">
          ProductFlow.ai · Действует с 2026 года
        </p>

        <div className="mt-10 space-y-8 border-t border-white/[0.14] pt-8 text-[15px] leading-[1.75] text-[#A0A0A0]">
          <section>
            <h2 className="font-[var(--font-display)] text-lg font-medium text-white">
              1. Какие данные вы передаёте
            </h2>
            <p className="mt-2">
              При отправке заявки через контактную форму мы обрабатываем только те сведения, которые
              вы указали добровольно: имя, название компании (при желании), контакт для связи
              (Telegram, email или телефон), выбранное направление и описание задачи.
            </p>
          </section>

          <section>
            <h2 className="font-[var(--font-display)] text-lg font-medium text-white">
              2. Как используются данные
            </h2>
            <p className="mt-2">
              Переданные сведения используются исключительно для оценки ваших технических требований,
              ответа на обращение и подготовки предложения по проекту. ProductFlow.ai не продаёт и не
              передаёт контактные данные посетителей сторонним маркетинговым брокерам.
            </p>
          </section>

          <section>
            <h2 className="font-[var(--font-display)] text-lg font-medium text-white">
              3. Каналы доставки и безопасность
            </h2>
            <p className="mt-2">
              Заявки проходят проверку на стороне клиента и сервера, защищены от автоматического
              спама ограничением частоты запросов и передаются только в настроенные каналы
              ProductFlow.ai либо напрямую в ваш диалог в Telegram с{' '}
              <a
                href={TELEGRAM_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-4 hover:opacity-80"
              >
                {TELEGRAM_HANDLE}
              </a>
              .
            </p>
          </section>

          <section>
            <h2 className="font-[var(--font-display)] text-lg font-medium text-white">
              4. Хранилище браузера
            </h2>
            <p className="mt-2">
              Сайт использует минимальное сессионное хранилище браузера исключительно для того, чтобы
              не показывать вступительную анимацию повторно в рамках текущего визита. Рекламные
              пиксели и сторонние трекинговые cookies не используются.
            </p>
          </section>

          <section>
            <h2 className="font-[var(--font-display)] text-lg font-medium text-white">
              5. Запрос на удаление данных
            </h2>
            <p className="mt-2">
              Вы можете в любой момент запросить доступ к данным вашей заявки или их удаление,
              написав нам в{' '}
              <a
                href={TELEGRAM_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-white underline underline-offset-4 hover:opacity-80"
              >
                {TELEGRAM_HANDLE}
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
