import type { Dict } from '../i18n'

interface Props {
  dict: Dict
  tokens: number
  chars: number
  words: number
}

export default function StatsPanel({ dict, tokens, chars, words }: Props) {
  const items = [
    { label: dict.tokenCount, value: tokens, color: 'text-blue-600' },
    { label: dict.charCount, value: chars, color: 'text-green-600' },
    { label: dict.wordCount, value: words, color: 'text-purple-600' },
  ]
  return (
    <div>
      <h3 className="text-base font-semibold text-gray-800 mb-3">{dict.statsTitle}</h3>
      <div className="grid grid-cols-3 gap-4">
        {items.map((item) => (
          <div key={item.label} className="bg-gray-50 rounded-lg p-4 text-center">
            <div className="text-sm text-gray-500 mb-1">{item.label}</div>
            <div className={`text-3xl font-bold tabular-nums ${item.color}`}>{item.value}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
