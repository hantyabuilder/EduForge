import { useState, type FC } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import type { CurriculumInput, SyllabusChapter, SyllabusData } from '../types/curriculum';

type PhaseFilter = 'Semua' | SyllabusChapter['phase'];

const PHASE_OPTIONS: PhaseFilter[] = [
  'Semua',
  'Konsep Dasar',
  'Praktik Menengah',
  'Studi Kasus Lanjutan',
];

interface SyllabusTabProps {
  syllabus: SyllabusData | null;
  input: CurriculumInput;
  isLoading: boolean;
  onJumpToChapter: (chapterNumber: number) => void;
}

export const SyllabusTab: FC<SyllabusTabProps> = ({
  syllabus,
  input,
  isLoading,
  onJumpToChapter,
}) => {
  const [phaseFilter, setPhaseFilter] = useState<PhaseFilter>('Semua');

  if (!syllabus) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3 min-h-[320px]">
        {isLoading ? (
          <>
            <Loader2 className="w-6 h-6 text-[#0F4C81] animate-spin" />
            <p className="font-display text-lg font-semibold text-slate-900">
              Agen 1 sedang merancang peta silabus...
            </p>
            <p className="text-sm text-slate-600 max-w-md">
              Menyusun tahapan belajar dari konsep dasar, praktik menengah, hingga studi kasus lanjutan untuk {input.industryContext}.
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-lg font-semibold text-slate-900">
              Silabus belum tersedia
            </p>
            <p className="text-sm text-slate-600 max-w-md">
              Jalankan perancangan kurikulum multi-agent untuk menghasilkan struktur bab dan target kompetensi.
            </p>
          </>
        )}
      </div>
    );
  }

  const visibleChapters =
    phaseFilter === 'Semua'
      ? syllabus.chapters
      : syllabus.chapters.filter((ch) => ch.phase === phaseFilter);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
          <span className="font-medium text-[#0F4C81]">Agen 1 · Arsitek Kurikulum</span>
          <span aria-hidden="true">·</span>
          <span>Level {input.level}</span>
          <span aria-hidden="true">·</span>
          <span>{input.industryContext}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{syllabus.totalDurationHours} jam total</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{syllabus.chapters.length} bab</span>
        </div>

        <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 text-balance">
          {syllabus.courseTitle}
        </h2>
        <p className="text-base font-medium text-slate-700">{syllabus.tagline}</p>
        <p className="text-sm leading-relaxed text-slate-600 max-w-[70ch]">
          {syllabus.overview}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 py-6 border-t border-b border-slate-200">
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-900">Profil Peserta Sasaran</h3>
          <p className="text-sm leading-relaxed text-slate-600">{syllabus.targetAudience}</p>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-xs font-semibold text-slate-900">Prasyarat Awal</h3>
          <p className="text-sm leading-relaxed text-slate-600">{syllabus.prerequisite}</p>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold text-slate-900">
          Capaian Kompetensi Utama
        </h3>
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5">
          {syllabus.overallOutcomes.map((outcome, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-700">
              <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{outcome}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-6 border-t border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Peta Modul Pembelajaran
          </h3>
          <div
            role="group"
            aria-label="Filter tahap pembelajaran"
            className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {PHASE_OPTIONS.map((opt) => {
              const active = phaseFilter === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPhaseFilter(opt)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#0F4C81] shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-slate-200 border-t border-slate-200">
          {visibleChapters.map((chapter) => (
            <article key={chapter.chapterNumber} className="py-7 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-[#0F4C81]">
                      Bab {String(chapter.chapterNumber).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{chapter.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{chapter.durationMinutes} menit</span>
                  </div>
                  <h4 className="font-display text-lg font-semibold text-slate-900">
                    {chapter.title}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => onJumpToChapter(chapter.chapterNumber)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F4C81] hover:text-[#0B3A63] whitespace-nowrap shrink-0 cursor-pointer self-start md:mt-1"
                >
                  Baca materi bab
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-sm leading-relaxed text-slate-600 max-w-[70ch]">
                {chapter.summary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-900">Tujuan Kompetensi</p>
                  <ul className="space-y-1.5">
                    {chapter.competencies.map((comp, i) => (
                      <li key={i} className="text-sm text-slate-700 leading-relaxed flex gap-2">
                        <span className="text-slate-400 select-none">–</span>
                        <span>{comp}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 mb-1">Konsep Kunci</p>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {chapter.keyConcepts.join(' · ')}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-900 mb-1">Output Praktik</p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {chapter.practicalOutput}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
};
