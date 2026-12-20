import { useState } from 'react'
import { ChartPanel } from './ChartPanel'
import type { Context } from './atlas'
import { ageShares, areas, fmt, growth, labels, values, years } from './data'
import './topics.css'

type Props = {
  context: Context
  choose: (year: number) => void
  open: (mode: number) => void
  changeMetric: (metric: number) => void
}
type View = Props & { tab: number }
const palette = ['var(--cyan)', 'var(--purple)', 'var(--gold)', 'var(--mint)']
const ageLabels = labels.slice(7)
const menu: Record<number, string[]> = {
  2: ['Âges', 'Pyramides', 'Vieillissement', 'Milieux', 'Sexe'],
  3: ['Évolution', 'Taille', 'Milieux', 'Classements', 'Répartition'],
  4: ['Services', 'Écarts', 'Environnement', 'Parc', 'Confort'],
}
const delta = (n: number, digits = 1) => (n > 0 ? '+' : '') + fmt(n, digits)

export function TopicCharts(props: Props) {
  const [tab, switchTab] = useState(0)
  const { mode } = props.context
  const Content = mode === 2 ? Structure : mode === 3 ? Households : Housing
  return (
    <ChartPanel tabs={menu[mode]} tab={tab} switchTab={switchTab} open={props.open}>
      <Content {...props} tab={tab} />
    </ChartPanel>
  )
}

function Legend({ names }: { names: string[] }) {
  return <div className="tc-key">{names.map((name, i) =>
    <span key={name}><b style={{background: palette[i]}} />{name}</span>)}</div>
}

function Stack({ shares, names }: { shares: number[]; names: string[] }) {
  return <div className="tc-stack">{shares.map((v, i) =>
    <span key={names[i]} style={{flex: v, background: palette[i]}}
      title={names[i] + ' · ' + fmt(v, 2) + ' %'}>{v >= 9 && fmt(v, 1)}</span>)}</div>
}

function Bars({ names, numbers, max = 100, digits = 1, unit = ' %' }: {
  names: string[]; numbers: (number | null)[]; max?: number; digits?: number; unit?: string
}) {
  return <div className="tc-bars">{numbers.map((v, i) =>
    <div key={names[i]}>
      <span>{names[i]}</span>
      <i>{v !== null && <b style={{width: 100 * v / max + '%', background: palette[i % 4]}} />}</i>
      <strong>{v === null ? 'Non publié' : fmt(v, digits) + unit}</strong>
    </div>)}</div>
}

// The three marks are observations. No intermediate census years are generated.
function Trends({ rows, names, year, choose, digits = 1, unit = '', base = 0, ceiling }: {
  rows: number[][]; names: string[]; year: number; choose: Props['choose']
  digits?: number; unit?: string; base?: number; ceiling?: number
}) {
  const top = ceiling ?? Math.max(...rows.flat())
  const ticks = unit === ' %' ? 4 : 3
  const step = Math.max((top - base) / ticks, 0.1)
  const x = (i: number) => 60 + 151 * i
  const y = (v: number) => 128 - (v - base) / step * 110 / ticks
  return <>
    <Legend names={names} />
    <svg className="tc-lines" viewBox="0 0 397 160" role="group" aria-label="Recensements 2004, 2014 et 2024">
      {Array.from({length:ticks+1}, (_,i) => <g key={i}>
        <path d={'M60 ' + y(base + step * i) + 'h302'} stroke="var(--line)" />
        <text x={48} y={y(base + step * i) + 4} textAnchor="end">{fmt(base + step * i, step%1 ? digits : 0)}{unit}</text>
      </g>)}
      {rows.map((row, k) => <g key={names[k]} stroke={palette[k]} strokeWidth={2.4}>
        <polyline fill="none" points={row.map((v, i) => x(i) + ',' + y(v)).join(' ')} />
        {row.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={years[i] === year ? 5 : 3.5} fill="var(--panel)" />)}
      </g>)}
      {years.map((yr, i) => {
        const text = yr + ' · ' + rows.map((row, k) => names[k] + ' ' + fmt(row[i], digits) + unit).join(' · ')
        return <g key={yr} role="button" tabIndex={0} aria-label={text} aria-pressed={year === yr}
          onClick={() => choose(yr)} onKeyDown={e => { if (['Enter', ' '].includes(e.key)) {e.preventDefault();choose(yr)} }}>
          <title>{text}</title>
          <rect x={x(i) - 32} width="64" height="160" fill="transparent" />
          <text x={x(i)} y={151} textAnchor="middle">{yr}</text>
        </g>
      })}
    </svg>
  </>
}

function Pyramids({ context }: { context: Context }) {
  const [focus, setFocus] = useState('0-4')
  const all = context.data.pyramid
  const max = Math.max(...all.map(r => Math.max(r.male, r.female) / r.total))
  return <div className="dm-pair">{[2004, 2014].map(year => {
    const rows = all.filter(r => r.year === year)
    const row = rows.find(r => r.group === focus)!
    return <div key={year}>
      <h3>Pyramide · {year}<small>Âges déclarés</small></h3>
      <div className="tc-caption" aria-live="polite">{focus} ans · <span>{fmt(row.male)} hommes</span> · <span>{fmt(row.female)} femmes</span></div>
      <div className="tc-pyramid">{rows.map(r =>
        <button key={r.group} aria-pressed={r.group === focus}
          aria-label={r.group + ' ans en ' + year} onFocus={() => setFocus(r.group)}
          onPointerEnter={() => setFocus(r.group)} onClick={() => setFocus(r.group)}>
          <b style={{width: 100 * r.male / r.total / max + '%'}} />{r.group}
          <b style={{width: 100 * r.female / r.total / max + '%'}} />
        </button>)}</div>
      <p>Hommes à gauche, femmes à droite. Même échelle en part des âges déclarés. Détail indisponible en 2024.</p>
    </div>
  })}</div>
}

function Structure({ context, choose, tab }: View) {
  const { data, year } = context
  const shares = [ageShares(data, 2014), ageShares(data, 2024)]
  const { ages2014, sex2024 } = data.topics
  const indices = shares.map(s => 100 * s[2] / s[0])
  if (tab === 1) return <Pyramids context={context} />
  if (tab === 2) return <div className="dm-pair">
    <div>
      <h3>Indice de vieillissement <small>Province</small></h3>
      <div className="tc-rings">{indices.map((n, i) =>
        <button key={i} aria-pressed={year === years[i+1]} onClick={() => choose(years[i+1])}>
          <span style={{background:'conic-gradient('+palette[i]+' '+n+'%, var(--line) 0)'}}><b>{fmt(n, 1)}</b></span>{years[i+1]}
        </button>)}</div>
      <p>Personnes de 60 ans et plus pour 100 jeunes de moins de 15 ans.</p>
    </div>
    <div><h3>Deux évolutions opposées <small>2014 → 2024</small></h3>
      <Bars names={['0–14 ans · 2014', '0–14 ans · 2024', '60 ans et plus · 2014', '60 ans et plus · 2024']}
        numbers={[shares[0][0], shares[1][0], shares[0][2], shares[1][2]]} max={40} />
      <p>L’indice progresse de {fmt(indices[1]-indices[0], 1)} pour 100 jeunes. Les barres montrent les parts dans la population.</p>
    </div>
  </div>
  if (tab === 3) return <div className="dm-pair">
    <div><h3>Âges par milieu <small>2014 · %</small></h3>
      <Legend names={ageLabels} />
      {ages2014.map((row,i) => <div className="tc-block" key={i}>{areas[i+1]}<Stack shares={row} names={ageLabels} /></div>)}
    </div>
    <div><h3>Écart urbain − rural <small>2014 · points</small></h3>
      <Diverging names={ageLabels} numbers={ages2014[0].map((n,i) => n-ages2014[1][i])} digits={2}/>
      <p>Le détail par milieu est disponible pour 2014. Les arrondis peuvent décaler le total de 0,01 point.</p>
    </div>
  </div>
  if (tab === 4) return <div className="dm-pair">
    <div><h3>Répartition par sexe <small>Province · 2024</small></h3>
      <Legend names={['Hommes','Femmes']} />
      <Stack shares={sex2024} names={['Hommes','Femmes']} />
      <p>{fmt(sex2024[0],1)} % d’hommes et {fmt(sex2024[1],1)} % de femmes. Les parts de 2024 sont publiées sans détail par âge.</p>
    </div>
    <div><h3>Effectifs par sexe <small>Âges déclarés</small></h3>
      {[2004,2014].map(y => {
        const rows = data.pyramid.filter(r=>r.year===y)
        const counts = (['male','female'] as const).map(key=>rows.reduce((s,r)=>s+r[key],0))
        return <div className="tc-block" key={y}>{y} · {fmt(counts[0])} hommes et {fmt(counts[1])} femmes
          <Stack shares={counts.map(n=>100*n/rows[0].total)} names={['Hommes','Femmes']} />
        </div>
      })}
    </div>
  </div>
  return <div className="dm-pair">
    <div><h3>Structure par âge <small>Province · %</small></h3>
      <Legend names={ageLabels} />
      {shares.map((row,i)=><button key={i} className="tc-block" aria-pressed={year===years[i+1]} onClick={()=>choose(years[i+1])}>
        {years[i+1]}<Stack shares={row} names={ageLabels} />
      </button>)}
    </div>
    <div><h3>Évolution des parts <small>2014 → 2024 · points</small></h3>
      <Diverging names={ageLabels} numbers={shares[1].map((n,i)=>n-shares[0][i])} />
      <p>{year===2004?'Pour 2004, consultez les pyramides. Les parts comparables commencent en 2014.':'La part des 60 ans et plus progresse tandis que les deux groupes plus jeunes reculent.'}</p>
    </div>
  </div>
}

function Diverging({ names, numbers, digits = 1 }: { names: string[]; numbers: number[]; digits?: number }) {
  const max = Math.max(1,...numbers.map(Math.abs))
  return <div className="tc-bars tc-diff">{numbers.map((n,i)=>
    <div key={names[i]}><span>{names[i]}</span>
      <i><b style={{width:50*Math.abs(n)/max+'%',left:50+50*Math.min(n,0)/max+'%',background:n<0?palette[1]:palette[0]}} /></i>
      <strong>{delta(n,digits)}</strong>
    </div>
  )}</div>
}

function LocalHouseholds({ context, choose, tab }: View) {
  const { data, code, select, year } = context
  const [ratio, setRatio] = useState(false)
  const [exclude, setExclude] = useState(false)
  const [kind, setKind] = useState('')
  const [hover, setHover] = useState('')
  const rows = data.places.filter(r=>r.year===2024 && (!kind || r.kind===kind) && (!exclude || r.name!=='Settat'))
    .map(r=>({...r, count:r.households!, size:r.population/r.households!}))
  const metric = ratio?'size':'count'
  rows.sort((a,b)=>b[metric]-a[metric])
  const active = rows.find(r=>r.code===hover) ?? rows.find(r=>r.code===code) ?? rows[0]
  const maxPop = Math.max(...rows.map(r=>r.population))
  const maxCount = Math.max(...rows.map(r=>r.count))
  const color = (k:string) => palette[['commune_urbaine','commune_rurale','centre_urbain'].indexOf(k)]
  const filter = <div className="dm-tools">
    <select aria-label="Catégorie territoriale" value={kind} onChange={e=>setKind(e.target.value)}>
      <option value="">Toutes les unités</option>
      <option value="commune_urbaine">Communes urbaines</option>
      <option value="commune_rurale">Communes rurales</option>
      <option value="centre_urbain">Centres urbains</option>
    </select>
    <button aria-pressed={exclude} onClick={()=>setExclude(!exclude)}>Sans Settat</button>
    {tab===3&&<button aria-pressed={ratio} onClick={()=>setRatio(!ratio)}>Habitants / ménage</button>}
    <small>{rows.length} unités · 2024</small>
  </div>
  if(year!==2024) return <div className="tc-missing">
    <h3>Ménages par unité · 2024</h3>
    <p>Les ménages des 49 unités ne sont disponibles qu’en 2024. Pour {year}, consultez les données par milieu.</p>
    <button className="inline" onClick={()=>choose(2024)}>Afficher le recensement 2024 →</button>
  </div>
  if(tab===3) return <>
    {filter}
    <p>{ratio?'Rapport calculé entre la population légale et les ménages, distinct de la taille moyenne publiée.':'Nombre de ménages, par ordre décroissant. Sélectionnez une ligne pour repérer le territoire.'}</p>
    <div className="dm-list">{rows.map((r,i)=>
      <button className="dm-row" key={r.code} aria-pressed={code===r.code} onClick={()=>select(code===r.code?'':r.code)}>
        <small>{i+1}</small><span>{r.name}</span><i><b style={{width:100*r[metric]/rows[0][metric]+'%',background:color(r.kind)}} /></i>
        <strong>{fmt(r[metric],ratio?2:0)}</strong>
      </button>)}</div>
  </>
  return <div className="dm-pair">
    <div><h3>Population et ménages <small>2024</small></h3>
      <svg className="tc-scatter" viewBox="0 0 410 186" role="group" aria-label="Population en abscisse et ménages en ordonnée">
        {[0,0.5,1].map(t=><g key={t}>
          <path d={'M55 '+(143-128*t)+'h320'} stroke="var(--line)" />
          <text x={47} y={147-128*t} textAnchor="end">{fmt(maxCount*t)}</text>
          <text x={55+320*t} y={162} textAnchor="middle">{fmt(maxPop*t)}</text>
        </g>)}
        <text x="212" y="182" textAnchor="middle">Habitants</text>
        <text x="60" y="11">Ménages</text>
        {rows.map(r=><circle key={r.code} cx={55+320*r.population/maxPop} cy={143-128*r.count/maxCount}
          fill={color(r.kind)} stroke={r.code===active.code?'white':'#132339'} r={r.code===active.code?6:4}
          tabIndex={0} role="button" aria-label={r.name+' · '+fmt(r.count)+' ménages'}
          onClick={()=>select(r.code)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select(r.code)}}}
          onFocus={()=>setHover(r.code)} onBlur={()=>setHover('')}
          onPointerEnter={()=>setHover(r.code)} onPointerLeave={()=>setHover('')}>
          <title>{r.name}</title>
        </circle>)}
      </svg>
    </div>
    <div>{filter}
      <Legend names={['Urbaines','Rurales','Centres']} />
      <h3>{active.name}</h3>
      <div className="tc-kpis">
        <span><strong>{fmt(active.population)}</strong> habitants</span>
        <span><strong>{fmt(active.count)}</strong> ménages</span>
        <span><strong>{fmt(active.size,2)}</strong> hab. / ménage</span>
      </div>
      <p>Survolez un point pour lire les valeurs ou sélectionnez-le pour retrouver l’unité sur la carte.</p>
    </div>
  </div>
}

function Households(props: View) {
  const {context, choose, tab} = props
  const {data, year} = context
  const series = (metric:number, area='Province')=>years.map(y=>values(data,y,area)[metric])
  const counts = series(1)
  const people = series(0)
  const sizes = series(2)
  const indexed = (row:number[])=>row.map(v=>100*v/row[0])
  const split = years.map(y=>areas.slice(1).map(a=>values(data,y,a)[1]))
  if(tab>=3) return <LocalHouseholds {...props} />
  if(tab===1) return <div className="dm-pair">
    <div><h3>Taille moyenne publiée <small>Personnes par ménage</small></h3>
      <Trends names={areas} rows={areas.map(a=>series(2,a))} year={year} choose={choose} base={3} ceiling={7.5}/>
    </div>
    <div><h3>Comparaison par milieu <small>{year}</small></h3>
      <Bars names={areas} numbers={areas.map(a=>values(data,year,a)[2])} max={7} unit="" />
      <p>Entre 2004 et 2024, la taille moyenne provinciale passe de {fmt(sizes[0],1)} à {fmt(sizes[2],1)} personnes par ménage.</p>
    </div>
  </div>
  if(tab===2) return <div className="dm-pair">
    <div><h3>Répartition des ménages <small>% du total provincial</small></h3>
      <Legend names={areas.slice(1)} />
      {split.map((row,i)=><button key={i} className="tc-block" aria-pressed={year===years[i]} onClick={()=>choose(years[i])}>
        {years[i]} · {fmt(row[0])} urbains et {fmt(row[1])} ruraux
        <Stack shares={row.map(n=>100*n/counts[i])} names={areas.slice(1)} />
      </button>)}
    </div>
    <div><h3>Gains de ménages par décennie</h3>
      <table><thead><tr><th>Milieu</th><th>2004 → 2014</th><th>2014 → 2024</th></tr></thead>
        <tbody>{areas.map(a=>{
          const r=series(1,a)
          return <tr key={a}><td>{a}</td><td>{delta(r[1]-r[0],0)}</td><td>{delta(r[2]-r[1],0)}</td></tr>
        })}</tbody></table>
      <p>En {year}, les ménages ruraux représentent {fmt(100*values(data,year,'Rural')[1]/values(data,year)[1],1)} % du total provincial.</p>
    </div>
  </div>
  return <div className="dm-pair">
    <div><h3>Ménages et habitants <small>Province · base 100 en 2004</small></h3>
      <Trends names={['Ménages','Habitants']} rows={[indexed(counts),indexed(people)]} base={100} ceiling={160} year={year} choose={choose}/>
    </div>
    <div><h3>Ménages recensés <small>Province</small></h3>
      {counts.map((n,i)=><button className="dm-census" key={i} aria-pressed={year===years[i]} onClick={()=>choose(years[i])}>
        <span>{years[i]}</span><i style={{width:100*n/counts[2]+'%'}}><b style={{width:100*split[i][0]/n+'%'}}/></i>
        <strong>{fmt(n)}</strong>
      </button>)}
      <Legend names={areas.slice(1)} />
      <p>En vingt ans, les ménages augmentent de {growth(counts[0],counts[2])} %, contre {growth(people[0],people[2])} % pour la population.</p>
    </div>
  </div>
}

const services = ['Électricité','Eau courante','Réseau public','Fosse septique']
function Housing({context, choose, tab, changeMetric}:View) {
  const {data, metric, year} = context
  const {buildingAge, tenure, stock, environment, comfort} = data.topics
  const [area, setArea] = useState(0)
  const [details, setDetails] = useState(false)
  const areaPicker = <div className="dm-tools">{areas.map((a,i)=>
    <button key={a} aria-pressed={i===area} onClick={()=>setArea(i)}>{a}</button>)}</div>
  const series = areas.map(a=>years.map(y=>values(data,y,a)[metric]))
  const gaps = years.map(y=>services.map((_,i)=>values(data,y,'Urbain')[i+3]-values(data,y,'Rural')[i+3]))
  const yr = years.indexOf(year)
  const servicePicker = <select aria-label="Indicateur de logement" value={metric} onChange={e=>changeMetric(+e.target.value)}>
    {services.map((s,i)=><option key={s} value={i+3}>{s}</option>)}
  </select>
  if(tab===1) return <div className="dm-pair">
    <div><h3>Écart urbain − rural <small>{year} · points</small></h3>
      <Diverging names={services} numbers={gaps[yr]} />
      <p>Un écart négatif indique que la part est plus élevée en milieu rural.</p>
    </div>
    <div><h3>Évolution de l’écart {servicePicker}</h3>
      <Diverging names={years.map(String)} numbers={gaps.map(g=>g[metric-3])} />
      <p>De 2004 à 2024, l’écart absolu passe de {fmt(Math.abs(gaps[0][metric-3]),1)} à {fmt(Math.abs(gaps[2][metric-3]),1)} points.</p>
    </div>
  </div>
  if(tab===2) return <>
    {areaPicker}
    <div className="dm-pair">{['Assainissement','Déchets'].map((title,i)=>{
      const keys=Object.keys(environment).filter(k=>k.startsWith(title))
      const names=keys.map(k=>k.slice(title.length+1))
      const shares=keys.map(k=>environment[k][area])
      return <div key={title}><h3>{i?'Gestion des déchets':title}<small>2024 · %</small></h3>
        <Stack shares={shares} names={names} />
        <Bars names={names} numbers={shares} />
      </div>
    })}</div>
    <p>Répartition des ménages en 2024. Les arrondis peuvent décaler le total de 0,1 point.</p>
  </>
  if(tab===3) return <div className="dm-pair">
    <div><h3>Ancienneté et occupation <small>{year}</small></h3>
      {areaPicker}
      <Bars names={[...Object.keys(buildingAge),...Object.keys(tenure)]}
        numbers={[...Object.values(buildingAge),...Object.values(tenure)].map(rows=>rows[yr][area])} />
      <p>Deux tranches d’ancienneté et deux statuts d’occupation. Ces parts ne s’additionnent pas.</p>
    </div>
    <div><h3>Parc urbain <small>Logements · 2024</small></h3>
      <Stack shares={stock.map(r=>r.share)} names={stock.map(r=>r.label)} />
      <table><thead><tr><th>Usage</th><th>Part</th><th>Estimation</th></tr></thead>
        <tbody>{stock.map((r,i)=><tr key={r.label}><td style={{color:palette[i]}}>{r.label}</td>
          <td>{fmt(r.share,2)} %</td><td>{fmt(r.estimate)}</td></tr>)}</tbody></table>
    </div>
  </div>
  if(tab===4) {
    const idx = year===2004?0:1
    const keys = ['Cuisine','WC','Bain moderne','Bain local','Une ou deux pièces']
    const types = Object.keys(comfort[idx]).filter(k=>k!=='Personnes par pièce'&&!keys.includes(k))
    return <>
      <div className="tc-strip">{areaPicker}<div className="dm-tools">
        {years.slice(0,2).map(y=><button key={y} aria-pressed={year===y} onClick={()=>choose(y)}>{y}</button>)}
      </div></div>
      {year===2024&&<p>Détail indisponible en 2024. Dernier recensement comparable affiché ci-dessous.</p>}
      <div className="dm-pair">
        <div><h3>Équipements et pièces <small>{years[idx]} · %</small></h3>
          <Bars names={keys} numbers={keys.map(k=>comfort[idx][k][area])} />
          <p>Nombre moyen de personnes par pièce · {fmt(comfort[idx]['Personnes par pièce'][area],1)}</p>
        </div>
        <div><h3>Type de logement <small>{years[idx]} · %</small></h3>
          <Bars names={types} numbers={types.map(k=>comfort[idx][k][area])} /></div>
      </div>
    </>
  }
  return <div className="dm-pair">
    <div><h3>Accès des ménages {servicePicker}</h3>
      <Trends names={areas} rows={series} year={year} choose={choose} ceiling={100} unit=" %" />
    </div>
    <div><h3>Urbain et rural · {year}
      <button onClick={()=>setDetails(!details)}>{details?'Graphique':'Valeurs'}</button></h3>
      <Legend names={['Urbain','Rural']} />
      {services.map((s,i)=>{
        const u=values(data,year,'Urbain')[i+3], r=values(data,year,'Rural')[i+3]
        return <button key={s} className="tc-range" aria-pressed={metric===i+3} onClick={()=>changeMetric(i+3)}
          title={s+' · Urbain '+fmt(u,1)+' % · Rural '+fmt(r,1)+' %'}>
          <span>{s}</span>
          {details?<strong>{fmt(u,1)} % / {fmt(r,1)} %</strong>:<>
            <i><b style={{left:Math.min(u,r)+'%',width:Math.abs(u-r)+'%'}}/>
              <em style={{left:u+'%'}}/><em style={{left:r+'%'}}/></i>
            <strong>{delta(u-r)} pts</strong>
          </>}
        </button>
      })}
      <p>Sélectionnez un service pour suivre son évolution. Les écarts sont exprimés en points de pourcentage.</p>
    </div>
  </div>
}
