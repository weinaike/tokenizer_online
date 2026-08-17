// Tokenizer loading + execution layer.
// Three engines (see models.ts):
//  - tiktoken: js-tiktoken with locally bundled BPE ranks (dynamic import per encoding)
//  - hf:       transformers.js AutoTokenizer, fetches tokenizer.json from the HF hub
//  - kimi:     fetches Moonshot's tiktoken.model and drives js-tiktoken with the Kimi BPE pattern
//
// Loads are served from a promise cache, and prefetchAll() warms every
// tokenizer in the catalog in the background right after page load — so
// whichever model the user picks is already loaded.

import type { PreTrainedTokenizer } from '@huggingface/transformers'
import { MODELS, type Engine, type ModelDef, type TiktokenEncoding } from './models'

export interface Tokenized {
  ids: number[]
  pieces: string[]
}

interface Tokenizer {
  run(text: string): Tokenized
}

// Progress sink attached to each cached tokenizer. The UI assigns `emit` when
// it awaits that tokenizer — including a load started earlier by a background
// prefetch — so an in-flight download reports to whoever is waiting on it,
// and to nobody when it is only being warmed.
interface Sink {
  emit(loaded: number, total: number): void
}

interface Entry {
  promise: Promise<Tokenizer>
  sink: Sink
}

const cache = new Map<string, Entry>()

function keyOf(engine: Engine): string {
  if (engine.kind === 'tiktoken') return `tiktoken:${engine.encoding}`
  if (engine.kind === 'hf') return `hf:${engine.repo}`
  return 'kimi'
}

// Loads the user is actively waiting on (getTokenizer called with a progress
// callback). The background warm-up queue pauses while any is in flight.
let foregroundLoads = 0
let drainWaiters: (() => void)[] = []

export function getTokenizer(
  model: ModelDef,
  onProgress?: (loaded: number, total: number) => void,
): Promise<Tokenizer> {
  const key = keyOf(model.engine)
  let entry = cache.get(key)
  if (!entry) {
    const sink: Sink = { emit: () => {} }
    const promise = makeTokenizer(model.engine, sink)
    promise.catch(() => cache.delete(key)) // allow retry after a network failure
    entry = { promise, sink }
    cache.set(key, entry)
  }
  if (onProgress) {
    entry.sink.emit = onProgress
    foregroundLoads++
    const done = () => {
      foregroundLoads--
      if (foregroundLoads === 0) drainWaiters.splice(0).forEach((wake) => wake())
    }
    entry.promise.then(done, done)
  }
  return entry.promise
}

// Warm a tokenizer in the background (model-option hover) so selection feels
// instant. Failures are ignored — the actual load path surfaces them.
export function prefetch(model: ModelDef): void {
  getTokenizer(model).catch(() => {})
}

// Warm EVERY tokenizer in the catalog after page load, so the user never
// waits for a download when picking a model. Guardrails keep it polite:
//  - skipped entirely on data-saver / 2G connections
//  - strictly one load at a time, each started at a browser-idle moment
//  - pauses while the user is actively waiting on a tokenizer load
//  - a failed item is just skipped (retrying is the real load path's job)
export function prefetchAll(): void {
  const conn = (
    navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection
  if (conn?.saveData || (conn?.effectiveType ?? '').includes('2g')) return

  const seen = new Set<string>()
  const unique = MODELS.filter((m) => {
    const key = keyOf(m.engine)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })

  void (async () => {
    for (const model of unique) {
      await drainForeground()
      await waitIdle()
      await getTokenizer(model).catch(() => {})
    }
  })()
}

function drainForeground(): Promise<void> {
  return foregroundLoads === 0
    ? Promise.resolve()
    : new Promise((resolve) => drainWaiters.push(resolve))
}

// Idle moment to start the next background load. Hidden tabs never fire idle
// callbacks, so fall back to a timer there — a background tab is actually a
// great time to keep warming.
function waitIdle(): Promise<void> {
  return new Promise((resolve) => {
    if (document.hidden || typeof requestIdleCallback === 'undefined') {
      setTimeout(resolve, document.hidden ? 1000 : 300)
      return
    }
    requestIdleCallback(() => resolve(), { timeout: 3000 })
  })
}

function makeTokenizer(engine: Engine, sink: Sink): Promise<Tokenizer> {
  switch (engine.kind) {
    case 'tiktoken':
      return makeTiktoken(engine.encoding)
    case 'hf':
      return makeHf(engine.repo, sink)
    case 'kimi':
      return makeKimi(sink)
  }
}

// ── js-tiktoken (OpenAI native) ────────────────────────────────────────────

// Explicit per-encoding dynamic imports (a template-literal import() breaks
// Vite's bundler — it can't analyze "js-tiktoken/ranks/${encoding}").
const RANK_LOADERS: Record<TiktokenEncoding, () => Promise<{ default: object }>> = {
  o200k_base: () => import('js-tiktoken/ranks/o200k_base'),
  cl100k_base: () => import('js-tiktoken/ranks/cl100k_base'),
  r50k_base: () => import('js-tiktoken/ranks/r50k_base'),
}

async function makeTiktoken(encoding: TiktokenEncoding): Promise<Tokenizer> {
  const [{ Tiktoken }, ranks] = await Promise.all([import('js-tiktoken/lite'), RANK_LOADERS[encoding]()])
  const enc = new Tiktoken(ranks.default as ConstructorParameters<typeof Tiktoken>[0])
  return {
    run(text: string) {
      const ids = enc.encode(text)
      const pieces = ids.map((id) => enc.decode([id]))
      return { ids: Array.from(ids), pieces }
    },
  }
}

// ── Hugging Face community tokenizers via transformers.js ─────────────────

// Self-hosted tokenizers (populated by scripts/download-tokenizers.mjs) are
// served from same-origin /tokenizers/. The script writes a MANIFEST.json
// listing exactly which repos it hosted; a repo is resolved locally only if
// listed. (Dev servers and SPA hosts answer unknown paths with 200 +
// index.html, so a plain per-file 404 probe can't be trusted.)
let manifest: Promise<Set<string>> | null = null

function selfHostedRepos(): Promise<Set<string>> {
  manifest ??= (async () => {
    try {
      const r = await fetch('/tokenizers/MANIFEST.json')
      if (!r.ok) return new Set<string>()
      const list: unknown = await r.json()
      return new Set(Array.isArray(list) ? list.map(String) : [])
    } catch {
      return new Set<string>()
    }
  })()
  return manifest
}

// transformers.js has only a GLOBAL local/remote switch (env.allowLocalModels)
// read mid-load, so with concurrent loads a per-repo decision would race.
// The safe configuration is all-or-nothing, computed once before any load:
// same-origin copies only when the manifest covers every repo in the catalog,
// HF hub for everything otherwise.
let hfEnvConfig: Promise<void> | null = null

function configureHfEnv(): Promise<void> {
  hfEnvConfig ??= (async () => {
    const [local, { env }] = await Promise.all([
      selfHostedRepos(),
      import('@huggingface/transformers'),
    ])
    const used = new Set(MODELS.flatMap((m) => (m.engine.kind === 'hf' ? [m.engine.repo] : [])))
    env.allowLocalModels = [...used].every((repo) => local.has(repo))
    env.localModelPath = '/tokenizers/'
  })()
  return hfEnvConfig
}

async function makeHf(repo: string, sink: Sink): Promise<Tokenizer> {
  await configureHfEnv()
  const { AutoTokenizer } = await import('@huggingface/transformers')

  const tokenizer: PreTrainedTokenizer = await AutoTokenizer.from_pretrained(repo, {
    progress_callback: (p: { status?: string; file?: string; loaded?: number; total?: number }) => {
      if (p?.status === 'progress' && p.file === 'tokenizer.json') {
        sink.emit(p.loaded ?? 0, p.total ?? 0)
      }
    },
  })

  return {
    run(text: string) {
      const out = tokenizer(text, { add_special_tokens: false })
      const data = out.input_ids.data as ArrayLike<number | bigint>
      const ids = Array.from(data, (x) => Number(x))
      const pieces = ids.map((id) =>
        tokenizer.decode([id], {
          skip_special_tokens: false,
          clean_up_tokenization_spaces: false,
        }),
      )
      return { ids, pieces }
    },
  }
}

// ── Kimi (tiktoken.model from the HF hub, loaded into js-tiktoken) ─────────

const KIMI_VOCAB_URL =
  'https://huggingface.co/moonshotai/Kimi-K2-Instruct/resolve/main/tiktoken.model'

// Streamed fetch with progress reporting (the Kimi vocab is ~4MB).
async function fetchKimiVocab(sink: Sink): Promise<string> {
  // Prefer a self-hosted copy if the download script was run.
  let r: Response
  if ((await selfHostedRepos()).has('moonshotai/Kimi-K2-Instruct')) {
    const local = await fetch('/tokenizers/moonshotai/Kimi-K2-Instruct/tiktoken.model')
    r = local.ok ? local : await fetch(KIMI_VOCAB_URL)
  } else {
    r = await fetch(KIMI_VOCAB_URL)
  }
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  const total = Number(r.headers.get('content-length') ?? 0)
  if (!r.body || !total) return r.text()
  const reader = r.body.getReader()
  const chunks: Uint8Array[] = []
  let loaded = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    loaded += value.length
    sink.emit(loaded, total)
  }
  return await new Blob(chunks).text()
}

// Kimi's BPE pattern (from tokenization_kimi.py), rewritten for JS RegExp:
// Rust class intersection [X&&[^\p{Han}]] → (?:(?![\p{Script=Han}])X); the
// (?i:'s|…) group is expanded to explicit case alternations like js-tiktoken's
// bundled rank files do. Note: JS regex requires \p{Script=Han} — the bare
// \p{Han} shorthand is not valid.
const KIMI_PAT_STR =
  "[\\p{Script=Han}]+|" +
  "[^\\r\\n\\p{L}\\p{N}]?(?:(?![\\p{Script=Han}])[\\p{Lu}\\p{Lt}\\p{Lm}\\p{Lo}\\p{M}])*(?:(?![\\p{Script=Han}])[\\p{Ll}\\p{Lm}\\p{Lo}\\p{M}])+('s|'S|'t|'T|'re|'rE|'Re|'RE|'ve|'vE|'Ve|'VE|'m|'M|'ll|'lL|'Ll|'LL|'d|'D)?|" +
  "[^\\r\\n\\p{L}\\p{N}]?(?:(?![\\p{Script=Han}])[\\p{Lu}\\p{Lt}\\p{Lm}\\p{Lo}\\p{M}])+(?:(?![\\p{Script=Han}])[\\p{Ll}\\p{Lm}\\p{Lo}\\p{M}])*('s|'S|'t|'T|'re|'rE|'Re|'RE|'ve|'vE|'Ve|'VE|'m|'M|'ll|'lL|'Ll|'LL|'d|'D)?|" +
  "\\p{N}{1,3}|" +
  " ?[^\\s\\p{L}\\p{N}]+[\\r\\n]*|" +
  "\\s*[\\r\\n]+|" +
  "\\s+(?!\\S)|" +
  "\\s+"

// Convert the .tiktoken format ("<base64> <rank>" per line) into js-tiktoken's
// grouped line format: "<anchor> <rank> <base64> <base64> …" with consecutive ranks.
function toJsTiktokenRanks(raw: string): string {
  const lines: string[] = []
  let current: string[] = []
  let prevRank = -1
  for (const line of raw.split('\n')) {
    if (!line) continue
    const sp = line.lastIndexOf(' ')
    const b64 = line.slice(0, sp)
    const rank = parseInt(line.slice(sp + 1), 10)
    if (current.length === 0 || rank !== prevRank + 1) {
      if (current.length > 2) lines.push(current.join(' '))
      current = ['·', String(rank)]
    }
    current.push(b64)
    prevRank = rank
  }
  if (current.length > 2) lines.push(current.join(' '))
  return lines.join('\n')
}

async function makeKimi(sink: Sink): Promise<Tokenizer> {
  const [{ Tiktoken }, raw] = await Promise.all([import('js-tiktoken/lite'), fetchKimiVocab(sink)])
  const enc = new Tiktoken({
    pat_str: KIMI_PAT_STR,
    special_tokens: {},
    bpe_ranks: toJsTiktokenRanks(raw),
  })
  return {
    run(text: string) {
      const ids = enc.encode(text)
      const pieces = ids.map((id) => enc.decode([id]))
      return { ids: Array.from(ids), pieces }
    },
  }
}
