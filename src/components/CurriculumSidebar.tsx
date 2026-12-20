import type { FC, FormEvent } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import type { CurriculumInput, GeneratedCurriculum, LearnerLevel } from '../types/curriculum';

const LEVELS: LearnerLevel[] = ['Pemula', 'Menengah', 'Praktisi'];

interface CurriculumSidebarProps {
  formInput: CurriculumInput;
  isGenerating: boolean;
  savedHistory: GeneratedCurriculum[];
  activeId: string | null;
  onChangeInput: (next: CurriculumInput) => void;
  onRegenerate: () => void;
  onSelectSaved: (item: GeneratedCurriculum) => void;
  onDeleteSaved: (id: string) => void;
}

export const CurriculumSidebar: FC<CurriculumSidebarProps> = ({
  formInput,
  isGenerating,
  savedHistory,
  activeId,
  onChangeInput,
  onRegenerate,
  onSelectSaved,
  onDeleteSaved,
}) => {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onRegenerate();
  };

  return (
    <aside className="lg:w-[300px] shrink-0 space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
      >
        <h2 className="font-display text-base font-semibold text-slate-900">
          Profil Pelatihan
        </h2>

        <div className="space-y-1">
          <label
            htmlFor="sidebar-topic"
            className="block text-xs font-semibold text-slate-700"
          >
            Topik Pelatihan
          </label>
          <input
            id="sidebar-topic"
            type="text"
            required
            value={formInput.topic}
            onChange={(e) => onChangeInput({ ...formInput, topic: e.target.value })}
            className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <span className="block text-xs font-semibold text-slate-700">Level Peserta</span>
          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
            {LEVELS.map((lvl) => {
              const active = formInput.level === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeInput({ ...formInput, level: lvl })}
                  className={`px-1.5 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F4C81] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sidebar-industry"
            className="block text-xs font-semibold text-slate-700"
          >
            Fokus Industri / Konteks
          </label>
          <input
            id="sidebar-industry"
            type="text"
            required
            value={formInput.industryContext}
            onChange={(e) =>
              onChangeInput({ ...formInput, industryContext: e.target.value })
            }
            className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label
            htmlFor="sidebar-bg"
            className="block text-xs font-semibold text-slate-700"
          >
            Latar Belakang Peserta
          </label>
          <textarea
            id="sidebar-bg"
            rows={2}
            value={formInput.backgroundNote}
            onChange={(e) =>
              onChangeInput({ ...formInput, backgroundNote: e.target.value })
            }
            className="w-full px-3 py-2 text-xs text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isGenerating}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3A63] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Merancang ulang...
            </>
          ) : (
            'Buat Ulang Kurikulum'
          )}
        </button>
      </form>

      {savedHistory.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Riwayat Tersimpan
          </h3>
          <div className="divide-y divide-slate-200 -mx-2">
            {savedHistory.map((item) => {
              const isActive = item.id === activeId;
              return (
                <div
                  key={item.id}
                  className={`py-2.5 px-2 flex items-start justify-between gap-2 rounded-lg transition-colors ${
                    isActive ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectSaved(item)}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <p
                      className={`text-xs font-semibold truncate ${
                        isActive ? 'text-[#0F4C81]' : 'text-slate-800'
                      }`}
                    >
                      {item.syllabus.courseTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {item.input.level} · {item.input.industryContext}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus ${item.syllabus.courseTitle}`}
                    onClick={() => onDeleteSaved(item.id)}
                    className="p-1 text-slate-400 hover:text-red-700 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </aside>
  );
};
