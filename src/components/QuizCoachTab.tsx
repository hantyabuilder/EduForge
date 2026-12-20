import { useState, type FC } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import type {
  AnalogyFollowUp,
  AssessmentData,
  CoachEvaluation,
  EvaluationStatus,
  QuestionEvaluation,
} from '../types/curriculum';

interface QuizCoachTabProps {
  assessment: AssessmentData | null;
  userAnswers: Record<number, string>;
  evaluation: CoachEvaluation | null;
  extraAnalogies: Record<number, AnalogyFollowUp[]>;
  isGeneratingAssessment: boolean;
  isEvaluating: boolean;
  evaluationError: string | null;
  analogyLoadingId: number | null;
  onChangeAnswer: (questionId: number, value: string) => void;
  onEvaluate: () => void;
  onRequestAnalogy: (questionId: number, followUpNote?: string) => void;
  onJumpToChapter: (chapterNumber: number) => void;
}

function getStatusDisplay(status: EvaluationStatus) {
  switch (status) {
    case 'tepat':
      return {
        label: 'Tepat',
        textClass: 'text-emerald-700',
        surfaceClass: 'bg-emerald-50 border-emerald-200',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />,
      };
    case 'sebagian':
      return {
        label: 'Perlu Pendalaman',
        textClass: 'text-amber-800',
        surfaceClass: 'bg-amber-50 border-amber-200',
        icon: <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />,
      };
    default:
      return {
        label: 'Perlu Perbaikan',
        textClass: 'text-red-800',
        surfaceClass: 'bg-red-50 border-red-200',
        icon: <AlertCircle className="w-4 h-4 text-red-700 shrink-0" />,
      };
  }
}

export const QuizCoachTab: FC<QuizCoachTabProps> = ({
  assessment,
  userAnswers,
  evaluation,
  extraAnalogies,
  isGeneratingAssessment,
  isEvaluating,
  evaluationError,
  analogyLoadingId,
  onChangeAnswer,
  onEvaluate,
  onRequestAnalogy,
  onJumpToChapter,
}) => {
  const [openHints, setOpenHints] = useState<Record<number, boolean>>({});
  const [openKeys, setOpenKeys] = useState<Record<number, boolean>>({});
  const [followUpNotes, setFollowUpNotes] = useState<Record<number, string>>({});

  if (!assessment) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 flex flex-col items-center justify-center text-center gap-3 min-h-[320px]">
        {isGeneratingAssessment ? (
          <>
            <Loader2 className="w-6 h-6 text-[#0F4C81] animate-spin" />
            <p className="font-display text-lg font-semibold text-slate-900">
              Agen 3 sedang menyusun 5 soal skenario nyata...
            </p>
            <p className="text-sm text-slate-600 max-w-md">
              Setiap pertanyaan dilengkapi studi kasus operasional, kunci pembahasan, dan rubrik penilaian terukur.
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-lg font-semibold text-slate-900">
              Paket evaluasi belum tersedia
            </p>
            <p className="text-sm text-slate-600 max-w-md">
              Agen 3 akan membuat 5 soal evaluasi berbasis kasus setelah modul materi selesai ditulis.
            </p>
          </>
        )}
      </div>
    );
  }

  const answeredCount = assessment.questions.filter(
    (q) => (userAnswers[q.id] ?? '').trim().length > 0
  ).length;

  const evalMap = new Map<number, QuestionEvaluation>();
  evaluation?.evaluations.forEach((ev) => {
    evalMap.set(ev.questionId, ev);
  });

  const toggleHint = (id: number) => {
    setOpenHints((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleKey = (id: number) => {
    setOpenKeys((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-[#0F4C81]">
              Agen 3 &amp; 4 · Evaluasi Skenario &amp; Umpan Balik Adaptif
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {answeredCount}/{assessment.questions.length} terjawab
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Target lulus {assessment.passingScore}/100</span>
          </div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Latihan &amp; Kuis Interaktif
          </h2>
          <p className="text-sm text-slate-600 max-w-[68ch] leading-relaxed">
            {assessment.instructions}
          </p>
        </div>

        <button
          type="button"
          onClick={onEvaluate}
          disabled={isEvaluating || answeredCount === 0}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3A63] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Agen 4 Menganalisis...
            </>
          ) : evaluation ? (
            'Evaluasi Ulang dengan Agen 4'
          ) : (
            'Nilai Jawaban dengan Agen 4'
          )}
        </button>
      </div>

      {evaluationError && (
        <div
          role="alert"
          className="px-4 py-3 text-sm text-red-800 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>{evaluationError}</span>
        </div>
      )}

      {evaluation && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 lg:p-7 space-y-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-200">
            <div className="space-y-2 max-w-[68ch]">
              <p className="text-xs font-medium text-[#0F4C81]">
                Ringkasan Evaluasi Personal · Agen 4 (Adaptive Feedback Coach)
              </p>
              <h3 className="font-display text-2xl font-bold text-slate-900">
                {evaluation.masteryLevel}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {evaluation.executiveSummary}
              </p>
            </div>
            <div className="shrink-0 md:text-right">
              <p className="text-xs text-slate-500">Skor Keseluruhan</p>
              <p className="font-mono text-4xl font-medium tabular-nums text-slate-900 mt-1">
                {evaluation.overallScore}
                <span className="text-lg text-slate-400">/100</span>
              </p>
              <p
                className={`text-xs font-semibold mt-1 ${
                  evaluation.overallScore >= assessment.passingScore
                    ? 'text-emerald-700'
                    : 'text-amber-800'
                }`}
              >
                {evaluation.overallScore >= assessment.passingScore
                  ? 'Melampaui target kelulusan'
                  : 'Belum mencapai target kelulusan'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Rekomendasi Materi Pendalaman
              </h4>
              {evaluation.recommendedModules.length > 0 ? (
                <div className="divide-y divide-slate-200 border-t border-slate-200">
                  {evaluation.recommendedModules.map((mod, i) => (
                    <div key={i} className="py-3 flex items-start justify-between gap-4">
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          Bab {mod.chapterNumber}: {mod.chapterTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-slate-600">{mod.reason}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onJumpToChapter(mod.chapterNumber)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F4C81] hover:text-[#0B3A63] whitespace-nowrap shrink-0 cursor-pointer mt-0.5"
                      >
                        Buka bab
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-600">
                  Seluruh konsep inti sudah dipahami dengan baik.
                </p>
              )}
            </div>

            <div className="space-y-3">
              <h4 className="text-sm font-semibold text-slate-900">
                Rencana Belajar Selanjutnya
              </h4>
              <ol className="space-y-2.5 text-sm text-slate-700 leading-relaxed">
                {evaluation.studyPlan.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="font-mono text-xs tabular-nums text-[#0F4C81] font-medium mt-0.5">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      <div className="space-y-6">
        {assessment.questions.map((q) => {
          const ev = evalMap.get(q.id);
          const statusMeta = ev ? getStatusDisplay(ev.status) : null;
          const hintsShown = Boolean(openHints[q.id]);
          const keyShown = Boolean(openKeys[q.id]);
          const extraList = extraAnalogies[q.id] ?? [];
          const isLoadingAnalogy = analogyLoadingId === q.id;

          return (
            <article
              key={q.id}
              className="bg-white border border-slate-200 rounded-xl p-6 lg:p-7 space-y-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono tabular-nums font-medium text-[#0F4C81]">
                      Soal {String(q.id).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={() => onJumpToChapter(q.relatedChapter)}
                      className="hover:text-[#0F4C81] underline decoration-slate-300 underline-offset-2 cursor-pointer"
                    >
                      Bab {q.relatedChapter}
                    </button>
                    <span aria-hidden="true">·</span>
                    <span>Tingkat {q.difficulty}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{q.title}</h3>
                </div>

                {ev && statusMeta && (
                  <div
                    className={`inline-flex items-center gap-2 px-3 py-1.5 border rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${statusMeta.surfaceClass} ${statusMeta.textClass}`}
                  >
                    {statusMeta.icon}
                    <span>{statusMeta.label}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{ev.score}/100</span>
                  </div>
                )}
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 lg:p-5 space-y-2">
                <p className="text-xs font-semibold text-slate-500">Skenario Kasus</p>
                <p className="text-sm leading-relaxed text-slate-700">{q.scenario}</p>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {q.question}
                </p>
                <button
                  type="button"
                  onClick={() => toggleHint(q.id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-[#0F4C81] transition-colors cursor-pointer"
                >
                  {hintsShown ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  {hintsShown ? 'Sembunyikan aspek yang dinilai' : 'Lihat aspek yang dinilai'}
                </button>
                {hintsShown && (
                  <ul className="pl-4 list-disc space-y-1 text-xs text-slate-600 pt-1">
                    {q.evaluationHints.map((hint, idx) => (
                      <li key={idx}>{hint}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor={`answer-${q.id}`}
                  className="block text-xs font-semibold text-slate-700"
                >
                  Jawaban &amp; Alasan Anda
                </label>
                <textarea
                  id={`answer-${q.id}`}
                  rows={4}
                  value={userAnswers[q.id] ?? ''}
                  onChange={(e) => onChangeAnswer(q.id, e.target.value)}
                  placeholder="Tuliskan keputusan, langkah penanganan, serta alasan logis Anda berdasarkan skenario di atas..."
                  className="w-full px-3.5 py-3 text-sm leading-relaxed text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none transition-colors resize-y"
                />
              </div>

              {ev && (
                <div className="pt-5 border-t border-slate-200 space-y-5">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#0F4C81]">
                      Analisis Umpan Balik · Agen 4
                    </p>
                    <p className="text-sm leading-relaxed text-slate-700">
                      {ev.supportiveFeedback}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-900">
                        Poin Kuat pada Jawaban Anda
                      </p>
                      {ev.strengths.length > 0 ? (
                        <ul className="space-y-1 text-sm text-slate-700">
                          {ev.strengths.map((str, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="text-emerald-700 select-none">–</span>
                              <span>{str}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-slate-500">
                          Belum ada poin kunci yang terdeteksi; mari perkuat dari konsep dasarnya.
                        </p>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-900">
                        Celah Logika / Hal yang Perlu Diperbaiki
                      </p>
                      <p className="text-sm leading-relaxed text-slate-700">{ev.logicGap}</p>
                    </div>
                  </div>

                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 lg:p-5 space-y-2.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <Lightbulb className="w-4 h-4 text-[#0F4C81] shrink-0" />
                      <span>Penjelasan Ulang dengan Analogi Sederhana</span>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-700">{ev.simplerAnalogy}</p>

                    {extraList.length > 0 && (
                      <div className="pt-3 mt-3 border-t border-slate-200 space-y-4">
                        {extraList.map((extra, idx) => (
                          <div key={idx} className="space-y-1.5 text-sm">
                            <p className="font-semibold text-slate-900">
                              Analogi Alternatif {idx + 1}: {extra.analogyTitle}
                            </p>
                            <p className="text-slate-700 leading-relaxed">
                              {extra.everydayAnalogy}
                            </p>
                            <p className="text-slate-600 leading-relaxed">
                              <span className="font-medium text-slate-800">
                                Kaitan ke skenario:{' '}
                              </span>
                              {extra.stepByStepBridge}
                            </p>
                            <p className="text-xs text-[#0F4C81] font-medium pt-0.5">
                              Coba renungkan: {extra.reflectionQuestion}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <input
                        type="text"
                        value={followUpNotes[q.id] ?? ''}
                        onChange={(e) =>
                          setFollowUpNotes((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Masih bingung bagian tertentu? Tulis di sini (opsional)..."
                        className="flex-1 min-w-0 px-3 py-2 text-xs text-slate-900 bg-white border border-slate-200 rounded-lg focus:border-[#0F4C81] focus:outline-none"
                      />
                      <button
                        type="button"
                        disabled={isLoadingAnalogy}
                        onClick={() => {
                          const note = followUpNotes[q.id];
                          onRequestAnalogy(q.id, note);
                          setFollowUpNotes((prev) => ({ ...prev, [q.id]: '' }));
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0F4C81] bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {isLoadingAnalogy ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Membuat analogi...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="w-3.5 h-3.5" />
                            Minta Analogi Lain
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600">
                      <span className="font-semibold text-slate-800">Langkah berikutnya: </span>
                      {ev.nextAction}
                    </span>
                    <button
                      type="button"
                      onClick={() => onJumpToChapter(ev.recommendedChapter)}
                      className="inline-flex items-center gap-1 font-semibold text-[#0F4C81] hover:text-[#0B3A63] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Tinjau Bab {ev.recommendedChapter}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => toggleKey(q.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F4C81] transition-colors cursor-pointer"
                >
                  {keyShown ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  {keyShown
                    ? 'Sembunyikan kunci jawaban & rubrik (Agen 3)'
                    : 'Lihat kunci jawaban & rubrik penilaian (Agen 3)'}
                </button>

                {keyShown && (
                  <div className="mt-4 space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-slate-900">
                        Kunci Jawaban &amp; Pembahasan Acuan
                      </p>
                      <p className="text-sm leading-relaxed text-slate-700">{q.answerKey}</p>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-sm text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-900">
                              Kriteria Penilaian
                            </th>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-900 whitespace-nowrap">
                              Bobot
                            </th>
                            <th className="px-4 py-2 text-xs font-semibold text-slate-900">
                              Ekspektasi Jawaban
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white">
                          {q.rubric.map((r, idx) => (
                            <tr key={idx}>
                              <td className="px-4 py-2.5 text-xs font-medium text-slate-900 align-top">
                                {r.criterion}
                              </td>
                              <td className="px-4 py-2.5 text-xs font-mono tabular-nums text-slate-700 align-top whitespace-nowrap">
                                {r.weightPercent}%
                              </td>
                              <td className="px-4 py-2.5 text-xs text-slate-600 align-top leading-relaxed">
                                {r.expectation}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl px-6 py-4">
        <p className="text-xs text-slate-600 tabular-nums">
          {answeredCount} dari {assessment.questions.length} skenario sudah memiliki jawaban.
        </p>
        <button
          type="button"
          onClick={onEvaluate}
          disabled={isEvaluating || answeredCount === 0}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3A63] disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isEvaluating ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Menilai jawaban...
            </>
          ) : evaluation ? (
            'Evaluasi Ulang dengan Agen 4'
          ) : (
            'Nilai Jawaban dengan Agen 4'
          )}
        </button>
      </div>
    </div>
  );
};
