import { useState } from 'react'
import type { Dict } from '../i18n'
import { useCopy } from '../clipboard'

interface Props {
  dict: Dict
  ids: number[]
  pieces: string[]
  dimmed?: boolean
}

// Literal class strings (Tailwind's scanner needs them written out) cycling
// 6 colors exactly like the original site: blue, green, purple, yellow, pink, indigo.
const CHIP_COLORS = [
  'bg-blue-100 text-blue-800 hover:bg-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:hover:bg-blue-900/60',
  'bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-950/60 dark:text-green-300 dark:hover:bg-green-900/60',
  'bg-purple-100 text-purple-800 hover:bg-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:hover:bg-purple-900/60',
  'bg-yellow-100 text-yellow-800 hover:bg-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-300 dark:hover:bg-yellow-900/60',
  'bg-pink-100 text-pink-800 hover:bg-pink-200 dark:bg-pink-950/60 dark:text-pink-300 dark:hover:bg-pink-900/60',
  'bg-indigo-100 text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60',
] as const

// Cap rendered chips so very large inputs stay responsive; the count stays exact.
const MAX_RENDER = 5000

// Make whitespace visible: ⎵ space, ⏎ newline, ⇥ tab — including inside
// multi-char pieces like " world" → "⎵world". Empty pieces (e.g. Llama-2's
// invisible space marker, id 29871) render as ∅ so the chip isn't blank.
function displayPiece(piece: string): string {
  const shown = piece.replace(/ /g, '⎵').replace(/\n/g, '⏎').replace(/\t/g, '⇥')
  return shown === '' ? '∅' : shown
}

export default function TokenBreakdown({ dict, ids, pieces, dimmed = false }: Props) {
  const [showIds, setShowIds] = useState(false)
  const [hidden, setHidden] = useState(false)
  const { copied, copy } = useCopy()

  const truncated = ids.length > MAX_RENDER
  const renderCount = truncated ? MAX_RENDER : ids.length

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h3 className="text-base font-semibold text-gray-800 dark:text-gray-200">{dict.breakdownTitle}</h3>
        <div className="flex items-center gap-2">
          {!hidden && (
            <>
              <div className="flex rounded overflow-hidden" data-testid="token-view-toggle">
                <button
                  type="button"
                  onClick={() => setShowIds(false)}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    !showIds
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  Token
                </button>
                <button
                  type="button"
                  onClick={() => setShowIds(true)}
                  className={`px-3 py-1 rounded text-sm transition-colors ${
                    showIds
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  Token ID
                </button>
              </div>
              <button
                type="button"
                onClick={() => copy(JSON.stringify({ ids, pieces }, null, 2))}
                className={`px-3 py-1 min-h-9 rounded text-sm transition-colors ${
                  copied
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-gray-500 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
              >
                {copied ? dict.copied : dict.copy}
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setHidden((v) => !v)}
            className="px-3 py-1 min-h-9 rounded text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            {hidden ? dict.show : dict.hide}
          </button>
        </div>
      </div>

      {!hidden && (
        <div className={dimmed ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{dict.foundTokens(ids.length)}</p>
          <div
            className="flex flex-wrap gap-1 text-base"
            style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}
            data-testid="token-chips"
          >
            {Array.from({ length: renderCount }, (_, i) => {
              const color = CHIP_COLORS[i % CHIP_COLORS.length]
              const piece = pieces[i]
              const shown = showIds ? String(ids[i]) : displayPiece(piece)
              return (
                <span
                  key={i}
                  className={`inline-block px-2 py-1 ${color} rounded text-sm font-mono border border-black/5 dark:border-white/10 transition-colors cursor-default`}
                  title={`Token ${i + 1}: "${displayPiece(piece)}" (ID: ${ids[i]})`}
                >
                  {shown}
                </span>
              )
            })}
          </div>
          {truncated && (
            <p className="mt-2 text-sm text-gray-400 dark:text-gray-500">{dict.truncated(MAX_RENDER)}</p>
          )}
        </div>
      )}
    </div>
  )
}
