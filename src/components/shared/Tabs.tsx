import { useEffect, useState } from 'react'

type TabId = 'today' | 'protein' | 'progress' | 'data'

interface TabsProps {
  active: TabId
  onChange: (tab: TabId) => void
}

const TABS: { id: TabId; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'protein', label: 'Protein' },
  { id: 'progress', label: 'Progress' },
  { id: 'data', label: 'Data' },
]

const TEXT_FIELD = 'input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=button]):not([type=range]), textarea'

export function Tabs({ active, onChange }: TabsProps) {
  const [typing, setTyping] = useState(false)

  // On mobile, the on-screen keyboard displaces fixed bottom bars, so hide the nav while typing.
  useEffect(() => {
    const sync = () => setTyping(!!document.activeElement?.matches(TEXT_FIELD))
    const onFocusOut = () => setTimeout(sync, 0)
    document.addEventListener('focusin', sync)
    document.addEventListener('focusout', onFocusOut)
    return () => {
      document.removeEventListener('focusin', sync)
      document.removeEventListener('focusout', onFocusOut)
    }
  }, [])

  return (
    <nav className="tabs" aria-label="Sections" hidden={typing}>
      <div>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            className={active === id ? 'on' : undefined}
            aria-current={active === id ? 'page' : 'false'}
            onClick={() => onChange(id)}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  )
}
