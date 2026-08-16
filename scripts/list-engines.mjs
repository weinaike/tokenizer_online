// List one representative modelId per unique tokenizer engine.
// Usage: node scripts/list-engines.mjs [--all]  (--all: every model id)

import { MODELS } from '../src/models.ts'

if (process.argv.includes('--all')) {
  for (const m of MODELS) console.log(m.id)
} else {
  const seen = new Set()
  for (const m of MODELS) {
    const key =
      m.engine.kind === 'tiktoken'
        ? `tiktoken:${m.engine.encoding}`
        : m.engine.kind === 'hf'
          ? `hf:${m.engine.repo}`
          : 'kimi'
    if (!seen.has(key)) {
      seen.add(key)
      console.log(m.id)
    }
  }
}
