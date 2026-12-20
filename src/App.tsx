import { useCallback, useEffect, useState } from 'react';
import { BuilderHero } from './components/BuilderHero';
import { CurriculumSidebar } from './components/CurriculumSidebar';
import { MaterialTab } from './components/MaterialTab';
import { PipelineStrip } from './components/PipelineStrip';
import { QuizCoachTab } from './components/QuizCoachTab';
import { SyllabusTab } from './components/SyllabusTab';
import { TopBar, type ActiveTab } from './components/TopBar';
import type {
  AnalogyFollowUp,
  AssessmentData,
  CoachEvaluation,
  CurriculumInput,
  GeneratedCurriculum,
  PipelineProgress,
  SyllabusData,
} from './types/curriculum';

const STORAGE_KEY = 'eduforge_curricula_v1';

const DEFAULT_INPUT: CurriculumInput = {
  topic: '',
  level: 'Pemula',
  backgroundNote: '',
  industryContext: '',
};

const INITIAL_PROGRESS: PipelineProgress = {
  agent1: 'idle',
  agent2: 'idle',
  agent3: 'idle',
  agent4: 'idle',
  activeMessage: '',
  errorAgent: null,
  errorMessage: null,
};

function loadSavedHistory(): GeneratedCurriculum[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GeneratedCurriculum[]) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [viewMode, setViewMode] = useState<'builder' | 'workspace'>('builder');
  const [activeTab, setActiveTab] = useState<ActiveTab>('syllabus');
  const [formInput, setFormInput] = useState<CurriculumInput>(DEFAULT_INPUT);
  const [savedHistory, setSavedHistory] = useState<GeneratedCurriculum[]>(() => loadSavedHistory());

  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeInput, setActiveInput] = useState<CurriculumInput>(DEFAULT_INPUT);
  const [syllabus, setSyllabus] = useState<SyllabusData | null>(null);
  const [materialMarkdown, setMaterialMarkdown] = useState<string>('');
  const [assessment, setAssessment] = useState<AssessmentData | null>(null);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [evaluation, setEvaluation] = useState<CoachEvaluation | null>(null);
  const [extraAnalogies, setExtraAnalogies] = useState<Record<number, AnalogyFollowUp[]>>({});

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<PipelineProgress>(INITIAL_PROGRESS);
  const [builderError, setBuilderError] = useState<string | null>(null);

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [analogyLoadingId, setAnalogyLoadingId] = useState<number | null>(null);

  const [targetChapter, setTargetChapter] = useState<number | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedHistory.slice(0, 12)));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [savedHistory]);

  const updateCurrentRecordInHistory = useCallback(
    (
      id: string | null,
      updater: (record: GeneratedCurriculum) => GeneratedCurriculum
    ) => {
      if (!id) return;
      setSavedHistory((prev) => prev.map((item) => (item.id === id ? updater(item) : item)));
    },
    []
  );

  const handleOpenSaved = (item: GeneratedCurriculum) => {
    setActiveId(item.id);
    setActiveInput(item.input);
    setFormInput(item.input);
    setSyllabus(item.syllabus);
    setMaterialMarkdown(item.materialMarkdown);
    setAssessment(item.assessment);
    setUserAnswers(item.userAnswers ?? {});
    setEvaluation(item.evaluation ?? null);
    setExtraAnalogies(item.extraAnalogies ?? {});
    setEvaluationError(null);
    setBuilderError(null);
    setProgress({
      agent1: 'completed',
      agent2: 'completed',
      agent3: 'completed',
      agent4: item.evaluation ? 'completed' : 'ready',
      activeMessage: '',
      errorAgent: null,
      errorMessage: null,
    });
    setActiveTab('syllabus');
    setViewMode('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSaved = (id: string) => {
    setSavedHistory((prev) => prev.filter((item) => item.id !== id));
    if (activeId === id) {
      handleNewCurriculum();
    }
  };

  const handleNewCurriculum = () => {
    if (isGenerating) return;
    setViewMode('builder');
    setBuilderError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenerateCurriculum = async () => {
    const trimmedTopic = formInput.topic.trim();
    const trimmedIndustry = formInput.industryContext.trim();

    if (trimmedTopic.length < 3 || trimmedIndustry.length < 2) {
      setBuilderError(
        'Mohon isi Topik Pelatihan (minimal 3 karakter) dan Fokus Industri/Konteks.'
      );
      return;
    }

    const payload: CurriculumInput = {
      topic: trimmedTopic,
      level: formInput.level,
      backgroundNote: formInput.backgroundNote.trim(),
      industryContext: trimmedIndustry,
    };

    setBuilderError(null);
    setEvaluationError(null);
    setIsGenerating(true);
    setActiveId(null);
    setActiveInput(payload);
    setSyllabus(null);
    setMaterialMarkdown('');
    setAssessment(null);
    setUserAnswers({});
    setEvaluation(null);
    setExtraAnalogies({});
    setActiveTab('syllabus');
    setViewMode('workspace');
    setProgress({
      agent1: 'running',
      agent2: 'idle',
      agent3: 'idle',
      agent4: 'idle',
      activeMessage: 'Menghubungkan ke Agen 1 (Curriculum Architect)...',
      errorAgent: null,
      errorMessage: null,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    try {
      const response = await fetch('/api/pipeline/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok || !response.body) {
        let message = 'Gagal memulai perancangan kurikulum.';
        try {
          const errData = (await response.json()) as { error?: string };
          if (errData.error) message = errData.error;
        } catch {
          // Keep default error message
        }
        setProgress((prev) => ({
          ...prev,
          agent1: 'error',
          activeMessage: '',
          errorAgent: 1,
          errorMessage: message,
        }));
        setIsGenerating(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const rawEvents = buffer.split('\n\n');
        buffer = rawEvents.pop() ?? '';

        for (const chunk of rawEvents) {
          const lines = chunk.split('\n');
          let eventName = '';
          let dataLine = '';
          for (const line of lines) {
            if (line.startsWith('event:')) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith('data:')) {
              dataLine += line.slice(5).trim();
            }
          }
          if (!eventName || !dataLine) continue;

          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(dataLine) as Record<string, unknown>;
          } catch {
            continue;
          }

          if (eventName === 'agent_start') {
            const agentNum = Number(parsed.agent);
            const message = typeof parsed.message === 'string' ? parsed.message : '';
            setProgress((prev) => ({
              ...prev,
              agent1: agentNum === 1 ? 'running' : prev.agent1,
              agent2: agentNum === 2 ? 'running' : prev.agent2,
              agent3: agentNum === 3 ? 'running' : prev.agent3,
              activeMessage: message,
              errorAgent: null,
              errorMessage: null,
            }));
          } else if (eventName === 'agent_stream') {
            const delta = typeof parsed.delta === 'string' ? parsed.delta : '';
            if (delta) {
              setMaterialMarkdown((prev) => prev + delta);
            }
          } else if (eventName === 'agent_complete') {
            const agentNum = Number(parsed.agent);
            if (agentNum === 1) {
              setSyllabus(parsed.data as SyllabusData);
              setProgress((prev) => ({ ...prev, agent1: 'completed' }));
            } else if (agentNum === 2) {
              if (typeof parsed.data === 'string') {
                setMaterialMarkdown(parsed.data);
              }
              setProgress((prev) => ({ ...prev, agent2: 'completed' }));
            } else if (agentNum === 3) {
              setAssessment(parsed.data as AssessmentData);
              setProgress((prev) => ({
                ...prev,
                agent3: 'completed',
                agent4: 'ready',
              }));
            }
          } else if (eventName === 'pipeline_complete') {
            const curriculum = parsed.curriculum as GeneratedCurriculum;
            setActiveId(curriculum.id);
            setSavedHistory((prev) => [
              curriculum,
              ...prev.filter((item) => item.id !== curriculum.id),
            ]);
            setProgress({
              agent1: 'completed',
              agent2: 'completed',
              agent3: 'completed',
              agent4: 'ready',
              activeMessage: '',
              errorAgent: null,
              errorMessage: null,
            });
          } else if (eventName === 'agent_error') {
            const errAgent = Number(parsed.agent) || 1;
            const errMsg =
              typeof parsed.message === 'string'
                ? parsed.message
                : 'Terjadi kesalahan saat memproses agen.';
            setProgress((prev) => ({
              ...prev,
              agent1: errAgent === 1 ? 'error' : prev.agent1,
              agent2: errAgent === 2 ? 'error' : prev.agent2,
              agent3: errAgent === 3 ? 'error' : prev.agent3,
              activeMessage: '',
              errorAgent: errAgent,
              errorMessage: errMsg,
            }));
          }
        }
      }
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Koneksi ke server terputus. Silakan coba jalankan ulang.';
      setProgress((prev) => ({
        ...prev,
        activeMessage: '',
        errorMessage: msg,
      }));
    } finally {
      setIsGenerating(false);
    }
  };

  const handleChangeAnswer = (questionId: number, value: string) => {
    setUserAnswers((prev) => {
      const next = { ...prev, [questionId]: value };
      updateCurrentRecordInHistory(activeId, (rec) => ({ ...rec, userAnswers: next }));
      return next;
    });
  };

  const handleEvaluate = async () => {
    if (!syllabus || !assessment) return;
    setEvaluationError(null);
    setIsEvaluating(true);
    setProgress((prev) => ({
      ...prev,
      agent4: 'running',
      activeMessage:
        'Agen 4 (Adaptive Feedback Coach) sedang menganalisis jawaban dan menyusun analogi personal...',
    }));

    try {
      const response = await fetch('/api/coach/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: activeInput,
          syllabus,
          assessment,
          userAnswers,
        }),
      });
      const data = (await response.json()) as {
        evaluation?: CoachEvaluation;
        error?: string;
      };

      if (!response.ok || !data.evaluation) {
        throw new Error(data.error || 'Gagal mengevaluasi jawaban. Silakan coba lagi.');
      }

      setEvaluation(data.evaluation);
      updateCurrentRecordInHistory(activeId, (rec) => ({
        ...rec,
        userAnswers,
        evaluation: data.evaluation ?? null,
      }));
      setProgress((prev) => ({
        ...prev,
        agent4: 'completed',
        activeMessage: '',
      }));
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menilai jawaban.';
      setEvaluationError(msg);
      setProgress((prev) => ({
        ...prev,
        agent4: 'error',
        activeMessage: '',
      }));
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleRequestAnalogy = async (questionId: number, followUpNote?: string) => {
    if (!assessment) return;
    const question = assessment.questions.find((q) => q.id === questionId);
    if (!question) return;

    setAnalogyLoadingId(questionId);
    setEvaluationError(null);

    const baseAnalogy = evaluation?.evaluations.find(
      (ev) => ev.questionId === questionId
    )?.simplerAnalogy;
    const previousAnalogies = [
      ...(baseAnalogy ? [baseAnalogy] : []),
      ...(extraAnalogies[questionId] ?? []).map((a) => `${a.analogyTitle}: ${a.everydayAnalogy}`),
    ];

    try {
      const response = await fetch('/api/coach/analogy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: activeInput,
          question,
          userAnswer: userAnswers[questionId] ?? '',
          previousAnalogies,
          followUpNote,
        }),
      });
      const data = (await response.json()) as {
        analogy?: AnalogyFollowUp;
        error?: string;
      };
      if (!response.ok || !data.analogy) {
        throw new Error(data.error || 'Gagal membuat analogi baru.');
      }

      const analogyItem = data.analogy;
      setExtraAnalogies((prev) => {
        const nextList = [...(prev[questionId] ?? []), analogyItem];
        const nextMap = { ...prev, [questionId]: nextList };
        updateCurrentRecordInHistory(activeId, (rec) => ({
          ...rec,
          extraAnalogies: nextMap,
        }));
        return nextMap;
      });
    } catch (err) {
      setEvaluationError(
        err instanceof Error ? err.message : 'Gagal membuat penjelasan analogi alternatif.'
      );
    } finally {
      setAnalogyLoadingId(null);
    }
  };

  const handleJumpToChapter = useCallback((chapterNumber: number) => {
    setTargetChapter(chapterNumber);
    setActiveTab('material');
  }, []);

  const handleClearTargetChapter = useCallback(() => {
    setTargetChapter(null);
  }, []);

  const hasCurriculum = Boolean(syllabus || materialMarkdown || assessment || isGenerating);

  const tabItems: { id: ActiveTab; label: string; count?: string }[] = [
    {
      id: 'syllabus',
      label: 'Silabus (Agen 1)',
      count: syllabus ? `${syllabus.chapters.length} bab` : undefined,
    },
    {
      id: 'material',
      label: 'Materi Modul (Agen 2)',
      count: materialMarkdown
        ? `${Math.max(1, Math.round(materialMarkdown.split(/\s+/).length))} kata`
        : undefined,
    },
    {
      id: 'quiz',
      label: 'Latihan & Kuis (Agen 3 & 4)',
      count: assessment ? `${assessment.questions.length} soal` : undefined,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        hasCurriculum={hasCurriculum}
        activeTab={activeTab}
        onNavigateBuilder={() => setViewMode('builder')}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setViewMode('workspace');
        }}
        onNewCurriculum={handleNewCurriculum}
      />

      <main className="flex-1">
        {viewMode === 'builder' ? (
          <BuilderHero
            formInput={formInput}
            isGenerating={isGenerating}
            errorMessage={builderError}
            savedHistory={savedHistory}
            onChangeInput={setFormInput}
            onSubmit={handleGenerateCurriculum}
            onOpenSaved={handleOpenSaved}
          />
        ) : (
          <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-8 space-y-6">
            <PipelineStrip
              progress={progress}
              activeTab={activeTab}
              hasSyllabus={Boolean(syllabus || progress.agent1 === 'running')}
              hasMaterial={Boolean(materialMarkdown || progress.agent2 === 'running')}
              hasAssessment={Boolean(assessment || progress.agent3 === 'running')}
              onSelectTab={setActiveTab}
            />

            <div className="flex flex-col lg:flex-row gap-8 items-start">
              <CurriculumSidebar
                formInput={formInput}
                isGenerating={isGenerating}
                savedHistory={savedHistory}
                activeId={activeId}
                onChangeInput={setFormInput}
                onRegenerate={handleGenerateCurriculum}
                onSelectSaved={handleOpenSaved}
                onDeleteSaved={handleDeleteSaved}
              />

              <section className="flex-1 min-w-0 w-full space-y-5">
                <div
                  role="tablist"
                  aria-label="Tab antarmuka belajar"
                  className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-xl overflow-x-auto"
                >
                  {tabItems.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer flex items-center gap-2 ${
                          active
                            ? 'bg-white text-[#0F4C81] shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span>{tab.label}</span>
                        {tab.count && (
                          <span className="text-xs font-normal text-slate-400 tabular-nums hidden sm:inline">
                            · {tab.count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {activeTab === 'syllabus' && (
                  <SyllabusTab
                    syllabus={syllabus}
                    input={activeInput}
                    isLoading={progress.agent1 === 'running'}
                    onJumpToChapter={handleJumpToChapter}
                  />
                )}

                {activeTab === 'material' && (
                  <MaterialTab
                    markdown={materialMarkdown}
                    syllabus={syllabus}
                    isStreaming={progress.agent2 === 'running'}
                    targetChapter={targetChapter}
                    onClearTargetChapter={handleClearTargetChapter}
                  />
                )}

                {activeTab === 'quiz' && (
                  <QuizCoachTab
                    assessment={assessment}
                    userAnswers={userAnswers}
                    evaluation={evaluation}
                    extraAnalogies={extraAnalogies}
                    isGeneratingAssessment={progress.agent3 === 'running'}
                    isEvaluating={isEvaluating}
                    evaluationError={evaluationError}
                    analogyLoadingId={analogyLoadingId}
                    onChangeAnswer={handleChangeAnswer}
                    onEvaluate={handleEvaluate}
                    onRequestAnalogy={handleRequestAnalogy}
                    onJumpToChapter={handleJumpToChapter}
                  />
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 mt-16">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>EduForge Multi-Agent Curriculum &amp; Tutor Studio</p>
          <p>Riwayat kurikulum tersimpan lokal di peramban Anda.</p>
        </div>
      </footer>
    </div>
  );
}
