import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  LayoutGrid,
  UsersRound,
  ChartPie,
  House,
  Building2,
  Columns2,
  Database,
  BookOpen,
  MapPin,
  Play,
  Pause,
  Maximize,
  Minimize,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
  X,
  GripHorizontal,
  PanelRight,
  Sun,
  Moon,
  Layers,
} from 'lucide-react'
import '@fontsource-variable/inter'
import '@fontsource-variable/space-grotesk'
import '@fontsource/jetbrains-mono/latin-400.css'
import { load, type Data, years } from './data'
import { readAtlas, type Atlas, modes, type Selection } from './atlas'
import { Viewport } from './Viewport'
import { Panel, Dock, Method } from './Analytics'
import { Explorer } from './Explorer'
import { Demography } from './Demography'
import { TopicCharts } from './TopicCharts'
import { comparisonPeriod, Temporal } from './Temporal'
import { narrative } from './Story'
import './style.css'
import './theme.css'

function ThemeSwitch() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const label = light ? 'Passer au thème sombre' : 'Passer au thème clair'
  function toggle() {
    const theme = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#060f1c' : '#f5f8fc')
    setLight(!light)
    try {
      localStorage.setItem('settat-theme', theme)
    } catch {
      // The switch remains usable when the browser blocks storage.
    }
  }
  return (
    <button className="themeSwitch" aria-label={label} title={label} onClick={toggle}>
      {light ? <Moon /> : <Sun />}
    </button>
  )
}
const icons = [LayoutGrid, UsersRound, ChartPie, House, Building2, Columns2, Database, BookOpen]
const short = [
  'Ensemble',
  'Démographie',
  'Structure',
  'Ménages',
  'Logement',
  'Comparer',
  'Données',
  'Méthode',
]
function fromUrl() {
  const params = new URLSearchParams(location.search)
  const mode = Number(params.get('mode')),
    year = Number(params.get('annee')),
    metric = Number(params.get('mesure'))
  return {
    mode: mode === 8 ? 1 : Number.isInteger(mode) && modes[mode] ? mode : 0,
    year: years.includes(year) ? year : 2024,
    code: params.get('unite') ?? '',
    metric: Number.isInteger(metric) && metric >= 0 && metric < 10 ? metric : 0,
  }
}
function App({ data, atlas }: { data: Data; atlas: Atlas | null }) {
  const [view, set] = useState(() => {
    const route = fromUrl()
    if (!data.places.some((row) => row.code === route.code)) route.code = ''
    if (route.mode !== 6)
      route.metric =
        route.mode === 4
          ? Math.max(3, Math.min(6, route.metric))
          : route.mode === 3
            ? 1
            : route.mode === 1
              ? 0
              : Math.min(1, route.metric)
    if (route.metric >= 7 && route.year === 2004) route.year = 2014
    return route
  })
  const [dock, setDock] = useState(0)
  const [longPeriod, setLongPeriod] = useState(() => new URLSearchParams(location.search).get('periode') === '20')
  const [collapsed, collapse] = useState(false)
  const [mobile, expand] = useState(false)
  const [full, setFull] = useState(false)
  const [warning, warn] = useState('')
  const [step, go] = useState(-1)
  const [elapsed, time] = useState(0)
  const [playing, play] = useState(false)
  const saved = useRef(view)
  const beforeDialog = useRef<Selection | null>(null)
  const story = narrative(data)
  const { mode, year, code } = view
  const period = comparisonPeriod(year, longPeriod)
  const active = story[step]
  const guided = step !== -1
  const tabbed = mode >= 1 && mode <= 5 && !guided
  const side = useRef<HTMLDivElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const closeDialog = () => {
    const previous = beforeDialog.current
    beforeDialog.current = null
    if (previous && (mode === 7 || view.metric === previous.metric)) {
      set(mode === 7 ? previous : { ...previous, year, code })
      return
    }
    const target =
      mode === 7 ? 0 : view.metric >= 7 ? 2 : view.metric > 2 ? 4 : view.metric === 1 ? 3 : 0
    change({ mode: target, metric: target === 4 ? view.metric : target === 3 ? 1 : 0 })
  }
  const resizing = useRef<number | null>(null)
  const options = data.places
    .filter((row) => row.year === year)
    .sort((first, second) => first.name.localeCompare(second.name, 'fr'))
  const title = options.find((row) => row.code === code)?.name ?? 'Province de Settat'
  const select = (value: string) => {
    if (!guided) {
      set({ ...view, code: value })
      if (value && mode < 6 && !tabbed) expand(true)
    }
  }
  function change(next: Partial<Selection>) {
    if (!guided) set({ ...view, ...next })
  }
  const context = { ...view, data, select }
  function open(target: number) {
    if (guided) return
    if (target >= 6) beforeDialog.current = view
    expand(false)
    if (target >= 1 && target <= 5) collapse(false)
    const metric =
      target === 4
        ? 4
        : target === 3
          ? 1
          : target === 6
            ? mode === 2 && year !== 2004
              ? 9
              : view.metric
            : 0
    set({ ...view, mode: target, metric, code: [2, 4, 7].includes(target) ? '' : code })
  }
  useEffect(() => {
    if (guided) return
    const url = new URL(location.href)
    url.searchParams.set('mode', String(mode))
    url.searchParams.set('annee', String(year))
    url.searchParams.set('mesure', String(view.metric))
    if (mode === 5 && longPeriod && year !== 2014) url.searchParams.set('periode', '20')
    else url.searchParams.delete('periode')
    if (mode !== 6) {
      url.searchParams.delete('recherche')
      url.searchParams.delete('milieu')
    }
    if (code) url.searchParams.set('unite', code)
    else url.searchParams.delete('unite')
    history.replaceState(null, '', url)
  }, [view, guided, mode, year, code, longPeriod])
  useEffect(() => {
    side.current?.scrollTo(0, 0)
  }, [step, mode, code])
  useEffect(() => {
    if (guided) return
    const activeButton = document.querySelector('nav button[aria-pressed=true]')
    const reveal = () => activeButton?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    reveal()
    window.addEventListener('resize', reveal)
    return () => window.removeEventListener('resize', reveal)
  }, [mode, guided])
  useEffect(() => {
    if (mode >= 6) dialog.current?.showModal()
    else dialog.current?.close()
  }, [mode])
  useEffect(() => {
    const listener = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', listener)
    return () => document.removeEventListener('fullscreenchange', listener)
  }, [])
  function advance(position: number) {
    if (position === -1) {
      set(saved.current)
      go(-1)
      play(false)
      return
    }
    if (position >= story.length) {
      play(false)
      return
    }
    if (!guided) {
      saved.current = view
      setDock(0)
      play(true)
      expand(false)
      collapse(false)
    }
    const next = story[position]
    set({ year: next.year, mode: next.mode, metric: next.metric ?? 0, code: next.code ?? '' })
    go(position)
    time(0)
  }
  useEffect(() => {
    if (!playing || !active) return
    const timer = setTimeout(() => {
      if (elapsed + 1 >= active.duration) {
        if (step === 6) time(active.duration)
        advance(step + 1)
      } else time(elapsed + 1)
    }, 1000)
    return () => clearTimeout(timer)
  }, [playing, step, elapsed, active?.duration])
  useEffect(() => {
    const leave = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && guided) advance(-1)
      if (event.key === 'Escape') expand(false)
    }
    window.addEventListener('keydown', leave)
    return () => window.removeEventListener('keydown', leave)
  })
  const choose = (value: number) => {
    if (mode === 5 && value === 2014) setLongPeriod(false)
    change({ year: value })
  }
  const resize = (value: number) => setDock(Math.min(innerHeight * 0.53, Math.max(170, value)))
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      warn('Plein écran indisponible. Utilisez F11.')
      setTimeout(() => warn(''), 4000)
    }
  }
  return (
    <main
      className={'shell' + (guided ? ' guided' : '')}
      style={{ '--dock': dock ? dock + 'px' : undefined } as React.CSSProperties}
    >
      <header>
        <div className="brand">
          <img src={import.meta.env.BASE_URL + 'mark.svg'} alt="" />
          <div>
            SETTAT<span>DIGITAL TWIN</span>
          </div>
        </div>
        <label className="territory">
          <MapPin />
          <div>
            <small>{modes[mode]}</small>
            <strong>{title}</strong>
          </div>
          <ChevronDown />
          <select
            disabled={guided}
            aria-label="Territoire actif"
            value={code}
            onChange={(event) => select(event.target.value)}
          >
            <option value="">Province de Settat</option>
            {options.map((row) => (
              <option key={row.code} value={row.code}>
                {row.name}
              </option>
            ))}
          </select>
        </label>
        <div className="timeline" role="group" aria-label="Recensement">
          {years.map((value) => (
            <button
              key={value}
              disabled={guided}
              aria-pressed={value === year}
              onClick={() => choose(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className="actions">
          <ThemeSwitch />
          <button className="storyButton" onClick={() => advance(guided ? -1 : 0)}>
            {guided ? <X /> : <Play fill="currentColor" />}
            {guided ? 'Quitter' : 'Mode récit'}
          </button>
          <button
            className="fullscreen"
            title="Plein écran"
            aria-label="Plein écran"
            onClick={fullscreen}
          >
            {full ? <Minimize /> : <Maximize />}
          </button>
          <button
            className="mobile"
            aria-expanded={mobile}
            aria-label="Indicateurs"
            onClick={() => expand(!mobile)}
          >
            <PanelRight />
          </button>
        </div>
      </header>
      <nav aria-label="Axes d’analyse">
        {icons.map((Icon, index) => (
          <button
            key={index}
            title={modes[index]}
            aria-label={modes[index]}
            disabled={guided}
            aria-pressed={mode === index}
            onClick={() => open(index)}
          >
            <Icon />
            <span>{short[index]}</span>
          </button>
        ))}
      </nav>
      <div className="workspace" aria-label="Espace cartographique">
        {atlas ? (
          <Viewport
            context={context}
            atlas={atlas}
            change={(metric) => change({ metric })}
            story={guided}
          />
        ) : (
          <div className="loading">
            Fond géographique indisponible. Les tableaux restent consultables.
          </div>
        )}
        {warning && <p role="alert">{warning}</p>}
        <div className={'dock' + (collapsed ? ' collapsed' : tabbed ? ' demographic' : '')}>
          <div
            className="handle"
            role="separator"
            aria-label="Hauteur des graphiques"
            aria-valuenow={Math.round(collapsed ? 44 : dock || innerHeight * 0.26)}
            aria-valuemin={44}
            aria-valuemax={Math.round(innerHeight * 0.54)}
            aria-orientation="horizontal"
            tabIndex={0}
            onPointerDown={(event) => {
              resizing.current = event.clientY
              event.currentTarget.setPointerCapture(event.pointerId)
            }}
            onPointerMove={(event) => {
              if (resizing.current !== null) {
                resize(event.currentTarget.parentElement!.getBoundingClientRect().bottom - event.clientY)
                collapse(false)
              }
            }}
            onPointerUp={() => (resizing.current = null)}
            onPointerCancel={() => (resizing.current = null)}
            onKeyDown={(event) => {
              if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
                collapse(false)
                resize(
                  event.currentTarget.parentElement!.offsetHeight + (event.key === 'ArrowUp' ? 24 : -24),
                )
              }
            }}
          >
            <GripHorizontal />
          </div>
          <button
            className="collapse"
            onClick={() => collapse(!collapsed)}
            aria-label={collapsed ? 'Afficher les graphiques' : 'Masquer les graphiques'}
          >
            <ChevronDown />
          </button>
          {collapsed ? <span>Analyses statistiques</span> : tabbed && mode === 1 ? (
            <Demography context={context} choose={choose} open={open} />
          ) : tabbed && mode === 5 ? (
            <Temporal context={context} period={period} open={open}
              choose={(year, long) => { setLongPeriod(long); choose(year) }} />
          ) : tabbed ? (
            <TopicCharts key={mode} context={context} choose={choose} open={open} changeMetric={metric => change({metric})} />
          ) : <Dock context={context} choose={choose} />}
        </div>
      </div>
      <div ref={side} className={'panel' + (mobile ? ' expanded' : '')}>
        {guided ? (
          <div className="storyPanel">
            <div className="eyebrow">
              <Layers /> Séquence {step + 1} / 7 · {year}
            </div>
            <div className="segments">
              {story.map((scene, index) => (
                <button
                  key={scene.title}
                  aria-label={scene.title}
                  aria-pressed={index === step}
                  onClick={() => advance(index)}
                />
              ))}
            </div>
            <article key={step}>
              <h2>{active.title}</h2>
              <p>{active.text}</p>
            </article>
            <div className="playback">
              <progress value={elapsed} max={active.duration} />
              <span>{active.duration - elapsed} s</span>
            </div>
            <div className="controls">
              <button
                aria-label="Recommencer"
                onClick={() => {
                  advance(0)
                  play(true)
                }}
              >
                <RotateCcw />
              </button>
              <button aria-label="Précédent" disabled={!step} onClick={() => advance(step - 1)}>
                <ChevronLeft />
              </button>
              <button
                aria-label={playing ? 'Pause' : 'Reprendre'}
                onClick={() => {
                  if (elapsed === active.duration) time(0)
                  play(!playing)
                }}
              >
                {playing ? <Pause /> : <Play />}
              </button>
              <button aria-label="Suivant" disabled={step === 6} onClick={() => advance(step + 1)}>
                <ChevronRight />
              </button>
              <button aria-label="Quitter le récit" onClick={() => advance(-1)}>
                <X />
              </button>
            </div>
          </div>
        ) : null}
        <div inert={guided} key={mode}>
          <Panel context={context} open={open} change={(metric) => change({ metric })}
            period={mode === 5 && !guided ? period : undefined} />
        </div>
      </div>
      <dialog ref={dialog} aria-label={modes[mode]} onCancel={closeDialog}>
        <button className="close" aria-label="Fermer" onClick={closeDialog}>
          <X />
        </button>
        {mode === 6 ? (
          <Explorer context={context} change={(metric, year, code) => change({ metric, year, code })} />
        ) : mode === 7 ? (
          <Method data={data} />
        ) : null}
      </dialog>
    </main>
  )
}
function Failure() {
  return (
    <div className="loading" role="alert">
      Impossible de valider les données. <button onClick={() => location.reload()}>Réessayer</button>
    </div>
  )
}
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <Failure /> : this.props.children
  }
}
const root = createRoot(document.getElementById('root')!)
load()
  .then(async (data) => {
    const atlas = await readAtlas(data).catch(() => null)
    root.render(
      <Boundary>
        <App data={data} atlas={atlas} />
      </Boundary>,
    )
  })
  .catch(() => root.render(<Failure />))
