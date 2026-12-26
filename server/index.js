import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { access, readFile, unlink } from 'node:fs/promises';
import { constants } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import os from 'node:os';

const serverDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(serverDir, '..');
let express = null;
try { express = (await import('express')).default; } catch { /* Native HTTP fallback keeps the local demo usable offline. */ }
try {
  const dotenv = (await import('dotenv')).default;
  dotenv.config({ path: path.resolve(projectRoot, '.env') });
} catch {
  try {
    const raw = await readFile(path.resolve(projectRoot, '.env'), 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
    }
  } catch { /* .env is optional. */ }
}

const port = Number(process.env.PORT || 3001);
const piperBin = process.env.PIPER_BIN || 'piper';
const piperModel = process.env.PIPER_MODEL_PATH || '';
const placeholderKey = /^(paste|replace|your|insert|example|placeholder|sk-proj-?your)[_ -].*|^(paste_your_new_key_here|replace_with_your_own_key|change_me|none|null|test)$/i;
function getApiKey() {
  const key = String(process.env.OPENAI_API_KEY || '').trim();
  return key && !placeholderKey.test(key) ? key : '';
}
async function piperReady() {
  if (!piperModel) return false;
  try {
    if (path.isAbsolute(piperBin) || piperBin.includes('/')) await access(piperBin, constants.X_OK);
    else await new Promise((resolve, reject) => {
      const child = spawn('sh', ['-c', 'command -v "$1" >/dev/null 2>&1', 'sh', piperBin]);
      child.on('exit', code => code === 0 ? resolve() : reject(new Error('Piper missing')));
    });
    await access(piperModel, constants.R_OK);
    await access(`${piperModel}.json`, constants.R_OK);
    return true;
  } catch { return false; }
}
function piperSpeak(text) {
  return new Promise((resolve, reject) => {
    const out = path.join(os.tmpdir(), `suped-tts-${process.pid}-${Date.now()}.wav`);
    const child = spawn(piperBin, ['--model', piperModel, '--output_file', out], { stdio: ['pipe', 'ignore', 'pipe'] });
    let stderr = '';
    child.stderr.on('data', chunk => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', async code => {
      if (code !== 0) return reject(new Error(stderr || `Piper exited ${code}`));
      try { const data = await readFile(out); await unlink(out); resolve(data); } catch (error) { reject(error); }
    });
    child.stdin.end(text);
  });
}
function diagnostic(status) {
  if (status === 401) return { code: 'invalid_key_401', message: 'OpenAI rejected the configured key. Check that OPENAI_API_KEY in the project .env file is active and correct.' };
  if (status === 429) return { code: 'quota_exceeded_429', message: 'OpenAI returned 429. Check project billing, usage limits, or rate limits, then try again.' };
  if (status === 403) return { code: 'permission_denied_403', message: 'OpenAI denied access to this model. Check the API project permissions.' };
  if (status >= 500) return { code: `provider_error_${status}`, message: `OpenAI returned HTTP ${status}. Try again in a moment.` };
  return { code: `openai_error_${status}`, message: `OpenAI returned HTTP ${status}. Check the request and API project settings.` };
}
async function openAi(endpoint, body) {
  const key = getApiKey();
  if (!key) { const error = new Error('Missing OPENAI_API_KEY in the project .env file.'); error.code = 'missing_key'; throw error; }
  let response;
  try {
    response = await fetch(`https://api.openai.com/v1${endpoint}`, {
      method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, body: JSON.stringify(body)
    });
  } catch { const error = new Error('Could not reach the OpenAI API. Check network access and try again.'); error.code = 'network_error'; throw error; }
  if (!response.ok) { const info = diagnostic(response.status); const error = new Error(info.message); error.code = info.code; throw error; }
  return response;
}
const safeDeflection = "I'm your SUPED learning buddy! Let's stick to games, school lessons, or a calm break—for grown-up questions, ask a parent or teacher.";
const unsafe = /\b(sex|porn|suicide|kill|weapon|gun|bomb|abuse|diagnos|medical|address|phone|password|credit card|violent|scary)\b/i;
const personalInfo = /\b(my name is|my address is|i live at|my phone is|my password is)\b/i;
function json(status, body) { return { status, headers: { 'content-type': 'application/json; charset=utf-8' }, body }; }
async function route(method, url, body = {}) {
  if (method === 'GET' && url === '/api/health') {
    const configured = !!getApiKey();
    return json(200, { ok: true, openaiConfigured: configured, keyPreview: configured ? 'configured' : 'missing', model: 'gpt-4o-mini', piperConfigured: await piperReady() });
  }
  if (method === 'POST' && url === '/api/tts') {
    const text = String(body?.text || '').trim().slice(0, 4000);
    if (!text) return json(400, { error: 'Text is required.', code: 'invalid_request' });
    try {
      if (await piperReady()) return { status: 200, headers: { 'content-type': 'audio/wav', 'x-suped-tts-engine': 'piper' }, body: await piperSpeak(text) };
      if (body?.allowExternalAI) {
        const response = await openAi('/audio/speech', { model: 'tts-1', voice: 'nova', speed: .93, response_format: 'mp3', input: text });
        return { status: 200, headers: { 'content-type': 'audio/mpeg', 'x-suped-tts-engine': 'openai' }, body: Buffer.from(await response.arrayBuffer()) };
      }
      return json(503, { error: 'No permitted natural voice backend is active. Install Piper or enable external AI with guardian consent.', code: 'tts_unavailable' });
    } catch (error) { return json(error.code === 'missing_key' ? 503 : 502, { error: error.message, code: error.code || 'tts_error' }); }
  }
  if (method === 'POST' && url === '/api/chat') {
    const mode = body?.mode === 'parent' ? 'parent' : 'kids';
    const messages = Array.isArray(body?.messages) ? body.messages.slice(-16) : [];
    if (!messages.length) return json(400, { error: 'At least one chat message is required.', code: 'invalid_request' });
    const normalized = messages.map(message => ({ role: message?.role === 'assistant' ? 'assistant' : 'user', content: String(message?.content || '').slice(0, 2000) }));
    const last = normalized.at(-1)?.content || '';
    if (mode === 'kids' && (unsafe.test(last) || personalInfo.test(last))) return json(200, { reply: safeDeflection });
    const context = mode === 'parent' ? JSON.stringify(body?.childContext || {}).slice(0, 7000) : '';
    const system = mode === 'kids'
      ? 'You are SUPED, a friendly learning buddy for children aged 4–12. Only discuss learning, reading, math, adapted school lessons, games, feelings, and calm breathing. Kindly refuse unsafe, violent, adult, personal-information, diagnostic, or unrelated requests and redirect to a safe learning topic. Never mention diagnoses or clinical labels. Reply in 1–3 simple, warm sentences.'
      : `You are SUPED Parent Assistant. Give practical, calm suggestions about home learning, activity observations, adaptations, and therapist conversations. Live child context: ${context}. Explain that SUPED observations are not a clinical diagnosis. Do not overstate what metrics mean.`;
    try {
      const response = await openAi('/chat/completions', { model: 'gpt-4o-mini', temperature: .5, max_tokens: 260, messages: [{ role: 'system', content: system }, ...normalized] });
      const data = await response.json();
      const reply = String(data.choices?.[0]?.message?.content || '').trim();
      if (!reply) return json(502, { error: 'OpenAI returned an empty response.', code: 'empty_response' });
      if (mode === 'kids' && (unsafe.test(reply) || personalInfo.test(reply))) return json(200, { reply: safeDeflection });
      return json(200, { reply });
    } catch (error) {
      const info = error.code ? { code: error.code, message: error.message } : { code: 'network_error', message: 'Could not reach the OpenAI API. Check network access and try again.' };
      const status = info.code === 'missing_key' ? 503 : 502;
      return json(status, { error: info.message, code: info.code });
    }
  }
  return json(404, { error: 'API route not found.', code: 'not_found' });
}
function sendNode(res, result) { res.writeHead(result.status, result.headers); res.end(Buffer.isBuffer(result.body) ? result.body : JSON.stringify(result.body)); }
if (express) {
  const app = express(); app.use(express.json({ limit: '1mb' }));
  app.all('/api/*', async (req, res) => { const result = await route(req.method, req.path, req.body); res.status(result.status); for (const [key, value] of Object.entries(result.headers)) res.set(key, value); if (Buffer.isBuffer(result.body)) res.send(result.body); else res.json(result.body); });
  app.listen(port, '127.0.0.1', () => console.log(`SUPED Express API listening at http://127.0.0.1:${port}`));
} else {
  const server = createServer(async (req, res) => {
    let body = {};
    if (req.method === 'POST') { try { const parts = []; for await (const part of req) parts.push(part); body = JSON.parse(Buffer.concat(parts).toString('utf8') || '{}'); } catch { return sendNode(res, json(400, { error: 'Request body must be valid JSON.', code: 'invalid_request' })); } }
    sendNode(res, await route(req.method || 'GET', new URL(req.url || '/', `http://${req.headers.host || '127.0.0.1'}`).pathname, body));
  });
  server.listen(port, '127.0.0.1', () => console.log(`SUPED API listening at http://127.0.0.1:${port}`));
}
