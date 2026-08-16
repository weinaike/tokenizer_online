import { useState } from 'react'
import type { Dict } from '../i18n'

interface Props {
  dict: Dict
  ids: number[]
  pieces: string[]
  dimmed?: boolean
}

// Literal class strings (Tailwind's scanner needs them written out) cycling
// 6 colors exactly like the original site: blue, green, purple, yellow, pink, indigo.
const CHIP_COLORS = [
  'bg-blue-100 text-blue-800 hover:bg-blue-200',
  'bg-green-100 text-green-800 hover:bg-green-200',
  'bg-purple-100 text-purple-800 hover:bg-purple-200',
  'bg-yellow-100 text-yellow-800 hover:bg-yellow-200',
  'bg-pink-100 text-pink-800 hover:bg-pink-200',
  'bg-indigo-100 text-indigo-800 hover:bg-indigo-200',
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

  const truncated = ids.length > MAX_RENDER
  const renderCount = truncated ? MAX_RENDER : ids.length

  return (
    <div>
      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <h3 className="text-base font-semibold text-gray-800">{dict.breakdownTitle}</h3>
        <div className="flex items-center gap-2">
          {!hidden && (
            <div className="flex rounded overflow-hidden" data-testid="token-view-toggle">
              <button
                type="button"
                onClick={() => setShowIds(false)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  !showIds
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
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
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Token ID
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setHidden((v) => !v)}
            className="px-3 py-1 rounded text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            {hidden ? dict.show : dict.hide}
          </button>
        </div>
      </div>

      {!hidden && (
        <div className={dimmed ? 'opacity-50 transition-opacity' : 'transition-opacity'}>
          <p className="text-sm text-gray-600 mb-2">{dict.foundTokens(ids.length)}</p>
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
                  className={`inline-block px-2 py-1 ${color} rounded text-sm font-mono border transition-colors cursor-default`}
                  title={`Token ${i + 1}: "${displayPiece(piece)}" (ID: ${ids[i]})`}
                >
                  {shown}
                </span>
              )
            })}
          </div>
          {truncated && (
            <p className="mt-2 text-sm text-gray-400">{dict.truncated(MAX_RENDER)}</p>
          )}
        </div>
      )}
    </div>
  )
}
