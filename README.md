# AI Token Counter & Tokenizer Visualizer

**English** | [简体中文](README.zh-CN.md)

A browser-local token counter: ~100 models, color-coded token visualization, and a UI in 10 languages (中文, English, 日本語, 한국어, Español, Français, Deutsch, Português, Русский, العربية — with full RTL support for Arabic). The language is chosen automatically from browser preferences, and manual switches are remembered.

**Live**: <https://tokenizer.yes-tek.com/>

All tokenization runs locally in your browser — your text never leaves your device.

## Getting Started

```bash
npm install
npm run dev      # development
npm run build    # build (outputs dist/)
```

## Docker Deployment (one command)

```bash
docker compose up -d --build        # http://localhost:8080
# or without compose:
docker build -t token-counter .
docker run -d -p 8080:80 token-counter
```

- Multi-stage build (node:22-alpine for building → nginx:1.27-alpine for serving), image ~90MB
- nginx is pre-configured with: gzip compression (11MB vocabularies squeezed to ~2.1MB),
  permanent caching for hashed assets, one-day cache for `/tokenizers/`,
  no caching for `index.html`, and SPA fallback
- **Self-hosted vocabularies**: run `node --no-warnings scripts/download-tokenizers.mjs [repo]`
  before building; downloaded vocabularies are baked into the image (`.gitignore` skips them
  but that doesn't affect the Docker build). Models without a downloaded vocabulary fall back
  to the Hugging Face CDN at runtime
- Deploying to an x86 server (when your machine is Apple Silicon): `docker buildx build --platform linux/amd64 .`

## Tokenization Engines

| Engine | Covers | Source |
|---|---|---|
| js-tiktoken | GPT-4o / 4 / 3.5 / 3 (native, most accurate) | bundled vocabularies, lazy-loaded on demand |
| transformers.js | Claude / Llama / DeepSeek / GLM / Mistral / Gemini (Gemma approximation) / Qwen / MiniMax / MiMo / GPT-OSS | Hugging Face community tokenizers |
| Custom loader | Kimi K2–K3 | Moonshot's `tiktoken.model` converted to js-tiktoken format |

## Handling Slow First Loads

1. **The default model's tokenizer (GPT-4o) is prefetched as soon as the page opens** — ready the moment you type
2. **Hovering a dropdown option for 350ms prefetches that model's tokenizer** — selection and loading finish almost together
3. **No blank screen while loading**: the previous result stays (dimmed) with download progress shown (`xx% (x.x / x.x MB)`)
4. **Browser caching**: transformers.js uses the Cache API — the second visit is instant
5. **Optional self-hosting** (recommended for production): download all tokenizers to `public/tokenizers/`
   and serve them from your own domain — CDN speed, no huggingface.co dependency (reachable from mainland China):

   ```bash
   node --no-warnings scripts/download-tokenizers.mjs          # all (~300MB)
   node --no-warnings scripts/download-tokenizers.mjs Qwen/Qwen3-32B   # a specific repo
   ```

   The script writes a `MANIFEST.json`; at runtime, repos listed in the manifest are served
   same-origin and the rest fall back to the HF hub.
   Measured: the 11.4MB Qwen3-0.6B tokenizer loads in 7.8s from HF vs 0.39s self-hosted.

## Testing

```bash
node --no-warnings scripts/test-engine.mjs <model-id>   # load + tokenize a single model
node --no-warnings scripts/list-engines.mjs            # list of 47 unique engines
```
