import {
  AnalogyFollowUp,
  AssessmentData,
  AssessmentQuestion,
  CoachEvaluation,
  CurriculumInput,
  SyllabusData,
} from '../src/types/curriculum.js';
import {
  DEFAULT_MODEL,
  getGeminiClient,
  parseJsonSafely,
  withRetry,
} from './gemini.js';

export async function runCurriculumArchitect(input: CurriculumInput): Promise<SyllabusData> {
  const ai = getGeminiClient();

  const backgroundText = input.backgroundNote.trim()
    ? input.backgroundNote.trim()
    : `Peserta berada pada tingkat ${input.level} dan ingin menguasai penerapan nyata.`;

  const prompt = [
    `Rancang silabus pelatihan terstruktur dalam Bahasa Indonesia berdasarkan profil berikut:`,
    `- Topik Pelatihan/Kursus: ${input.topic}`,
    `- Level Peserta: ${input.level}`,
    `- Latar Belakang & Tujuan Peserta: ${backgroundText}`,
    `- Fokus Industri/Konteks Lokal: ${input.industryContext}`,
    ``,
    `Ketentuan struktur:`,
    `1. Susun tepat 6 bab yang terbagi merata ke dalam 3 tahap: 2 bab "Konsep Dasar", 2 bab "Praktik Menengah", dan 2 bab "Studi Kasus Lanjutan".`,
    `2. Pastikan progres dari bab 1 sampai 6 logis, bertahap, dan relevan dengan konteks ${input.industryContext}.`,
    `3. Tulis bahasa Indonesia yang tajam, profesional, mudah dicerna, tanpa jargon berbelit.`,
    `4. Sertakan tujuan kompetensi terukur (kata kerja operasional), konsep kunci, estimasi durasi menit realistis, dan hasil praktik nyata di setiap bab.`,
  ].join('\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction:
        'Anda adalah Agen 1: Curriculum Architect (Arsitek Kurikulum) senior. Anda merancang silabus pelatihan berbasis kompetensi yang bertahap, aplikatif, dan disesuaikan dengan profil peserta serta konteks industri nyata. Selalu jawab dalam Bahasa Indonesia yang rapi dan terstruktur.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            courseTitle: { type: 'string' },
            tagline: { type: 'string' },
            overview: { type: 'string' },
            targetAudience: { type: 'string' },
            prerequisite: { type: 'string' },
            totalDurationHours: { type: 'number' },
            overallOutcomes: {
              type: 'array',
              items: { type: 'string' },
            },
            chapters: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  chapterNumber: { type: 'integer' },
                  phase: {
                    type: 'string',
                    enum: ['Konsep Dasar', 'Praktik Menengah', 'Studi Kasus Lanjutan'],
                  },
                  title: { type: 'string' },
                  durationMinutes: { type: 'integer' },
                  summary: { type: 'string' },
                  competencies: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  keyConcepts: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  practicalOutput: { type: 'string' },
                },
                required: [
                  'chapterNumber',
                  'phase',
                  'title',
                  'durationMinutes',
                  'summary',
                  'competencies',
                  'keyConcepts',
                  'practicalOutput',
                ],
              },
            },
          },
          required: [
            'courseTitle',
            'tagline',
            'overview',
            'targetAudience',
            'prerequisite',
            'totalDurationHours',
            'overallOutcomes',
            'chapters',
          ],
        },
      },
    })
  );

  return parseJsonSafely<SyllabusData>(interaction.output_text, 'Agen 1 (Curriculum Architect)');
}

export async function streamPracticalMaterial(
  input: CurriculumInput,
  syllabus: SyllabusData,
  onDelta: (textChunk: string) => void
): Promise<string> {
  const ai = getGeminiClient();

  const chapterOutline = syllabus.chapters
    .map(
      (ch) =>
        `Bab ${ch.chapterNumber} (${ch.phase}): ${ch.title}\n` +
        `  - Ringkasan: ${ch.summary}\n` +
        `  - Kompetensi: ${ch.competencies.join('; ')}\n` +
        `  - Konsep Kunci: ${ch.keyConcepts.join(', ')}\n` +
        `  - Output Praktik: ${ch.practicalOutput}`
    )
    .join('\n\n');

  const prompt = [
    `Tulis modul bacaan pelatihan lengkap dalam format Markdown (Bahasa Indonesia) berdasarkan silabus resmi dari Agen 1 berikut.`,
    ``,
    `Judul Kursus: ${syllabus.courseTitle}`,
    `Level Peserta: ${input.level}`,
    `Konteks Industri: ${input.industryContext}`,
    `Latar Belakang Peserta: ${input.backgroundNote || 'Umum sesuai level'}`,
    ``,
    `Peta Bab Wajib:`,
    chapterOutline,
    ``,
    `Panduan Penulisan Modul (sangat penting):`,
    `- Mulai langsung dengan judul utama (# ${syllabus.courseTitle}) diikuti paragraf pengantar singkat dan daftar isi ringkas.`,
    `- Untuk setiap bab, gunakan heading tingkat 2 persis dengan pola: "## Bab X: Judul Bab" agar mudah dinavigasi oleh sistem.`,
    `- Di dalam setiap bab, sertakan: (1) Penjelasan Inti yang padat & bebas jargon berbelit, (2) Tabel ringkasan atau kerangka kerja praktis (minimal di beberapa bab), (3) **Studi Kasus Nyata (${input.industryContext})** yang konkret dengan angka/situasi realistis, dan (4) Daftar cek penerapan langsung (actionable checklist).`,
    `- Gunakan contoh lokal/relevan dengan industri ${input.industryContext} di Indonesia agar peserta langsung bisa mempraktikkannya.`,
    `- Akhiri dengan bagian "## Rangkuman & Langkah Eksekusi" berisi 3–5 langkah konkret untuk 7 hari pertama.`,
    `- Jaga panjang tulisan agar padat, tajam, dan enak dibaca (sekitar 1.400–2.200 kata). Jangan gunakan kalimat basa-basi pembuka atau penutup di luar materi.`,
  ].join('\n');

  const stream = await withRetry(() =>
    ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction:
        'Anda adalah Agen 2: Practical Material & Case Writer (Penulis Materi & Studi Kasus). Anda ahli menerjemahkan silabus teknis menjadi modul bacaan yang jernih, praktis, bebas jargon berbelit, dan kaya studi kasus dunia nyata. Output Anda murni Markdown rapi dalam Bahasa Indonesia.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      stream: true,
      store: false,
    })
  );

  let fullMarkdown = '';
  for await (const event of stream) {
    if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
      fullMarkdown += event.delta.text;
      onDelta(event.delta.text);
    }
  }

  if (!fullMarkdown.trim()) {
    throw new Error('Agen 2 (Practical Material & Case Writer) tidak menghasilkan konten materi.');
  }

  return fullMarkdown;
}

export async function runAssessmentCreator(
  input: CurriculumInput,
  syllabus: SyllabusData,
  materialMarkdown: string
): Promise<AssessmentData> {
  const ai = getGeminiClient();

  const condensedMaterial =
    materialMarkdown.length > 7500 ? `${materialMarkdown.slice(0, 7500)}\n...[dipersingkat]` : materialMarkdown;

  const prompt = [
    `Berdasarkan silabus dan materi modul berikut, susun paket evaluasi berisi tepat 5 soal berbasis skenario/studi kasus nyata (bukan hafalan definisi).`,
    ``,
    `Judul Kursus: ${syllabus.courseTitle}`,
    `Level Peserta: ${input.level}`,
    `Fokus Industri: ${input.industryContext}`,
    ``,
    `Daftar Bab:`,
    syllabus.chapters.map((c) => `- Bab ${c.chapterNumber} (${c.phase}): ${c.title}`).join('\n'),
    ``,
    `Ringkasan Materi Modul:`,
    condensedMaterial,
    ``,
    `Aturan Pembuatan Soal:`,
    `1. Buat tepat 5 soal dengan ID berurutan 1 sampai 5.`,
    `2. Setiap soal wajib memaparkan skenario/masalah nyata yang dihadapi praktisi di industri ${input.industryContext} (lengkap dengan data singkat, dilema, atau kendala operasional).`,
    `3. Sebarkan tingkat kesulitan: soal 1-2 "Dasar", soal 3-4 "Menengah", soal 5 "Lanjutan".`,
    `4. Kaitkan setiap soal dengan relatedChapter (nomor bab 1-6) yang sesuai.`,
    `5. Sertakan evaluationHints (2-3 poin aspek yang perlu dipikirkan peserta tanpa membocorkan kunci jawaban), answerKey (pembahasan komprehensif & solusi terbaik), dan rubric (2-3 kriteria penilaian dengan total weightPercent = 100 per soal).`,
    `6. Gunakan Bahasa Indonesia yang jelas, objektif, dan menantang daya analisis.`,
  ].join('\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction:
        'Anda adalah Agen 3: Assessment & Scenario Creator (Pembuat Soal Evaluasi & Simulasi). Anda merancang evaluasi otentik berbasis kasus nyata yang menguji penalaran, pengambilan keputusan, dan penerapan materi—bukan sekadar hafalan teori. Selalu output JSON valid sesuai skema.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            instructions: { type: 'string' },
            passingScore: { type: 'integer' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'integer' },
                  relatedChapter: { type: 'integer' },
                  difficulty: {
                    type: 'string',
                    enum: ['Dasar', 'Menengah', 'Lanjutan'],
                  },
                  title: { type: 'string' },
                  scenario: { type: 'string' },
                  question: { type: 'string' },
                  evaluationHints: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  answerKey: { type: 'string' },
                  rubric: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        criterion: { type: 'string' },
                        weightPercent: { type: 'integer' },
                        expectation: { type: 'string' },
                      },
                      required: ['criterion', 'weightPercent', 'expectation'],
                    },
                  },
                },
                required: [
                  'id',
                  'relatedChapter',
                  'difficulty',
                  'title',
                  'scenario',
                  'question',
                  'evaluationHints',
                  'answerKey',
                  'rubric',
                ],
              },
            },
          },
          required: ['instructions', 'passingScore', 'questions'],
        },
      },
    })
  );

  return parseJsonSafely<AssessmentData>(
    interaction.output_text,
    'Agen 3 (Assessment & Scenario Creator)'
  );
}

export async function runAdaptiveFeedbackCoach(params: {
  input: CurriculumInput;
  syllabus: SyllabusData;
  assessment: AssessmentData;
  userAnswers: Record<number, string>;
}): Promise<CoachEvaluation> {
  const ai = getGeminiClient();
  const { input, syllabus, assessment, userAnswers } = params;

  const qaBlock = assessment.questions
    .map((q) => {
      const answer = (userAnswers[q.id] ?? '').trim();
      const rubricLines = q.rubric
        .map((r) => `  - ${r.criterion} (${r.weightPercent}%): ${r.expectation}`)
        .join('\n');
      return [
        `### Soal ${q.id} (Bab ${q.relatedChapter} · ${q.difficulty}): ${q.title}`,
        `Skenario: ${q.scenario}`,
        `Pertanyaan: ${q.question}`,
        `Kunci Jawaban Acuan: ${q.answerKey}`,
        `Rubrik:\n${rubricLines}`,
        `Jawaban Peserta: ${answer || '(Tidak dijawab / kosong)'}`,
      ].join('\n');
    })
    .join('\n\n');

  const prompt = [
    `Analisis dan nilai jawaban peserta berikut secara adil, mendalam, namun hangat dan suportif dalam Bahasa Indonesia.`,
    ``,
    `Topik Pelatihan: ${input.topic}`,
    `Level Peserta: ${input.level}`,
    `Konteks Industri: ${input.industryContext}`,
    `Batas Lulus: ${assessment.passingScore}/100`,
    ``,
    `Daftar Bab Silabus:`,
    syllabus.chapters.map((c) => `Bab ${c.chapterNumber}: ${c.title}`).join('\n'),
    ``,
    `Data Evaluasi & Jawaban Peserta:`,
    qaBlock,
    ``,
    `Panduan Penilaian Agen 4:`,
    `1. Evaluasi semua 5 soal (questionId 1 sampai 5).`,
    `2. Berikan skor 0–100 untuk setiap soal berdasarkan rubrik. Jika jawaban kosong, beri skor 0 dengan status "perlu_perbaikan" dan dorong peserta secara suportif.`,
    `3. Tentukan status setiap soal: "tepat" (skor >= 80), "sebagian" (skor 50–79), atau "perlu_perbaikan" (skor < 50).`,
    `4. Pada logicGap, jelaskan secara spesifik dan ramah di mana letak kekeliruan logika, asumsi yang kurang tepat, atau bagian kunci yang terlewat.`,
    `5. Pada simplerAnalogy, berikan penjelasan ulang menggunakan analogi kehidupan sehari-hari yang sederhana dan membumi (cocok untuk audiens Indonesia) agar konsepnya langsung "klik".`,
    `6. Hitung overallScore sebagai rata-rata tertimbang/rata-rata skor dari kelima soal (bilangan bulat 0-100).`,
    `7. Susun recommendedModules (1–4 bab paling penting untuk dipelajari ulang berdasarkan kelemahan peserta) dan studyPlan (3 langkah konkret berikutnya).`,
  ].join('\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction:
        'Anda adalah Agen 4: Adaptive Feedback Coach (Pelatih Umpan Balik Adaptif). Anda adalah mentor edukasi empatik yang mampu mendiagnosis celah penalaran peserta dengan tajam, menjelaskannya tanpa menghakimi, dan menyederhanakan konsep sulit lewat analogi sehari-hari yang jernih.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            overallScore: { type: 'integer' },
            masteryLevel: {
              type: 'string',
              enum: ['Sangat Menguasai', 'Berkembang Baik', 'Perlu Penguatan Konsep'],
            },
            executiveSummary: { type: 'string' },
            evaluations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  questionId: { type: 'integer' },
                  score: { type: 'integer' },
                  status: {
                    type: 'string',
                    enum: ['tepat', 'sebagian', 'perlu_perbaikan'],
                  },
                  strengths: {
                    type: 'array',
                    items: { type: 'string' },
                  },
                  logicGap: { type: 'string' },
                  supportiveFeedback: { type: 'string' },
                  simplerAnalogy: { type: 'string' },
                  recommendedChapter: { type: 'integer' },
                  nextAction: { type: 'string' },
                },
                required: [
                  'questionId',
                  'score',
                  'status',
                  'strengths',
                  'logicGap',
                  'supportiveFeedback',
                  'simplerAnalogy',
                  'recommendedChapter',
                  'nextAction',
                ],
              },
            },
            recommendedModules: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  chapterNumber: { type: 'integer' },
                  chapterTitle: { type: 'string' },
                  reason: { type: 'string' },
                },
                required: ['chapterNumber', 'chapterTitle', 'reason'],
              },
            },
            studyPlan: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: [
            'overallScore',
            'masteryLevel',
            'executiveSummary',
            'evaluations',
            'recommendedModules',
            'studyPlan',
          ],
        },
      },
    })
  );

  return parseJsonSafely<CoachEvaluation>(
    interaction.output_text,
    'Agen 4 (Adaptive Feedback Coach)'
  );
}

export async function runAlternativeAnalogy(params: {
  input: CurriculumInput;
  question: AssessmentQuestion;
  userAnswer: string;
  previousAnalogies: string[];
  followUpNote?: string;
}): Promise<AnalogyFollowUp> {
  const ai = getGeminiClient();
  const { input, question, userAnswer, previousAnalogies, followUpNote } = params;

  const prompt = [
    `Peserta masih ingin penjelasan yang LEBIH sederhana untuk soal berikut:`,
    `- Topik: ${input.topic} (Konteks: ${input.industryContext}, Level: ${input.level})`,
    `- Skenario Soal: ${question.scenario}`,
    `- Pertanyaan: ${question.question}`,
    `- Kunci Jawaban: ${question.answerKey}`,
    `- Jawaban Peserta: ${userAnswer || '(Kosong)'}`,
    followUpNote?.trim() ? `- Pertanyaan/Kebingungan Spesifik Peserta: ${followUpNote.trim()}` : '',
    previousAnalogies.length > 0
      ? `- Analogi yang SUDAH pernah dipakai (JANGAN diulang, buat metafora baru yang berbeda): ${previousAnalogies.join(' | ')}`
      : '',
    ``,
    `Buat analogi baru dari aktivitas sehari-hari di Indonesia (misal memasak, lalu lintas, berkebun, olahraga, atau toko kelontong) yang benar-benar mudah divisualisasikan, lalu sambungkan kembali langkah demi langkah ke solusi soal, dan tutup dengan 1 pertanyaan refleksi ringan untuk menguji apakah peserta sudah paham.`,
  ]
    .filter(Boolean)
    .join('\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: DEFAULT_MODEL,
      system_instruction:
        'Anda adalah Agen 4: Adaptive Feedback Coach dalam mode penjelasan ulang adaptif. Gunakan bahasa sederhana, hangat, dan metafora konkret yang belum pernah digunakan sebelumnya.',
      input: prompt,
      generation_config: { thinking_level: 'low' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            analogyTitle: { type: 'string' },
            everydayAnalogy: { type: 'string' },
            stepByStepBridge: { type: 'string' },
            reflectionQuestion: { type: 'string' },
          },
          required: [
            'analogyTitle',
            'everydayAnalogy',
            'stepByStepBridge',
            'reflectionQuestion',
          ],
        },
      },
    })
  );

  return parseJsonSafely<AnalogyFollowUp>(
    interaction.output_text,
    'Agen 4 (Analogi Alternatif)'
  );
}
