import type { FC } from 'react';

export type ActiveTab = 'syllabus' | 'material' | 'quiz';

interface TopBarProps {
  hasCurriculum: boolean;
  activeTab: ActiveTab;
  onNavigateBuilder: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onNewCurriculum: () => void;
}

export const TopBar: FC<TopBarProps> = ({
  hasCurriculum,
  activeTab,
  onNavigateBuilder,
  onSelectTab,
  onNewCurriculum,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#F8FAFC]/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={onNavigateBuilder}
          className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0F4C81] transition-colors"
        >
          EduForge
        </button>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onNavigateBuilder}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
              !hasCurriculum
                ? 'border-[#0F4C81] text-slate-900'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Rancang
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('syllabus')}
            disabled={!hasCurriculum}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              hasCurriculum && activeTab === 'syllabus'
                ? 'border-[#0F4C81] text-slate-900 cursor-pointer'
                : hasCurriculum
                ? 'border-transparent hover:text-slate-900 cursor-pointer'
                : 'border-transparent text-slate-400 cursor-not-allowed'
            }`}
          >
            Silabus
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('material')}
            disabled={!hasCurriculum}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              hasCurriculum && activeTab === 'material'
                ? 'border-[#0F4C81] text-slate-900 cursor-pointer'
                : hasCurriculum
                ? 'border-transparent hover:text-slate-900 cursor-pointer'
                : 'border-transparent text-slate-400 cursor-not-allowed'
            }`}
          >
            Materi
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('quiz')}
            disabled={!hasCurriculum}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              hasCurriculum && activeTab === 'quiz'
                ? 'border-[#0F4C81] text-slate-900 cursor-pointer'
                : hasCurriculum
                ? 'border-transparent hover:text-slate-900 cursor-pointer'
                : 'border-transparent text-slate-400 cursor-not-allowed'
            }`}
          >
            Kuis
          </button>
        </nav>

        <button
          type="button"
          onClick={onNewCurriculum}
          className="px-4 py-2 text-sm font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3A63] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Kurikulum Baru
        </button>
      </div>
    </header>
  );
};
