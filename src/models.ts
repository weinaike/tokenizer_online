// Model catalog — current flagship lineups (verified Aug 2026), grouped by family.
import type { Lang } from './i18n'

// Engines:
//  - tiktoken: OpenAI models, exact counts via bundled js-tiktoken BPE ranks
//  - hf:       Hugging Face community tokenizer loaded in-browser via transformers.js
//  - kimi:     Moonshot publishes Kimi's vocab as tiktoken.model (not tokenizer.json),
//              loaded into js-tiktoken directly with the Kimi BPE pattern
//
// Download dedup: models whose tokenizers share identical vocab+merges (verified by
// SHA-256 over the sorted vocab of each repo's tokenizer.json / tiktoken.model) point
// at ONE canonical repo, so the browser downloads each distinct tokenizer once:
//   - Qwen2/2.5/3/QwQ + MiMo V1/V2/V2.5 + R1-Distill-Qwen  → Qwen3-235B-A22B
//   - DeepSeek V3/V4-Pro/V4-Flash/R1                        → DeepSeek-V3
//   - Llama 3/3.1/3.2 + R1-Distill-Llama                    → Meta-Llama-3.1-8B
//   - GLM 4.5/4.6/4.7 → GLM-4.5;  GLM-4.7-Flash/5/5.1/5.2   → GLM-5
//   - Mistral Medium 3.5 = Small 4;  Ministral 3 = Devstral Small 2
//   - Kimi K2…K3 tiktoken.model is byte-identical across releases
//   - MiniMax M2/M2.5/M2.7 identical

export type TiktokenEncoding = 'o200k_base' | 'cl100k_base' | 'r50k_base'

export type Engine =
  | { kind: 'tiktoken'; encoding: TiktokenEncoding }
  | { kind: 'hf'; repo: string }
  | { kind: 'kimi' }

export interface GroupDef {
  id: string
  // Full label prefix ("Anthropic Claude") — brand names stay untranslated.
  labelName: string
  // Compact tag for the family selector row ("Claude").
  short: string
  // Tokenizer provenance, shown in the group label.
  qual: 'native' | 'hf' | 'approx'
}

// "X Series (qualifier)" composed per language: only "Series" and the
// qualifier translate, the brand name is universal.
const SERIES: Record<Lang, (name: string) => string> = {
  zh: (n) => `${n} 系列`,
  en: (n) => `${n} Series`,
  ja: (n) => `${n} シリーズ`,
  ko: (n) => `${n} 시리즈`,
  es: (n) => `Serie ${n}`,
  fr: (n) => `Série ${n}`,
  de: (n) => `${n}-Serie`,
  pt: (n) => `Série ${n}`,
  ru: (n) => `Семейство ${n}`,
  ar: (n) => `سلسلة ${n}`,
}

const QUALS: Record<GroupDef['qual'], Record<Lang, string>> = {
  native: {
    zh: '原生',
    en: 'native',
    ja: 'ネイティブ',
    ko: '네이티브',
    es: 'nativo',
    fr: 'natif',
    de: 'nativ',
    pt: 'nativo',
    ru: 'нативный',
    ar: 'أصلي',
  },
  hf: {
    zh: '🤗',
    en: '🤗',
    ja: '🤗',
    ko: '🤗',
    es: '🤗',
    fr: '🤗',
    de: '🤗',
    pt: '🤗',
    ru: '🤗',
    ar: '🤗',
  },
  approx: {
    zh: '🤗 近似',
    en: '🤗 approx.',
    ja: '🤗 近似',
    ko: '🤗 근사',
    es: '🤗 aprox.',
    fr: '🤗 approx.',
    de: '🤗 approx.',
    pt: '🤗 aprox.',
    ru: '🤗 приближённо',
    ar: '🤗 تقريبي',
  },
}

export function groupLabel(g: GroupDef, lang: Lang): string {
  return `${SERIES[lang](g.labelName)} (${QUALS[g.qual][lang]})`
}

export interface ModelDef {
  id: string
  name: string
  group: string
  engine: Engine
}

export const GROUPS: GroupDef[] = [
  { id: 'openai', labelName: 'OpenAI GPT', short: 'OpenAI', qual: 'native' },
  { id: 'claude', labelName: 'Anthropic Claude', short: 'Claude', qual: 'hf' },
  { id: 'gemini', labelName: 'Google Gemini', short: 'Gemini', qual: 'approx' },
  { id: 'llama', labelName: 'Meta Llama', short: 'Llama', qual: 'hf' },
  { id: 'deepseek', labelName: 'DeepSeek', short: 'DeepSeek', qual: 'hf' },
  { id: 'glm', labelName: 'GLM', short: 'GLM', qual: 'hf' },
  { id: 'qwen', labelName: 'Qwen', short: 'Qwen', qual: 'hf' },
  { id: 'mistral', labelName: 'Mistral', short: 'Mistral', qual: 'hf' },
  { id: 'kimi', labelName: 'Kimi', short: 'Kimi', qual: 'hf' },
  { id: 'minimax', labelName: 'MiniMax', short: 'MiniMax', qual: 'hf' },
  { id: 'mimo', labelName: 'MiMo', short: 'MiMo', qual: 'hf' },
]

const tiktoken = (encoding: TiktokenEncoding): Engine => ({ kind: 'tiktoken', encoding })
const hf = (repo: string): Engine => ({ kind: 'hf', repo })

// One canonical repo per distinct tokenizer (see dedup notes at the top).
const OSS = 'openai/gpt-oss-120b' // = gpt-oss-20b
const CLAUDE_TOK = 'Xenova/claude-tokenizer' // pre-4.7 tokenizer; 4.7+ is unpublished → ≈
const GEMMA3 = 'unsloth/gemma-3-1b-it' // Gemini approximation (Google unpublished its tokenizer)
const LLAMA4 = 'unsloth/Llama-4-Scout-17B-16E-Instruct' // = Maverick
const LLAMA3 = 'NousResearch/Meta-Llama-3.1-8B-Instruct' // = Llama 3 / 3.2 / 3.3
const DEEPSEEK = 'deepseek-ai/DeepSeek-V3' // = V4-Pro / V4-Flash / R1
const QWEN3 = 'Qwen/Qwen3-235B-A22B' // = Qwen2/2.5/QwQ/Coder + MiMo + R1-Distill-Qwen
const QWEN35 = 'Qwen/Qwen3.5-397B-A17B' // = whole Qwen3.5 family (new 248k vocab)
const GLM45 = 'zai-org/GLM-4.5' // = 4.6 / 4.7
const GLM5 = 'zai-org/GLM-5' // = 4.7-Flash / 5.1 / 5.2
const MISTRAL_L3 = 'mistralai/Mistral-Large-3-675B-Instruct-2512'
const MISTRAL_M35 = 'mistralai/Mistral-Medium-3.5-128B' // = Small 4
const MISTRAL_SMALL = 'mistralai/Ministral-3-8B-Instruct-2512' // = Devstral Small 2
const MISTRAL_TEKKEN = 'mistralai/Mistral-Small-24B-Instruct-2501' // Codestral approx.
const MINIMAX = 'MiniMaxAI/MiniMax-M2' // = M2.5 / M2.7
const KIMI: Engine = { kind: 'kimi' } // K2 … K3 share one tiktoken.model

export const MODELS: ModelDef[] = [
  // ── OpenAI ──────────────────────────────────────────────────────────────
  { id: 'gpt-5.6-sol', name: 'GPT-5.6 Sol', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.6-terra', name: 'GPT-5.6 Terra', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.6-luna', name: 'GPT-5.6 Luna', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.5', name: 'GPT-5.5', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.5-mini', name: 'GPT-5.5 Mini', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.4', name: 'GPT-5.4', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.4-mini', name: 'GPT-5.4 Mini', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5.4-nano', name: 'GPT-5.4 Nano', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-5', name: 'GPT-5', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-4o', name: 'GPT-4o', group: 'openai', engine: tiktoken('o200k_base') },
  { id: 'gpt-4', name: 'GPT-4', group: 'openai', engine: tiktoken('cl100k_base') },
  { id: 'gpt-4-turbo', name: 'GPT-4 Turbo', group: 'openai', engine: tiktoken('cl100k_base') },
  { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', group: 'openai', engine: tiktoken('cl100k_base') },
  { id: 'gpt-oss-120b', name: 'GPT-OSS-120B 🤗', group: 'openai', engine: hf(OSS) },
  { id: 'gpt-oss-20b', name: 'GPT-OSS-20B 🤗', group: 'openai', engine: hf(OSS) },

  // ── Anthropic Claude (4.7+ tokenizer unpublished → ≈ pre-4.7 tokenizer) ─
  { id: 'claude-fable-5', name: 'Claude Fable 5 ≈🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-opus-4-8', name: 'Claude Opus 4.8 ≈🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-opus-4-7', name: 'Claude Opus 4.7 ≈🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-sonnet-5', name: 'Claude Sonnet 5 ≈🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-opus-4-6', name: 'Claude Opus 4.6 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-sonnet-4-6', name: 'Claude Sonnet 4.6 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-opus-4-5', name: 'Claude Opus 4.5 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-sonnet-4-5', name: 'Claude Sonnet 4.5 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-haiku-4-5', name: 'Claude Haiku 4.5 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-4-opus', name: 'Claude 4 Opus 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-4-sonnet', name: 'Claude 4 Sonnet 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet 🤗', group: 'claude', engine: hf(CLAUDE_TOK) },

  // ── Google Gemini (tokenizer unpublished — Gemma 3 approximation) ───────
  { id: 'gemini-3-pro', name: 'Gemini 3 Pro ≈🤗', group: 'gemini', engine: hf(GEMMA3) },
  { id: 'gemini-3-flash', name: 'Gemini 3 Flash ≈🤗', group: 'gemini', engine: hf(GEMMA3) },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro ≈🤗', group: 'gemini', engine: hf(GEMMA3) },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash ≈🤗', group: 'gemini', engine: hf(GEMMA3) },

  // ── Meta Llama ──────────────────────────────────────────────────────────
  { id: 'llama-4-scout', name: 'Llama 4 Scout 🤗', group: 'llama', engine: hf(LLAMA4) },
  { id: 'llama-4-maverick', name: 'Llama 4 Maverick 🤗', group: 'llama', engine: hf(LLAMA4) },
  { id: 'llama-3.3', name: 'Llama 3.3 🤗', group: 'llama', engine: hf(LLAMA3) },
  { id: 'llama-3.2', name: 'Llama 3.2 🤗', group: 'llama', engine: hf(LLAMA3) },
  { id: 'llama-3.1', name: 'Llama 3.1 🤗', group: 'llama', engine: hf(LLAMA3) },
  { id: 'llama-3', name: 'Llama 3 🤗', group: 'llama', engine: hf(LLAMA3) },

  // ── DeepSeek ────────────────────────────────────────────────────────────
  { id: 'deepseek-v4-pro', name: 'DeepSeek-V4-Pro 🤗', group: 'deepseek', engine: hf(DEEPSEEK) },
  { id: 'deepseek-v4-flash', name: 'DeepSeek-V4-Flash 🤗', group: 'deepseek', engine: hf(DEEPSEEK) },
  { id: 'deepseek-r1', name: 'DeepSeek R1 🤗', group: 'deepseek', engine: hf(DEEPSEEK) },
  { id: 'deepseek-v3', name: 'DeepSeek V3 🤗', group: 'deepseek', engine: hf(DEEPSEEK) },
  { id: 'r1-d-qwen-32b', name: 'DeepSeek-R1-Distill-Qwen-32B 🤗', group: 'deepseek', engine: hf(QWEN3) },
  { id: 'r1-d-qwen-14b', name: 'DeepSeek-R1-Distill-Qwen-14B 🤗', group: 'deepseek', engine: hf(QWEN3) },
  { id: 'r1-d-llama-70b', name: 'DeepSeek-R1-Distill-Llama-70B 🤗', group: 'deepseek', engine: hf(LLAMA3) },
  { id: 'r1-d-llama-8b', name: 'DeepSeek-R1-Distill-Llama-8B 🤗', group: 'deepseek', engine: hf(LLAMA3) },

  // ── GLM ─────────────────────────────────────────────────────────────────
  { id: 'glm-5.2', name: 'GLM-5.2 🤗', group: 'glm', engine: hf(GLM5) },
  { id: 'glm-5.1', name: 'GLM-5.1 🤗', group: 'glm', engine: hf(GLM5) },
  { id: 'glm-5', name: 'GLM-5 🤗', group: 'glm', engine: hf(GLM5) },
  { id: 'glm-4.7', name: 'GLM-4.7 🤗', group: 'glm', engine: hf(GLM45) },
  { id: 'glm-4.7-flash', name: 'GLM-4.7-Flash 🤗', group: 'glm', engine: hf(GLM5) },
  { id: 'glm-4.6', name: 'GLM-4.6 🤗', group: 'glm', engine: hf(GLM45) },
  { id: 'glm-4.5', name: 'GLM-4.5 🤗', group: 'glm', engine: hf(GLM45) },
  { id: 'glm-4.5-air', name: 'GLM-4.5-Air 🤗', group: 'glm', engine: hf(GLM45) },

  // ── Qwen ────────────────────────────────────────────────────────────────
  { id: 'qwen3.5-397b', name: 'Qwen3.5-397B-A17B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-122b', name: 'Qwen3.5-122B-A10B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-35b', name: 'Qwen3.5-35B-A3B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-27b', name: 'Qwen3.5-27B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-9b', name: 'Qwen3.5-9B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-4b', name: 'Qwen3.5-4B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3.5-0.8b', name: 'Qwen3.5-0.8B 🤗', group: 'qwen', engine: hf(QWEN35) },
  { id: 'qwen3-coder-480b', name: 'Qwen3-Coder-480B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen3-235b', name: 'Qwen3-235B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen3-32b', name: 'Qwen3-32B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen3-8b', name: 'Qwen3-8B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen3-4b', name: 'Qwen3-4B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwq-32b', name: 'QwQ-32B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen2.5-72b', name: 'Qwen2.5-72B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen2.5-32b', name: 'Qwen2.5-32B 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen-max', name: 'Qwen-Max 🤗', group: 'qwen', engine: hf(QWEN3) },
  { id: 'qwen-plus', name: 'Qwen-Plus 🤗', group: 'qwen', engine: hf(QWEN3) },

  // ── Mistral ─────────────────────────────────────────────────────────────
  { id: 'mistral-large-3', name: 'Mistral Large 3 🤗', group: 'mistral', engine: hf(MISTRAL_L3) },
  { id: 'mistral-medium-3.5', name: 'Mistral Medium 3.5 🤗', group: 'mistral', engine: hf(MISTRAL_M35) },
  { id: 'mistral-small-4', name: 'Mistral Small 4 🤗', group: 'mistral', engine: hf(MISTRAL_M35) },
  { id: 'devstral-small-2', name: 'Devstral Small 2 🤗', group: 'mistral', engine: hf(MISTRAL_SMALL) },
  { id: 'ministral-3-8b', name: 'Ministral 3 8B 🤗', group: 'mistral', engine: hf(MISTRAL_SMALL) },
  { id: 'codestral', name: 'Codestral ≈🤗', group: 'mistral', engine: hf(MISTRAL_TEKKEN) },

  // ── Kimi ────────────────────────────────────────────────────────────────
  { id: 'kimi-k3', name: 'Kimi-K3 🤗', group: 'kimi', engine: KIMI },
  { id: 'kimi-k2.7-code', name: 'Kimi-K2.7-Code 🤗', group: 'kimi', engine: KIMI },
  { id: 'kimi-k2.6', name: 'Kimi-K2.6 🤗', group: 'kimi', engine: KIMI },
  { id: 'kimi-k2.5', name: 'Kimi-K2.5 🤗', group: 'kimi', engine: KIMI },
  { id: 'kimi-k2', name: 'Kimi-K2 🤗', group: 'kimi', engine: KIMI },

  // ── MiniMax ─────────────────────────────────────────────────────────────
  { id: 'minimax-m2.7', name: 'MiniMax-M2.7 🤗', group: 'minimax', engine: hf(MINIMAX) },
  { id: 'minimax-m2.5', name: 'MiniMax-M2.5 🤗', group: 'minimax', engine: hf(MINIMAX) },
  { id: 'minimax-m2', name: 'MiniMax-M2 🤗', group: 'minimax', engine: hf(MINIMAX) },

  // ── MiMo (Xiaomi ships the Qwen3 tokenizer — verified identical vocab) ──
  { id: 'mimo-v2.5-pro', name: 'MiMo-V2.5-Pro 🤗', group: 'mimo', engine: hf(QWEN3) },
  { id: 'mimo-v2.5', name: 'MiMo-V2.5 🤗', group: 'mimo', engine: hf(QWEN3) },
  { id: 'mimo-v2-flash', name: 'MiMo-V2-Flash 🤗', group: 'mimo', engine: hf(QWEN3) },
]

export const DEFAULT_MODEL_ID = 'gpt-5.6-terra'

export function getModel(id: string): ModelDef {
  return MODELS.find((m) => m.id === id) ?? MODELS[0]
}
