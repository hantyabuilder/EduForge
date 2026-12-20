export type LearnerLevel = 'Pemula' | 'Menengah' | 'Praktisi';

export interface CurriculumInput {
  topic: string;
  level: LearnerLevel;
  backgroundNote: string;
  industryContext: string;
}

export interface SyllabusChapter {
  chapterNumber: number;
  phase: 'Konsep Dasar' | 'Praktik Menengah' | 'Studi Kasus Lanjutan';
  title: string;
  durationMinutes: number;
  summary: string;
  competencies: string[];
  keyConcepts: string[];
  practicalOutput: string;
}

export interface SyllabusData {
  courseTitle: string;
  tagline: string;
  overview: string;
  targetAudience: string;
  prerequisite: string;
  totalDurationHours: number;
  overallOutcomes: string[];
  chapters: SyllabusChapter[];
}

export interface RubricCriterion {
  criterion: string;
  weightPercent: number;
  expectation: string;
}

export interface AssessmentQuestion {
  id: number;
  relatedChapter: number;
  difficulty: 'Dasar' | 'Menengah' | 'Lanjutan';
  title: string;
  scenario: string;
  question: string;
  evaluationHints: string[];
  answerKey: string;
  rubric: RubricCriterion[];
}

export interface AssessmentData {
  instructions: string;
  passingScore: number;
  questions: AssessmentQuestion[];
}

export type EvaluationStatus = 'tepat' | 'sebagian' | 'perlu_perbaikan';

export interface QuestionEvaluation {
  questionId: number;
  score: number;
  status: EvaluationStatus;
  strengths: string[];
  logicGap: string;
  supportiveFeedback: string;
  simplerAnalogy: string;
  recommendedChapter: number;
  nextAction: string;
}

export interface CoachEvaluation {
  overallScore: number;
  masteryLevel: 'Sangat Menguasai' | 'Berkembang Baik' | 'Perlu Penguatan Konsep';
  executiveSummary: string;
  evaluations: QuestionEvaluation[];
  recommendedModules: {
    chapterNumber: number;
    chapterTitle: string;
    reason: string;
  }[];
  studyPlan: string[];
}

export interface AnalogyFollowUp {
  analogyTitle: string;
  everydayAnalogy: string;
  stepByStepBridge: string;
  reflectionQuestion: string;
}

export interface GeneratedCurriculum {
  id: string;
  createdAt: string;
  input: CurriculumInput;
  syllabus: SyllabusData;
  materialMarkdown: string;
  assessment: AssessmentData;
  userAnswers: Record<number, string>;
  evaluation: CoachEvaluation | null;
  extraAnalogies: Record<number, AnalogyFollowUp[]>;
}

export type AgentStageState = 'idle' | 'running' | 'completed' | 'error' | 'ready';

export interface PipelineProgress {
  agent1: AgentStageState;
  agent2: AgentStageState;
  agent3: AgentStageState;
  agent4: AgentStageState;
  activeMessage: string;
  errorAgent: number | null;
  errorMessage: string | null;
}
