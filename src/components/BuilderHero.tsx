import { useState, type FC, type FormEvent } from 'react';
import { ArrowRight, BookOpen, History, Loader2 } from 'lucide-react';
import type { CurriculumInput, GeneratedCurriculum, LearnerLevel } from '../types/curriculum';

const HERO_IMAGE_URL = '/src/assets/images/hero_eduforge_studio_1797729005197.jpg';

const LEVELS: LearnerLevel[] = ['Pemula', 'Menengah', 'Praktisi'];

const PRESETS: { label: string; input: CurriculumInput }[] = [
  {
    label: 'Analisis Data Penjualan UMKM',
    input: {
      topic: 'Analisis Data Penjualan & Arus Kas untuk Pengambilan Keputusan',
      level: 'Pemula',
      backgroundNote: 'Pemilik usaha dan staf operasional tanpa latar belakang statistika.',
      industryContext: 'UMKM Ritel & Kuliner Indonesia',
    },
  },
  {
    label: 'Manajemen Risiko Proyek Software',
    input: {
      topic: 'Manajemen Risiko & Prioritas Backlog pada Proyek Perangkat Lunak',
      level: 'Menengah',
      backgroundNote: 'Project coordinator dan junior product manager di tim lintas fungsi.',
      industryContext: 'Startup Fintech & SaaS Asia Tenggara',
    },
  },
  {
    label: 'Audit Efisiensi Energi Pabrik',
    input: {
      topic: 'Audit Efisiensi Energi & Dekarbonisasi Operasional Lantai Produksi',
      level: 'Praktisi',
      backgroundNote: 'Supervisor teknik dan manajer fasilitas yang menangani laporan keberlanjutan.',
      industryContext: 'Manufaktur FMCG & Industri Kemasan',
    },
  },
];

const AGENTS_OVERVIEW = [
  {
    index: '01',
    name: 'Curriculum Architect',
    role: 'Arsitek Kurikulum',
    description:
      'Merancang peta silabus bertahap dari konsep dasar, praktik menengah, hingga studi kasus lanjutan lengkap dengan kompetensi tiap bab.',
  },
  {
    index: '02',
    name: 'Practical Material & Case Writer',
    role: 'Penulis Materi & Studi Kasus',
    description:
      'Menyusun modul bacaan padat dan bebas jargon berbelit dengan format Markdown, tabel kerja, dan studi kasus sesuai industri Anda.',
  },
  {
    index: '03',
    name: 'Assessment & Scenario Creator',
    role: 'Pembuat Soal Evaluasi & Simulasi',
    description:
      'Menghasilkan 5 soal berbasis skenario nyata lengkap dengan petunjuk analisis, kunci pembahasan, dan rubrik penilaian terukur.',
  },
  {
    index: '04',
    name: 'Adaptive Feedback Coach',
    role: 'Pelatih Umpan Balik Adaptif',
    description:
      'Mendiagnosis letak kekeliruan logika secara suportif, menjelaskan ulang dengan analogi sederhana, dan merekomendasikan bab pendalaman.',
  },
];

interface BuilderHeroProps {
  formInput: CurriculumInput;
  isGenerating: boolean;
  errorMessage: string | null;
  savedHistory: GeneratedCurriculum[];
  onChangeInput: (next: CurriculumInput) => void;
  onSubmit: () => void;
  onOpenSaved: (item: GeneratedCurriculum) => void;
}

export const BuilderHero: FC<BuilderHeroProps> = ({
  formInput,
  isGenerating,
  errorMessage,
  savedHistory,
  onChangeInput,
  onSubmit,
  onOpenSaved,
}) => {
  const [imageError, setImageError] = useState(false);

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="max-w-[1280px] mx-auto px-6 lg:px-10 py-10 lg:py-14">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <p className="text-sm font-medium text-[#0F4C81]">
              EduForge Multi-Agent Curriculum &amp; Tutor Studio
            </p>
            <h1 className="font-display text-[clamp(2.1rem,3.6vw,3.2rem)] font-bold leading-[1.08] tracking-tight text-slate-900 text-balance max-w-2xl">
              Rancang Modul Pelatihan &amp; Simulasi Tutor Otomatis
            </h1>
            <p className="text-base leading-relaxed text-slate-600 max-w-[62ch]">
              Masukkan topik dan profil peserta. Empat agen spesialis bekerja berurutan untuk menyusun silabus bertahap, materi studi kasus, kuis skenario nyata, hingga evaluasi umpan balik personal.
            </p>
          </div>

          <form
            onSubmit={handleFormSubmit}
            className="bg-white border border-slate-200 rounded-xl p-6 lg:p-7 space-y-5"
          >
            <div className="space-y-1.5">
              <label
                htmlFor="topic-input"
                className="block text-sm font-semibold text-slate-900"
              >
                Topik Pelatihan / Kursus
              </label>
              <input
                id="topic-input"
                type="text"
                required
                value={formInput.topic}
                onChange={(e) => onChangeInput({ ...formInput, topic: e.target.value })}
                placeholder="Contoh: Manajemen Arus Kas & Analisis Profitabilitas"
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <span className="block text-sm font-semibold text-slate-900">
                  Level Peserta
                </span>
                <div
                  role="group"
                  aria-label="Pilih level peserta"
                  className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
                >
                  {LEVELS.map((lvl) => {
                    const active = formInput.level === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onChangeInput({ ...formInput, level: lvl })}
                        className={`px-2 py-2 text-xs font-semibold rounded-md whitespace-nowrap transition-colors cursor-pointer ${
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

              <div className="space-y-1.5">
                <label
                  htmlFor="industry-input"
                  className="block text-sm font-semibold text-slate-900"
                >
                  Fokus Industri / Konteks
                </label>
                <input
                  id="industry-input"
                  type="text"
                  required
                  value={formInput.industryContext}
                  onChange={(e) =>
                    onChangeInput({ ...formInput, industryContext: e.target.value })
                  }
                  placeholder="Contoh: UMKM Kuliner & Ritel Lokal"
                  className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="background-input"
                className="block text-sm font-semibold text-slate-900"
              >
                Latar Belakang &amp; Tujuan Belajar Peserta{' '}
                <span className="font-normal text-slate-500">(opsional)</span>
              </label>
              <textarea
                id="background-input"
                rows={2}
                value={formInput.backgroundNote}
                onChange={(e) =>
                  onChangeInput({ ...formInput, backgroundNote: e.target.value })
                }
                placeholder="Misal: Staf operasional non-teknis yang ingin menyusun laporan mingguan lebih cepat dan akurat."
                className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-[#0F4C81] focus:outline-none transition-colors resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
              <span className="font-medium text-slate-700">Contoh cepat:</span>
              {PRESETS.map((preset, idx) => (
                <span key={preset.label} className="inline-flex items-center gap-2.5">
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => onChangeInput({ ...preset.input })}
                    className="text-slate-600 hover:text-[#0F4C81] underline decoration-slate-300 underline-offset-4 transition-colors cursor-pointer"
                  >
                    {preset.label}
                  </button>
                </span>
              ))}
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
              >
                {errorMessage}
              </div>
            )}

            <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="submit"
                disabled={isGenerating}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0F4C81] rounded-lg hover:bg-[#0B3A63] disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Memproses Kurikulum...
                  </>
                ) : (
                  <>
                    Buat Kurikulum Multi-Agent
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <p className="text-xs text-slate-500 leading-relaxed">
                Menghasilkan 6 bab silabus, modul Markdown streaming, dan 5 soal skenario evaluasi.
              </p>
            </div>
          </form>
        </div>

        <div className="lg:col-span-5 flex flex-col">
          <div className="relative flex-1 min-h-[300px] lg:min-h-0 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
            {!imageError ? (
              <img
                src={HERO_IMAGE_URL}
                alt="Meja studio perancangan kurikulum modern dengan buku silabus dan sketsa diagram"
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200">
                <BookOpen className="w-10 h-10 text-[#0F4C81] mb-3" />
                <p className="font-display text-lg font-semibold text-slate-900">
                  Studio Perancangan Kurikulum
                </p>
                <p className="text-sm text-slate-600 mt-1 max-w-xs">
                  Alur terstruktur dari silabus kompetensi hingga umpan balik adaptif.
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/45 to-transparent p-6 text-white">
              <p className="text-xs font-medium text-slate-200 mb-1">
                Alur Kerja Berurutan
              </p>
              <p className="font-display text-lg font-semibold leading-snug text-balance">
                Setiap agen membaca hasil agen sebelumnya agar materi dan soal tetap selaras.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 pt-10 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Empat Agen Spesialis dalam Satu Studio
          </h2>
          <p className="text-sm text-slate-500">
            Dirancang khusus untuk pembelajaran aplikatif &amp; evaluasi bernalar
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {AGENTS_OVERVIEW.map((agent) => (
            <div key={agent.index} className="space-y-2.5">
              <div className="flex items-center gap-2.5 text-xs text-slate-500">
                <span className="font-mono tabular-nums font-medium text-[#0F4C81]">
                  {agent.index}
                </span>
                <span aria-hidden="true">·</span>
                <span>{agent.role}</span>
              </div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                {agent.name}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">{agent.description}</p>
            </div>
          ))}
        </div>
      </section>

      {savedHistory.length > 0 && (
        <section className="mt-14 pt-10 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-5">
            <History className="w-4 h-4 text-slate-500" />
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Riwayat Kurikulum Tersimpan
            </h2>
          </div>
          <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
            {savedHistory.slice(0, 5).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenSaved(item)}
                className="w-full py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-left hover:bg-slate-100/70 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {item.syllabus.courseTitle}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                    <span>{item.input.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.input.industryContext}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.syllabus.chapters.length} bab</span>
                    {item.evaluation && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-emerald-700 tabular-nums">
                          Skor {item.evaluation.overallScore}/100
                        </span>
                      </>
                    )}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#0F4C81] whitespace-nowrap shrink-0">
                  Buka kembali
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
