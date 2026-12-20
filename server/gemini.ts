import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

export function getGeminiClient(): GoogleGenAI {
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY belum tersedia di lingkungan server. Silakan periksa panel Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export const DEFAULT_MODEL = 'gemini-helium';

export async function withRetry<T>(
  operation: () => Promise<T>,
  maxAttempts = 3,
  baseDelayMs = 800
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      const status = extractStatusCode(error);
      const isRetryable =
        status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
      if (!isRetryable || attempt === maxAttempts) {
        break;
      }
      const jitter = Math.floor(Math.random() * 250);
      await new Promise((resolve) =>
        setTimeout(resolve, baseDelayMs * Math.pow(2, attempt - 1) + jitter)
      );
    }
  }
  throw lastError;
}

export function extractStatusCode(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const err = error as { status?: number; statusCode?: number; code?: number };
  if (typeof err.status === 'number') return err.status;
  if (typeof err.statusCode === 'number') return err.statusCode;
  if (typeof err.code === 'number') return err.code;
  return undefined;
}

export function formatGeminiError(error: unknown): { status: number; message: string } {
  const status = extractStatusCode(error);
  const rawMessage =
    error instanceof Error ? error.message : 'Terjadi kendala saat menghubungi layanan Gemini.';

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED')) {
    return {
      status: 403,
      message:
        'Akses API ditolak (PERMISSION_DENIED). Mohon periksa kunci API di panel Settings > Secrets.',
    };
  }
  if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: 400,
      message:
        'Kunci API Gemini tidak valid atau belum diatur. Mohon periksa di panel Settings > Secrets.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Batas permintaan sementara tercapai (RESOURCE_EXHAUSTED). Silakan tunggu sebentar lalu coba lagi, atau tingkatkan kuota pada panel Settings > Secrets.',
    };
  }
  if (status === 404 || rawMessage.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: `Model Gemini tidak ditemukan: ${rawMessage}`,
    };
  }

  return {
    status: status && status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

export function parseJsonSafely<T>(rawText: string | undefined, fallbackLabel: string): T {
  const cleaned = (rawText ?? '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  if (!cleaned) {
    throw new Error(`${fallbackLabel} mengembalikan respons kosong.`);
  }

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new Error(`Format data dari ${fallbackLabel} tidak valid. Silakan coba jalankan ulang.`);
  }
}
