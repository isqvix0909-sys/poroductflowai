import { ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AnimatedWorkflow, type WorkflowNodeItem } from '../components/neural/AnimatedWorkflow';
import { CONNECTED_SOLUTIONS, type ServiceId } from '../data/content';
import { useRouter } from '../router/RouterContext';
import { OrganicButton } from '../components/ui/OrganicButton';
import { SectionHeading } from '../components/ui/SectionHeading';

const SECONDARY_CONTOURS = [
  'M 40 230 C 110 210, 130 175, 170 165 C 250 185, 330 132, 425 95 C 515 128, 600 232, 690 205 C 780 175, 855 142, 945 112 C 1035 148, 1095 242, 1165 218 C 1220 200, 1265 170, 1310 150',
  'M 45 95 C 105 118, 135 148, 170 165 C 275 130, 340 72, 425 95 C 540 68, 610 170, 690 205 C 800 232, 855 88, 945 112 C 1045 84, 1105 186, 1165 218 C 1220 232, 1270 250, 1310 270',
  'M 170 165 C 295 245, 520 285, 690 205',
  'M 425 95 C 580 34, 795 36, 945 112',
  'M 690 205 C 840 278, 1035 280, 1165 218',
];

const WORKFLOW_SCENARIOS = [
  {
    id: 'commerce',
    label: 'Заказы в Telegram',
    nodeIndex: 0,
    note: 'Начинается в клиентских каналах и проходит через обработку данных в автоматизацию бизнеса.',
  },
  {
    id: 'ai-triage',
    label: 'AI-разбор заявок',
    nodeIndex: 1,
    note: 'Фокусируется на обработке данных для классификации запросов перед действиями в CRM.',
  },
  {
    id: 'crm-sync',
    label: 'Синхронизация CRM',
    nodeIndex: 3,
    note: 'Показывает интеграцию систем с обменом данными между мессенджерами, базами и биллингом.',
  },
  {
    id: 'autonomous',
    label: 'Умная маршрутизация',
    nodeIndex: 4,
    note: 'Демонстрирует умные сценарии, объединяющие строгие правила и AI-ассистентов.',
  },
] as const;

interface WorkflowPageProps {
  onSelectServiceForProject: (serviceId: ServiceId) => void;
}

export function WorkflowPage({ onSelectServiceForProject }: WorkflowPageProps) {
  const { navigate } = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  const [demoConnectedNode, setDemoConnectedNode] = useState<string | null>(null);

  const workflowNodes = useMemo<(WorkflowNodeItem & { relatedService: ServiceId })[]>(
    () =>
      CONNECTED_SOLUTIONS.map((node) => ({
        id: node.id,
        index: node.index,
        title: node.title,
        summary: node.summary,
        secondaryNote: node.connectionNote,
        relatedService: node.relatedService,
        x: node.x,
        y: node.y,
      })),
    [],
  );

  return (
    <div className="relative z-10 py-16 lg:py-24">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            as="h1"
            kicker="Студия архитектуры"
            title="Проследите связь каждого процесса."
            description="Нажмите на любой узел или выберите сценарий, чтобы увидеть, как сигналы, данные и автоматизация проходят через единую систему."
          />

          <div className="flex flex-wrap gap-2">
            {WORKFLOW_SCENARIOS.map((preset) => {
              const selected = activeIndex === preset.nodeIndex;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setActiveIndex(preset.nodeIndex)}
                  className={`min-h-9 whitespace-nowrap rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    selected
                      ? 'border-white bg-white text-black'
                      : 'border-white/[0.16] bg-black/85 text-[#A0A0A0] hover:border-white/45 hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        <AnimatedWorkflow
          workflowId="dedicated-workflow"
          testId="dedicated-workflow"
          variant="solutions"
          nodes={workflowNodes}
          viewBoxWidth={1320}
          viewBoxHeight={310}
          ambientContours={SECONDARY_CONTOURS}
          scrollProgress={0.85}
          controlledActiveIndex={activeIndex}
          onActiveChange={(idx) => setActiveIndex(idx)}
          actionLabel="Подключить этот контур"
          onAction={(node) => {
            setDemoConnectedNode(node.title);
            onSelectServiceForProject(node.relatedService);
          }}
          ariaLabel="Интерактивная топология архитектуры из пяти узлов"
        />

        {demoConnectedNode ? (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.2] bg-[#050505]/95 px-6 py-5">
            <div>
              <p className="font-[var(--font-mono)] text-xs text-[#A0A0A0]">
                Интерактивный режим демонстрации
              </p>
              <p className="mt-1 text-sm text-white">
                Выбран контур <span className="font-medium">«{demoConnectedNode}»</span>.
                Готовы спроектировать такую связку под ваш стек?
              </p>
            </div>
            <OrganicButton variant="primary" onClick={() => navigate('/contact')}>
              <span>Настроить в заявке</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </OrganicButton>
          </div>
        ) : null}

        <div className="mt-16 grid grid-cols-1 gap-4 border-t border-white/[0.12] pt-12 md:grid-cols-5">
          {CONNECTED_SOLUTIONS.map((node, idx) => (
            <button
              key={node.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`rounded-2xl border p-5 text-left transition-colors ${
                activeIndex === idx
                  ? 'border-white/65 bg-white/[0.06]'
                  : 'border-white/[0.12] bg-black/85 hover:border-white/35'
              }`}
            >
              <p className="font-[var(--font-mono)] text-xs tabular-nums text-[#707070]">
                {node.index}
              </p>
              <h2 className="mt-2 font-[var(--font-display)] text-base font-medium text-white">
                {node.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#A0A0A0]">{node.connectionNote}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
