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

// Collapsed by default to a single "current model" row — picking a model is
// far less frequent than typing, so the textarea wins the first screen.
// Expanding reveals the two-layer picker: layer 1 selects the model family,
// layer 2 the exact model within it, all inline — no scrolling dropdown.
export default function ModelSelect({ value, onChange, onPrefetch, dict, lang }: Props) {
  const [open, setOpen] = useState(false)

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

  // Switching family auto-selects its first model, so the count always
  // belongs to a model that is visibly selected — never to one hidden
  // behind another family's tab.
  const selectGroup = (id: string) => {
    if (id === group.id) return
    setActiveGroup(id)
    const first = MODELS.find((m) => m.group === id)
    if (first && first.id !== value.id) {
      onPrefetch(first.id)
      onChange(first.id)
    }
  }

  // Arrow keys walk the families, as the tablist role promises.
  const onTablistKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const idx = GROUPS.findIndex((g) => g.id === group.id)
    selectGroup(GROUPS[(idx + dir + GROUPS.length) % GROUPS.length].id)
  }

  const family = GROUPS.find((g) => g.id === value.group)

  return (
    <div data-testid="model-select">
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{dict.selectModel}</label>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full min-h-11 flex items-center justify-between gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm transition-colors hover:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400"
      >
        <span className="truncate font-medium text-gray-800 dark:text-gray-100">
          <span className="text-gray-400 dark:text-gray-500">{family?.short} · </span>
          {value.name}
        </span>
        <svg
          className={`w-4 h-4 shrink-0 text-gray-400 dark:text-gray-500 transition-transform ${open ? 'rotate-180' : ''}`}
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z"
          />
        </svg>
      </button>

      {open && (
        <div className="mt-4" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
          {/* Layer 1 — model families (scroll as one row on small screens) */}
          <div
            className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1 sm:pb-0"
            role="tablist"
            onKeyDown={onTablistKeyDown}
          >
            {GROUPS.map((g) => {
              const active = g.id === group.id
              return (
                <button
                  key={g.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => selectGroup(g.id)}
                  className={`shrink-0 whitespace-nowrap min-h-11 sm:min-h-fit px-3.5 sm:px-3 py-2 sm:py-1.5 rounded-full border text-sm transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white font-medium'
                      : 'bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-blue-400 hover:text-blue-600 dark:hover:text-blue-400'
                  }`}
                >
                  {g.short}
                </button>
              )
            })}
          </div>

          {/* Layer 2 — models within the active family */}
          <div className="mt-4">
            <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 mb-2">
              {groupLabel(group, lang)}
            </div>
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
                    onClick={() => {
                      onChange(model.id)
                      setOpen(false)
                    }}
                    className={`min-h-11 sm:min-h-fit px-3 py-2 sm:py-1.5 rounded-lg border text-sm transition-colors ${
                      selected
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-400 dark:border-blue-500 text-blue-600 dark:text-blue-300 font-medium'
                        : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30'
                    }`}
                  >
                    {model.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
