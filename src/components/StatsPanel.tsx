import type { Dict } from '../i18n'
import { useCopy } from '../clipboard'

interface Props {
  dict: Dict
  tokens: number
  chars: number
  words: number
  tokensLoading?: boolean
  dimmed?: boolean
}

// Sticky summary bar — the counts stay pinned while scrolling the breakdown
// below. The token count pulses while a recount is in flight (model switch or
// tokenizer download) so a stale number is never mistaken for the current one.
// Dimmed when there is no text yet; the copy button exports a one-line summary.
export default function StatsPanel({ dict, tokens, chars, words, tokensLoading = false, dimmed = false }: Props) {
  const { copied, copy } = useCopy()

  const items = [
    { label: dict.tokenCount, value: tokens, color: 'text-blue-600 dark:text-blue-400', loading: tokensLoading },
    { label: dict.charCount, value: chars, color: 'text-green-600 dark:text-green-400', loading: false },
    { label: dict.wordCount, value: words, color: 'text-purple-600 dark:text-purple-400', loading: false },
  ]

  const summary = `${dict.tokenCount}: ${tokens} · ${dict.charCount}: ${chars} · ${dict.wordCount}: ${words}`

  return (
    <div className="sticky top-2 z-10" role="group" aria-label={dict.statsTitle}>
      <div
        className={`flex items-stretch gap-2 sm:gap-4 bg-white/95 dark:bg-gray-900/95 backdrop-blur border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm p-3 sm:p-4 transition-opacity ${
          dimmed ? 'opacity-50' : ''
        }`}
      >
        {items.map((item) => (
          <div key={item.label} className="flex-1 min-w-0 text-center">
            <div
              className={`text-2xl sm:text-3xl font-bold tabular-nums ${item.color} ${
                item.loading ? 'animate-pulse' : ''
              }`}
            >
              {item.value}
            </div>
            <div className="mt-0.5 truncate text-xs sm:text-sm text-gray-500 dark:text-gray-400">{item.label}</div>
          </div>
        ))}
        <button
          type="button"
          onClick={() => copy(summary)}
          aria-label={copied ? dict.copied : dict.copy}
          title={copied ? dict.copied : dict.copy}
          className={`shrink-0 self-center min-w-11 min-h-11 sm:min-w-9 sm:min-h-9 flex items-center justify-center rounded-lg transition-colors ${
            copied
              ? 'text-green-600 dark:text-green-400'
              : 'text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          {copied ? (
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M7 3.5A1.5 1.5 0 0 1 8.5 2h3.879a1.5 1.5 0 0 1 1.06.44l3.122 3.12A1.5 1.5 0 0 1 17 6.622V12.5a1.5 1.5 0 0 1-1.5 1.5h-1v-3.378A3 3 0 0 0 13.616 8.6L10.5 5.5H7V3.5Z" />
              <path d="M4.5 6A1.5 1.5 0 0 0 3 7.5v9A1.5 1.5 0 0 0 4.5 18h7a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 11.5 6h-7Z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  )
}
