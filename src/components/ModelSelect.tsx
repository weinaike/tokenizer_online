import { useEffect, useMemo, useRef, useState } from 'react'
import { GROUPS, MODELS, groupLabel, type ModelDef } from '../models'
import type { Dict, Lang } from '../i18n'

interface Props {
  value: ModelDef
  onChange: (id: string) => void
  onPrefetch: (id: string) => void
  dict: Dict
  lang: Lang
}

// Two-layer picker: layer 1 selects the model family, layer 2 the exact model
// within it. Everything stays inline on the page — no scrolling dropdown.
export default function ModelSelect({ value, onChange, onPrefetch, dict, lang }: Props) {
  // The active family follows the selected model.
  const [activeGroup, setActiveGroup] = useState(value.group)
  useEffect(() => setActiveGroup(value.group), [value.group])

  const group = GROUPS.find((g) => g.id === activeGroup) ?? GROUPS[0]
  const models = useMemo(
    () => MODELS.filter((m) => m.group === group.id),
    [group.id],
  )

  const hoverTimer = useRef<number | null>(null)

  // Hovering a model tag for 350ms is a strong click signal — prefetch that
  // tokenizer so selection feels instant.
  const hover = (id: string) => {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current)
    hoverTimer.current = window.setTimeout(() => onPrefetch(id), 350)
  }
  const hoverCancel = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current)
      hoverTimer.current = null
    }
  }
  useEffect(() => hoverCancel, [])

  return (
    <div data-testid="model-select">
      <label className="block text-sm font-medium text-gray-700 mb-2">{dict.selectModel}</label>

      {/* Layer 1 — model families */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {GROUPS.map((g) => {
          const active = g.id === group.id
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveGroup(g.id)}
              className={`px-3 py-1.5 rounded-full border text-sm transition-colors ${
                active
                  ? 'bg-blue-600 border-blue-600 text-white font-medium'
                  : 'bg-white border-gray-300 text-gray-600 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {g.short}
            </button>
          )
        })}
      </div>

      {/* Layer 2 — models within the active family */}
      <div className="mt-4">
        <div className="text-xs font-semibold text-gray-400 mb-2">{groupLabel(group, lang)}</div>
        <div className="flex flex-wrap gap-2">
          {models.map((model) => {
            const selected = model.id === value.id
            return (
              <button
                key={model.id}
                type="button"
                aria-pressed={selected}
                onMouseEnter={() => hover(model.id)}
                onMouseLeave={hoverCancel}
                onClick={() => onChange(model.id)}
                className={`px-3 py-1.5 rounded-lg border text-sm transition-colors ${
                  selected
                    ? 'bg-blue-50 border-blue-400 text-blue-600 font-medium'
                    : 'bg-white border-gray-200 text-gray-700 hover:border-blue-400 hover:bg-blue-50/50'
                }`}
              >
                {model.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
