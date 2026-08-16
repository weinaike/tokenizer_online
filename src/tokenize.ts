// Tokenizer loading + execution layer.
// Three engines (see models.ts):
//  - tiktoken: js-tiktoken with locally bundled BPE ranks (dynamic import per encoding)
//  - hf:       transformers.js AutoTokenizer, fetches tokenizer.json from the HF hub
//  - kimi:     fetches Moonshot's tiktoken.model and drives js-tiktoken with the Kimi BPE pattern

import type { PreTrainedTokenizer } from '@huggingface/transformers'
import type { ModelDef, TiktokenEncoding } from './models'

export interface Tokenized {
  ids: number[]
  pieces: string[]
}

interface Tokenizer {
  run(text: string): Tokenized
}

const cache = new Map<string, Promise<Tokenizer>>()

// Progress sink for the UI: set on each getTokenizer call, read at event time
// so even a load started by a background prefetch reports to the active UI.
let progressListener: ((loaded: number, total: number) => void) | null = null

// Warm a tokenizer in the background (app mount, model-option hover) so the
// first real tokenization feels instant. Failures are ignored — the actual
// load path surfaces them.
export function prefetch(model: ModelDef): void {
  getTokenizer(model).catch(() => {})
}

export function getTokenizer(
  model: ModelDef,
  onProgress?: (loaded: number, total: number) => void,
): Promise<Tokenizer> {
  if (onProgress) progressListener = onProgress
  const key =
    model.engine.kind === 'tiktoken'
      ? `tiktoken:${model.engine.encoding}`
      : model.engine.kind === 'hf'
        ? `hf:${model.engine.repo}`
        : 'kimi'

  let entry = cache.get(key)
  if (!entry) {
    entry = (async () => {
      switch (model.engine.kind) {
        case 'tiktoken':
          return makeTiktoken(model.engine.encoding)
        case 'hf':
          return makeHf(model.engine.repo)
        case 'kimi':
          return makeKimi()
      }
    })()
    entry.catch(() => cache.delete(key)) // allow retry after a network failure
    cache.set(key, entry)
  }
  return entry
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

async function makeHf(repo: string): Promise<Tokenizer> {
  const [{ AutoTokenizer, env }, local] = await Promise.all([
    import('@huggingface/transformers'),
    selfHostedRepos(),
  ])
  env.allowLocalModels = local.has(repo)
  env.localModelPath = '/tokenizers/'

  const tokenizer: PreTrainedTokenizer = await AutoTokenizer.from_pretrained(repo, {
    progress_callback: (p: { status?: string; file?: string; loaded?: number; total?: number }) => {
      if (p?.status === 'progress' && p.file === 'tokenizer.json') {
        progressListener?.(p.loaded ?? 0, p.total ?? 0)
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
async function fetchKimiVocab(): Promise<string> {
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
    progressListener?.(loaded, total)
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

async function makeKimi(): Promise<Tokenizer> {
  const [{ Tiktoken }, raw] = await Promise.all([import('js-tiktoken/lite'), fetchKimiVocab()])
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
