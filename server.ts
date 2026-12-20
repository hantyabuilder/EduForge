import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  runAdaptiveFeedbackCoach,
  runAlternativeAnalogy,
  runAssessmentCreator,
  runCurriculumArchitect,
  streamPracticalMaterial,
} from './server/agents.js';
import { formatGeminiError } from './server/gemini.js';
import type {
  AssessmentData,
  AssessmentQuestion,
  CurriculumInput,
  GeneratedCurriculum,
  LearnerLevel,
  SyllabusData,
} from './src/types/curriculum.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '2mb' }));

const VALID_LEVELS: LearnerLevel[] = ['Pemula', 'Menengah', 'Praktisi'];

function validateCurriculumInput(body: unknown): CurriculumInput | null {
  if (!body || typeof body !== 'object') return null;
  const raw = body as Record<string, unknown>;
  const topic = typeof raw.topic === 'string' ? raw.topic.trim() : '';
  const industryContext =
    typeof raw.industryContext === 'string' ? raw.industryContext.trim() : '';
  const backgroundNote =
    typeof raw.backgroundNote === 'string' ? raw.backgroundNote.trim() : '';
  const levelRaw = typeof raw.level === 'string' ? raw.level.trim() : 'Pemula';
  const level: LearnerLevel = VALID_LEVELS.includes(levelRaw as LearnerLevel)
    ? (levelRaw as LearnerLevel)
    : 'Pemula';

  if (topic.length < 3 || topic.length > 200) return null;
  if (industryContext.length < 2 || industryContext.length > 200) return null;

  return {
    topic,
    level,
    backgroundNote: backgroundNote.slice(0, 600),
    industryContext,
  };
}

function sendSse(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

app.post('/api/pipeline/generate', async (req: Request, res: Response) => {
  const input = validateCurriculumInput(req.body);
  if (!input) {
    res.status(400).json({
      error:
        'Mohon lengkapi Topik Pelatihan (minimal 3 karakter) dan Fokus Industri/Konteks (minimal 2 karakter).',
    });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let clientClosed = false;
  req.on('close', () => {
    clientClosed = true;
  });

  let currentAgent = 1;
  try {
    // Agen 1: Curriculum Architect
    currentAgent = 1;
    sendSse(res, 'agent_start', {
      agent: 1,
      message: 'Agen 1 (Curriculum Architect) sedang merancang peta silabus bertahap...',
    });
    const syllabus = await runCurriculumArchitect(input);
    if (clientClosed) return;
    sendSse(res, 'agent_complete', { agent: 1, data: syllabus });

    // Agen 2: Practical Material & Case Writer (streaming Markdown)
    currentAgent = 2;
    sendSse(res, 'agent_start', {
      agent: 2,
      message: 'Agen 2 (Practical Material & Case Writer) sedang menulis modul dan studi kasus...',
    });
    const materialMarkdown = await streamPracticalMaterial(input, syllabus, (delta) => {
      if (!clientClosed) {
        sendSse(res, 'agent_stream', { agent: 2, delta });
      }
    });
    if (clientClosed) return;
    sendSse(res, 'agent_complete', { agent: 2, data: materialMarkdown });

    // Agen 3: Assessment & Scenario Creator
    currentAgent = 3;
    sendSse(res, 'agent_start', {
      agent: 3,
      message: 'Agen 3 (Assessment & Scenario Creator) sedang menyusun 5 soal skenario nyata...',
    });
    const assessment = await runAssessmentCreator(input, syllabus, materialMarkdown);
    if (clientClosed) return;
    sendSse(res, 'agent_complete', { agent: 3, data: assessment });

    const curriculum: GeneratedCurriculum = {
      id: `cur_${Date.now()}`,
      createdAt: new Date().toISOString(),
      input,
      syllabus,
      materialMarkdown,
      assessment,
      userAnswers: {},
      evaluation: null,
      extraAnalogies: {},
    };

    sendSse(res, 'pipeline_complete', { curriculum });
    res.end();
  } catch (error) {
    const formatted = formatGeminiError(error);
    console.error(`[EduForge Pipeline Error - Agent ${currentAgent}]`, error);
    if (!clientClosed) {
      sendSse(res, 'agent_error', {
        agent: currentAgent,
        status: formatted.status,
        message: formatted.message,
      });
      res.end();
    }
  }
});

app.post('/api/coach/evaluate', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      input?: CurriculumInput;
      syllabus?: SyllabusData;
      assessment?: AssessmentData;
      userAnswers?: Record<number, string>;
    };

    const input = validateCurriculumInput(body?.input);
    if (!input || !body?.syllabus || !body?.assessment || !Array.isArray(body.assessment.questions)) {
      res.status(400).json({ error: 'Data kurikulum atau soal evaluasi tidak lengkap.' });
      return;
    }

    const sanitizedAnswers: Record<number, string> = {};
    if (body.userAnswers && typeof body.userAnswers === 'object') {
      for (const q of body.assessment.questions) {
        const val = body.userAnswers[q.id];
        sanitizedAnswers[q.id] = typeof val === 'string' ? val.trim().slice(0, 4000) : '';
      }
    }

    const evaluation = await runAdaptiveFeedbackCoach({
      input,
      syllabus: body.syllabus,
      assessment: body.assessment,
      userAnswers: sanitizedAnswers,
    });

    res.json({ evaluation });
  } catch (error) {
    const formatted = formatGeminiError(error);
    console.error('[EduForge Coach Evaluate Error]', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

app.post('/api/coach/analogy', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      input?: CurriculumInput;
      question?: AssessmentQuestion;
      userAnswer?: string;
      previousAnalogies?: string[];
      followUpNote?: string;
    };

    const input = validateCurriculumInput(body?.input);
    if (!input || !body?.question || typeof body.question.question !== 'string') {
      res.status(400).json({ error: 'Data soal untuk penjelasan ulang tidak valid.' });
      return;
    }

    const result = await runAlternativeAnalogy({
      input,
      question: body.question,
      userAnswer: typeof body.userAnswer === 'string' ? body.userAnswer.trim().slice(0, 4000) : '',
      previousAnalogies: Array.isArray(body.previousAnalogies)
        ? body.previousAnalogies.filter((item): item is string => typeof item === 'string').slice(0, 5)
        : [],
      followUpNote:
        typeof body.followUpNote === 'string' ? body.followUpNote.trim().slice(0, 600) : undefined,
    });

    res.json({ analogy: result });
  } catch (error) {
    const formatted = formatGeminiError(error);
    console.error('[EduForge Coach Analogy Error]', error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distPath, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build belum tersedia.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduForge server berjalan pada http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Gagal menjalankan server EduForge:', err);
  process.exit(1);
});
