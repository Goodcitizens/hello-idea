import OpenAI, { toFile } from 'openai';

export const runtime = 'nodejs';
export const maxDuration = 30;

const MAX_AUDIO_BYTES = 4_000_000;
const MIN_AUDIO_BYTES = 256;

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function extensionFor(type = '') {
  const value = String(type).toLowerCase();
  if (value.includes('mp4') || value.includes('m4a') || value.includes('aac')) return 'mp4';
  if (value.includes('ogg')) return 'ogg';
  if (value.includes('wav')) return 'wav';
  if (value.includes('mpeg') || value.includes('mp3')) return 'mp3';
  return 'webm';
}

function getClient() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

async function transcribeFile(client, file) {
  const models = [
    process.env.OPENAI_TRANSCRIBE_MODEL,
    'gpt-4o-mini-transcribe',
    'whisper-1',
  ].filter(Boolean);

  let lastError;
  for (const model of [...new Set(models)]) {
    try {
      return await client.audio.transcriptions.create({ file, model });
    } catch (error) {
      lastError = error;
      const message = String(error?.message || '');
      if (!/model|not found|does not exist|invalid/i.test(message)) {
        throw error;
      }
    }
  }
  throw lastError;
}

export async function POST(request) {
  try {
    let form;
    try {
      form = await request.formData();
    } catch {
      return jsonResponse({ error: 'No speech detected. Try again.' }, 400);
    }
    const audio = form.get('audio');

    if (!audio || typeof audio === 'string') {
      return jsonResponse({ error: 'No speech detected. Try again.' }, 400);
    }

    const size = Number(audio.size) || 0;
    if (size < MIN_AUDIO_BYTES) {
      return jsonResponse({ error: 'No speech detected. Try again.' }, 400);
    }
    if (size > MAX_AUDIO_BYTES) {
      return jsonResponse({ error: 'That recording is too long. Try a shorter idea.' }, 413);
    }

    if (!process.env.OPENAI_API_KEY) {
      return jsonResponse({ error: 'Voice typing is temporarily unavailable. Try again.' }, 500);
    }

    const type = audio.type || 'audio/webm';
    const filename = `idea.${extensionFor(type)}`;
    const file = await toFile(Buffer.from(await audio.arrayBuffer()), filename, { type });
    const result = await transcribeFile(getClient(), file);
    const text = String(result?.text || '').trim();

    if (!text) {
      return jsonResponse({ error: 'No speech detected. Try again.' }, 422);
    }

    return jsonResponse({ text });
  } catch {
    return jsonResponse({ error: 'Voice typing failed. Try again.' }, 500);
  }
}
