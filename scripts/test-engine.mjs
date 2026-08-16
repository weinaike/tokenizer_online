// Test a single model's tokenizer end-to-end (load + tokenize a sample).
// Usage: node scripts/test-engine.mjs <modelId>
// Exits 0 on success, 1 on failure; prints a JSON line either way.

import { getTokenizer } from '../src/tokenize.ts'
import { getModel } from '../src/models.ts'

const id = process.argv[2]
const sample = '两个家族，同样高贵。Hello world! 123'

try {
  const model = getModel(id)
  const tok = await getTokenizer(model)
  const r = tok.run(sample)
  const roundtrip = r.pieces.join('') === sample
  console.log(
    JSON.stringify({
      ok: true,
      model: id,
      engine:
        model.engine.kind === 'tiktoken'
          ? `tiktoken:${model.engine.encoding}`
          : model.engine.kind === 'hf'
            ? `hf:${model.engine.repo}`
            : 'kimi',
      tokens: r.ids.length,
      roundtrip,
      firstPieces: r.pieces.slice(0, 4),
    }),
  )
} catch (e) {
  console.log(
    JSON.stringify({ ok: false, model: id, error: String(e?.message ?? e).slice(0, 200) }),
  )
  process.exit(1)
}
