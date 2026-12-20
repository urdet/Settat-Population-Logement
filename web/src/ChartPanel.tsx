import { useState, type ReactNode } from 'react'
import { Info, Maximize2, Minimize2 } from 'lucide-react'
import './demography.css'

type Props = {
  tabs: string[]
  tab: number
  switchTab: (index: number) => void
  open: (mode: number) => void
  children: ReactNode
}

export function ChartPanel({ tabs, tab, switchTab, open, children }: Props) {
  const [large, enlarge] = useState(false)
  const label = large ? 'Revoir la carte' : 'Agrandir les graphiques'
  return (
    <div className={'dm' + (large ? ' dm-large' : '')}>
      <div className="dm-head">
        <div className="dm-tabs">
          {tabs.map((name, i) => (
            <button key={name} aria-pressed={tab === i} onClick={() => switchTab(i)}>
              {name}
            </button>
          ))}
        </div>
        <button aria-label="Sources et limites" title="Sources et limites" onClick={() => open(7)}>
          <Info />
        </button>
        <button aria-label={label} title={label} onClick={() => enlarge(!large)}>
          {large ? <Minimize2 /> : <Maximize2 />}
        </button>
      </div>
      <div className="dm-body" key={tab}>{children}</div>
    </div>
  )
}
