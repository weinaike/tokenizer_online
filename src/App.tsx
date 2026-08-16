import { useCallback, useEffect, useMemo, useState } from 'react'
import { DICTS, LANGS, isLang, type Lang } from './i18n'
import { DEFAULT_MODEL_ID, getModel } from './models'
import { getTokenizer, prefetch, type Tokenized } from './tokenize'
import ModelSelect from './components/ModelSelect'
import StatsPanel from './components/StatsPanel'
import TokenBreakdown from './components/TokenBreakdown'

function initialLang(): Lang {
  const stored = localStorage.getItem('tokviz-lang')
  if (stored !== null && isLang(stored)) return stored
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag.toLowerCase().split('-')[0]
    if (isLang(code)) return code
  }
  return 'en'
}

const wordSegmenter = new Intl.Segmenter(undefined, { granularity: 'word' })

// Word-level segmentation (via Intl.Segmenter) counts CJK text correctly,
// where splitting on whitespace would always yield 1.
function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  let count = 0
  for (const seg of wordSegmenter.segment(trimmed)) {
    if (seg.isWordLike) count++
  }
  return count
}

export default function App() {
  const [lang, setLang] = useState<Lang>(initialLang)
  const dict = DICTS[lang]

  const [modelId, setModelId] = useState(DEFAULT_MODEL_ID)
  const model = getModel(modelId)

  const [text, setText] = useState('')
  const [result, setResult] = useState<Tokenized | null>(null)
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState<{ loaded: number; total: number } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const changeLang = (next: Lang) => {
    setLang(next)
    localStorage.setItem('tokviz-lang', next)
  }

  // Keep <html lang/dir> in sync — screen readers and RTL scripts (Arabic).
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = LANGS.find((l) => l.code === lang)?.rtl ? 'rtl' : 'ltr'
  }, [lang])

  const generateExample = () => setText(dict.exampleText)

  const handlePrefetch = useCallback((id: string) => prefetch(getModel(id)), [])

  // Warm the default tokenizer while the user is still reading the page, so
  // the first tokenization feels instant.
  useEffect(() => {
    prefetch(getModel(DEFAULT_MODEL_ID))
  }, [])

  // Debounced tokenization on text / model change
  useEffect(() => {
    let cancelled = false
    if (!text) {
      setResult(null)
      setError(null)
      setLoading(false)
      return
    }
    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const tokenizer = await getTokenizer(model, (loaded, total) => {
          if (!cancelled) setProgress({ loaded, total })
        })
        const out = tokenizer.run(text)
        if (!cancelled) {
          setResult(out)
          setError(null)
        }
      } catch (e) {
        if (!cancelled) {
          setResult(null)
          setError(e instanceof Error ? `${dict.loadError} (${e.message})` : dict.loadError)
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
          setProgress(null)
        }
      }
    }, 200)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, modelId])

  const stats = useMemo(() => {
    const tokens = result?.ids.length ?? 0
    const chars = text.length
    const words = countWords(text)
    return { tokens, chars, words }
  }, [result, text])

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-5 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{dict.title}</h1>
            <p className="mt-1 text-sm text-gray-500">{dict.subtitle}</p>
          </div>
          <div className="relative shrink-0">
            <span className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-sm">🌐</span>
            <select
              value={lang}
              onChange={(e) => changeLang(e.target.value as Lang)}
              aria-label="Language"
              className="appearance-none ps-8 pe-7 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-600 bg-white hover:border-blue-400 hover:text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors cursor-pointer"
            >
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.native}
                </option>
              ))}
            </select>
          </div>
        </div>
      </header>

      {/* Tool */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 space-y-6">
          <ModelSelect
            value={model}
            onChange={setModelId}
            onPrefetch={handlePrefetch}
            dict={dict}
            lang={lang}
          />

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">{dict.inputText}</label>
              <button
                type="button"
                onClick={generateExample}
                className="px-3 py-1 bg-yellow-400 hover:bg-yellow-500 text-yellow-900 rounded text-sm font-medium transition-colors"
              >
                {dict.generateExample}
              </button>
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={dict.placeholder}
              rows={8}
              className="w-full px-4 py-3 bg-white border border-gray-300 rounded-lg text-sm resize-y focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400 transition-colors"
            />
          </div>

          <StatsPanel dict={dict} {...stats} />

          <div className="border-t border-gray-100 pt-4">
            {error ? (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                {error}
              </div>
            ) : (
              <>
                {loading && (
                  <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                    <span className="inline-block w-3 h-3 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                    {progress && progress.total > 200_000
                      ? dict.loadingProgress(
                          (progress.loaded / 1e6).toFixed(1),
                          (progress.total / 1e6).toFixed(1),
                          Math.min(99, Math.floor((progress.loaded / progress.total) * 100)),
                        )
                      : dict.loadingTokenizer}
                  </div>
                )}
                {result && (
                  <TokenBreakdown
                    dict={dict}
                    ids={result.ids}
                    pieces={result.pieces}
                    dimmed={loading}
                  />
                )}
              </>
            )}
          </div>

          {/* Legend + tokenizer note */}
          <div className="border-t border-gray-100 pt-4 space-y-3 text-sm text-gray-600">
            <ul className="space-y-1">
              {dict.legend.map((line) => (
                <li key={line}>• {line}</li>
              ))}
            </ul>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
              <div className="font-medium text-gray-800 mb-1">{dict.tokenizerNoteTitle}</div>
              <ul className="space-y-1">
                <li>{dict.noteNative}</li>
                <li>{dict.noteHf}</li>
                <li>{dict.noteCommunity}</li>
                <li className="text-amber-600">{dict.noteApprox}</li>
                <li className="text-blue-600">{dict.noteLocal}</li>
              </ul>
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-gray-400">{dict.footer}</p>
      </main>
    </div>
  )
}
