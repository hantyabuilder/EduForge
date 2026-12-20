import type { FC } from 'react';
import { AlertCircle, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import type { AgentStageState, PipelineProgress } from '../types/curriculum';
import type { ActiveTab } from './TopBar';

interface PipelineStripProps {
  progress: PipelineProgress;
  activeTab: ActiveTab;
  hasSyllabus: boolean;
  hasMaterial: boolean;
  hasAssessment: boolean;
  onSelectTab: (tab: ActiveTab) => void;
}

interface StageMeta {
  key: 'agent1' | 'agent2' | 'agent3' | 'agent4';
  index: string;
  name: string;
  role: string;
  tab: ActiveTab;
  enabled: boolean;
}

function stateLabel(state: AgentStageState): string {
  switch (state) {
    case 'running':
      return 'Memproses';
    case 'completed':
      return 'Selesai';
    case 'ready':
      return 'Siap menilai';
    case 'error':
      return 'Terhenti';
    default:
      return 'Menunggu';
  }
}

function renderStateIcon(state: AgentStageState) {
  switch (state) {
    case 'running':
      return <Loader2 className="w-4 h-4 text-[#0F4C81] animate-spin shrink-0" />;
    case 'completed':
      return <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />;
    case 'ready':
      return <Circle className="w-4 h-4 text-[#0F4C81] shrink-0" />;
    case 'error':
      return <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />;
    default:
      return <Circle className="w-4 h-4 text-slate-300 shrink-0" />;
  }
}

export const PipelineStrip: FC<PipelineStripProps> = ({
  progress,
  activeTab,
  hasSyllabus,
  hasMaterial,
  hasAssessment,
  onSelectTab,
}) => {
  const stages: StageMeta[] = [
    {
      key: 'agent1',
      index: '01',
      name: 'Arsitek Kurikulum',
      role: 'Silabus bertahap',
      tab: 'syllabus',
      enabled: hasSyllabus,
    },
    {
      key: 'agent2',
      index: '02',
      name: 'Penulis Materi',
      role: 'Modul & studi kasus',
      tab: 'material',
      enabled: hasMaterial,
    },
    {
      key: 'agent3',
      index: '03',
      name: 'Pembuat Evaluasi',
      role: '5 soal skenario nyata',
      tab: 'quiz',
      enabled: hasAssessment,
    },
    {
      key: 'agent4',
      index: '04',
      name: 'Pelatih Adaptif',
      role: 'Koreksi & analogi',
      tab: 'quiz',
      enabled: hasAssessment,
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        {stages.map((stage) => {
          const st = progress[stage.key];
          const isCurrentTab =
            (stage.key === 'agent1' && activeTab === 'syllabus') ||
            (stage.key === 'agent2' && activeTab === 'material') ||
            ((stage.key === 'agent3' || stage.key === 'agent4') && activeTab === 'quiz');

          return (
            <button
              key={stage.key}
              type="button"
              disabled={!stage.enabled}
              onClick={() => stage.enabled && onSelectTab(stage.tab)}
              className={`px-4 py-3.5 text-left flex items-start gap-3 transition-colors ${
                stage.enabled ? 'cursor-pointer hover:bg-slate-50' : 'cursor-default opacity-80'
              } ${isCurrentTab && stage.enabled ? 'bg-slate-50/90' : ''}`}
            >
              <div className="mt-0.5">{renderStateIcon(st)}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    Agen {stage.index}
                  </span>
                  <span
                    className={`text-xs font-medium whitespace-nowrap ${
                      st === 'completed'
                        ? 'text-emerald-700'
                        : st === 'running'
                        ? 'text-[#0F4C81]'
                        : st === 'error'
                        ? 'text-red-700'
                        : 'text-slate-500'
                    }`}
                  >
                    {stateLabel(st)}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                  {stage.name}
                </p>
                <p className="text-xs text-slate-500 truncate">{stage.role}</p>
              </div>
            </button>
          );
        })}
      </div>

      {progress.activeMessage && (
        <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center gap-2 text-xs text-slate-700">
          <Loader2 className="w-3.5 h-3.5 text-[#0F4C81] animate-spin shrink-0" />
          <span>{progress.activeMessage}</span>
        </div>
      )}

      {progress.errorMessage && (
        <div
          role="alert"
          className="px-4 py-3 border-t border-red-200 bg-red-50 flex items-start gap-2.5 text-sm text-red-800"
        >
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>
            {progress.errorAgent ? `Kendala pada Agen ${progress.errorAgent}: ` : ''}
            {progress.errorMessage}
          </span>
        </div>
      )}
    </div>
  );
};
