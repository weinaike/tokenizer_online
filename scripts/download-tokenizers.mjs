// Self-host every HF community tokenizer into public/tokenizers/ so the site
// serves them from its own origin (CDN speed, no huggingface.co dependency).
// Optional: without this, the app falls back to the HF hub at runtime.
//
// Usage:  node --no-warnings scripts/download-tokenizers.mjs [repo ...]
//         (no args = all unique repos in the model catalog; ~300MB total)

import { mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { MODELS } from '../src/models.ts'

const FILES = ['tokenizer_config.json', 'special_tokens_map.json', 'tokenizer.json']

// Kimi's vocab ships as tiktoken.model, not tokenizer.json — self-host it too.
const EXTRA_FILES = { 'moonshotai/Kimi-K2-Instruct': ['tiktoken.model'] }

const requested = process.argv.slice(2)
const repos = [
  ...new Set(
    MODELS.filter((m) => m.engine.kind === 'hf').map((m) => m.engine.repo),
  ),
].filter((repo) => requested.length === 0 || requested.includes(repo))

let ok = 0
let skipped = 0
let failed = 0
const hosted = [] // repos with a usable local copy → written to MANIFEST.json

for (const repo of [...repos, ...Object.keys(EXTRA_FILES)]) {
  let repoOk = false
  for (const file of [...FILES, ...(EXTRA_FILES[repo] ?? [])]) {
    const dest = path.join('public', 'tokenizers', repo, file)
    const isMainFile = file === 'tokenizer.json' || file === 'tiktoken.model'
    try {
      const existing = await stat(dest).catch(() => null)
      if (existing) {
        skipped++
        if (isMainFile) repoOk = true
        continue
      }
      const res = await fetch(`https://huggingface.co/${repo}/resolve/main/${file}`)
      if (res.status === 404) continue // optional file, repo doesn't have it
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      await mkdir(path.dirname(dest), { recursive: true })
      await writeFile(dest, buf)
      ok++
      if (isMainFile) repoOk = true
      console.log(`saved  ${dest}  (${(buf.length / 1e6).toFixed(1)} MB)`)
    } catch (e) {
      failed++
      console.error(`FAILED ${repo}/${file}: ${e.message}`)
    }
  }
  if (repoOk) hosted.push(repo)
}

// The manifest lists exactly which repos have a local copy — the app resolves
// those from same-origin and everything else from the HF hub.
await mkdir('public/tokenizers', { recursive: true })
await writeFile('public/tokenizers/MANIFEST.json', JSON.stringify(hosted.sort(), null, 2) + '\n')

console.log(`\ndone: ${ok} downloaded, ${skipped} already present, ${failed} failed`)
console.log(
  failed
    ? 'note: failures fall back to the HF hub at runtime'
    : 'all set — restart the dev server / rebuild to serve them',
)
