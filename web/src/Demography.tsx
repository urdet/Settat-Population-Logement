import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Maximize2, Minimize2, Pause, Play, Info } from 'lucide-react'
import type { Context } from './atlas'
import { fmt, values, years, type Data } from './data'
import './demography.css'

const tabs = ['Évolution', 'Territoires', 'Classements', 'Trajectoires', '49 unités']
const colors = ['var(--cyan)', 'var(--purple)', '#ffc16e', '#79e3ae']
const trends = ['Hausse continue', 'Baisse continue', 'Reprise', 'Retournement', 'Palier']
const signed = (n: number, percent = false) =>
  (n > 0 ? '+' : '') + fmt(n, percent ? 2 : 0) + (percent ? ' %' : '')

function series(data: Data) {
  const byCode = new Map(data.places.map(r => [r.code + r.year, r.population]))
  return data.places.filter(r => r.year === 2024).map(row => {
    const pop = years.map(y => byCode.get(row.code + y)!)
    const gain = pop[2] - pop[0]
    const first = pop[1] - pop[0], last = pop[2] - pop[1]
    const trend = !first || !last ? 4 : first > 0 ? (last > 0 ? 0 : 3) : (last > 0 ? 2 : 1)
    return { ...row, pop, gain, rate: 100 * gain / pop[0], trend }
  }).sort((a,b) => a.name.localeCompare(b.name, 'fr'))
}
type Units = ReturnType<typeof series>
type Props = { context: Context; units: Units }

function Ranking({ context, units, preview = false, choose }: Props & { preview?: boolean; choose: (year:number)=>void }) {
  const [measure, setMeasure] = useState(preview ? 1 : 0)
  const [without, exclude] = useState(false)
  const [playing, play] = useState(false)
  const {year, code, select} = context
  const pct = measure >= 3
  const direction = measure === 2 || measure === 4 ? -1 : 1
  const idx = years.indexOf(year)
  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (idx === years.length - 1) play(false)
      else choose(years[idx+1])
    }, 1800)
    return () => clearTimeout(timer)
  }, [playing, idx, choose])
  const rows = units.filter(u => !without || u.name !== 'Settat')
    .map(u=>({ ...u, value: pct ? u.rate : measure ? u.gain : u.pop[idx] }))
    .filter(u => u.value * direction > 0)
    .sort((a,b)=>direction*(b.value-a.value)).slice(0,preview ? 5 : 10)
  return <div className="dm-rank">
    {!preview && <div className="dm-tools">
      <select aria-label="Classement" value={measure} onChange={e=>{play(false);setMeasure(+e.target.value)}}>
        {['Population · '+year, 'Gains · habitants', 'Pertes · habitants', 'Hausses · %', 'Baisses · %'].map((name,i)=>
          <option key={i} value={i}>{name}</option>)}
      </select>
      <button aria-pressed={without} onClick={()=>exclude(!without)}>Sans Settat</button>
      {!measure && <button aria-label={playing?'Pause':'Lire les recensements'} onClick={()=>{
        if (!playing && year === 2024) choose(2004)
        play(!playing)
      }}>{playing?<Pause/>:<Play/>}</button>}
      <small>{measure ? '2004 → 2024' : 'Habitants'}</small>
    </div>}
    <div className="dm-list">
      {rows.map((u,i)=><button className="dm-row" key={u.code} aria-pressed={u.code===code}
        onClick={()=>select(code===u.code?'':u.code)}>
        <small>{String(i+1).padStart(2,'0')}</small><span>{u.name}</span>
        <i><b style={{width: 100*u.value/rows[0].value+'%', background:u.value<0?'#ff927f':colors[i?1:0]}}/></i>
        <strong>{measure?signed(u.value,pct):fmt(u.value)}</strong>
      </button>)}
    </div>
  </div>
}

function Breakdown({units}: {units:Units}) {
  const [volume,setVolume] = useState(false)
  const circles = [...new Set(units.map(u=>u.circle).filter(Boolean))]
  const groups: [string,Units][] = [
    ['Communes urbaines',units.filter(u=>u.kind==='commune_urbaine')],
    ['Centres urbains',units.filter(u=>u.kind==='centre_urbain')],
    ['Communes rurales',units.filter(u=>u.kind==='commune_rurale')],
  ]
  for (const circle of circles) groups.push([circle!,units.filter(u=>u.circle===circle)])
  const rows = groups.map(([label,rows])=>{
    const pop=years.map((_,i)=>rows.reduce((sum,u)=>sum+u.pop[i],0))
    return {label,pop,rate:100*(pop[2]/pop[0]-1)}
  })
  const max=Math.max(...rows.map(r=>Math.abs(r.rate)))
  return <div className="dm-pair">
    <div>
      <h3>Population par territoire <button onClick={()=>setVolume(!volume)}>{volume?'Variation (%)':'Effectifs'}</button></h3>
      <table><thead><tr><th>Catégorie ou cercle rural</th>
        {volume?years.map(y=><th key={y}>{y}</th>):<th colSpan={2}>2004 → 2024</th>}</tr></thead>
        <tbody>{rows.map(r=><tr key={r.label}><td>{r.label}</td>
          {volume?r.pop.map((n,i)=><td key={i}>{fmt(n)}</td>):<>
            <td style={{width:'27%'}}><i><b style={{width:100*Math.abs(r.rate)/max+'%',background:r.rate<0?'#ff927f':'var(--cyan)'}}/></i></td>
            <td className={r.rate<0?'dm-down':'dm-up'}>{signed(r.rate,true)}</td></>}</tr>)}</tbody></table>
    </div>
    <div>
      <h3>Bilan des 49 unités</h3>
      <div className="dm-legend"><span>Hausse</span><span className="negative">Baisse</span></div>
      {[[0,1],[1,2],[0,2]].map(([a,b])=>{
        const up=units.filter(u=>u.pop[b]>u.pop[a]).length
        const down=units.filter(u=>u.pop[b]<u.pop[a]).length
        return <div className="dm-split" key={a+':'+b}>
          <span>{years[a]} – {years[b]}</span><strong>{up} en hausse · {down} en baisse</strong>
          <i style={{background:'#ff927f'}}><b style={{width:100*up/units.length+'%'}}/></i>
        </div>
      })}
      <p>Les cinq cercles détaillent les communes rurales. Les centres urbains sont comptés séparément.</p>
    </div>
  </div>
}

function Compare({context,units}:Props) {
  const [indexed,index] = useState(false)
  const [others,setOthers] = useState(['Ben Ahmed','El Borouj','Sidi Hajjaj'])
  const first = units.find(u=>u.code===context.code) ?? units.find(u=>u.name==='Settat')!
  const fallback = ['Settat','Ben Ahmed','El Borouj','Sidi Hajjaj'].find(name=>!others.includes(name))!
  const rows = [first, ...others.map(name=>units.find(u=>u.name===(name===first.name?fallback:name))!)]
  const points = rows.map(u=>u.pop.map(v=>indexed?100*v/u.pop[0]:v))
  const min = indexed ? Math.floor(Math.min(...points.flat())/10)*10-5 : 0
  const peak = Math.max(...points.flat())
  const step = indexed ? 5 : 10 ** (Math.floor(Math.log10(peak)) - 1)
  const max = min + 3 * step * Math.ceil((peak-min)/(3*step))
  const x=(i:number)=>65+150*i
  const y=(n:number)=>155-(n-min)/(max-min)*135
  return <div className="dm-pair">
    <div>
      <h3>{indexed?'Indice · 2004 = 100':'Population · habitants'}
        <button onClick={()=>index(!indexed)} aria-pressed={indexed}>{indexed?'Effectifs':'Base 100'}</button></h3>
      <svg className="dm-lines" viewBox="0 0 400 185" role="img" aria-label="Trajectoires aux trois recensements">
        {[0,1,2,3].map(i=>{
          const v=min+(max-min)*i/3
          return <g key={i}><path d={'M65 '+y(v)+'h300'} stroke="var(--line)"/><text x={0} y={y(v)+4}>{fmt(v)}</text></g>
        })}
        {years.map((yr,i)=><text key={yr} x={x(i)} y={178} textAnchor="middle" fill={context.year===yr?'var(--cyan)':'currentColor'}>{yr}</text>)}
        {points.map((vs,i)=><g key={i} stroke={colors[i]} strokeWidth="2.5">
          <polyline fill="none" points={vs.map((v,j)=>x(j)+','+y(v)).join(' ')}/>
          {vs.map((v,j)=><circle key={j} cx={x(j)} cy={y(v)} r={years[j]===context.year?5:3} fill="var(--panel)">
            <title>{rows[i].name} · {years[j]} · {fmt(v,indexed?1:0)}</title></circle>)}
        </g>)}
      </svg>
    </div>
    <div><h3>Comparer les unités</h3>
      <table><thead><tr><th>Territoire</th>{years.map(y=><th key={y}>{y}</th>)}</tr></thead>
      <tbody>{rows.map((row,i)=><tr key={i}><td>
        <select style={{borderLeft:'3px solid '+colors[i]}} aria-label={'Unité '+(i+1)} value={row.name}
          onChange={e=>i?setOthers(rows.slice(1).map((u,k)=>k===i-1?e.target.value:u.name)):context.select(units.find(u=>u.name===e.target.value)!.code)}>
          {units.map(u=><option key={u.code} disabled={u!==row&&rows.includes(u)}>{u.name}</option>)}
        </select></td>{points[i].map((v,j)=><td key={j}>{fmt(v,indexed?1:0)}</td>)}</tr>)}</tbody></table>
      <p>Le premier territoire suit la carte. La base 100 compare les rythmes de croissance depuis 2004.</p>
    </div>
  </div>
}

function Directory({units,context}:Props) {
  const [q,search] = useState('')
  const [filter,setFilter] = useState(-1)
  const [sort,order] = useState(0)
  const idx=years.indexOf(context.year)
  const rows=units.filter(u=>(filter<0||u.trend===filter)&&u.name.toLowerCase().includes(q.trim().toLowerCase()))
  if(sort!==3) rows.sort((a,b)=>sort===0?b.pop[idx]-a.pop[idx]:sort===1?b.gain-a.gain:b.rate-a.rate)
  return <>
    <div className="dm-tools">
      <input type="search" placeholder="Rechercher une unité" aria-label="Rechercher une unité" value={q} onChange={e=>search(e.target.value)}/>
      <select aria-label="Trajectoire" value={filter} onChange={e=>setFilter(+e.target.value)}>
        <option value={-1}>Toutes les trajectoires</option>
        {trends.map((t,i)=>units.some(u=>u.trend===i)&&<option key={i} value={i}>{t}</option>)}
      </select>
      <select aria-label="Trier les unités" value={sort} onChange={e=>order(+e.target.value)}>
        {['Population '+context.year,'Gain en habitants','Variation en %','Nom'].map((s,i)=><option key={s} value={i}>{s}</option>)}
      </select>
      <small>{rows.length} / 49</small>
    </div>
    <table><thead><tr><th>Unité</th>{years.map(y=><th key={y} className={y===context.year?'dm-up':''}>{y}</th>)}
      <th>Écart sur 20 ans</th><th>Variation</th><th>Ménages 2024</th><th>Trajectoire</th></tr></thead>
      <tbody>{rows.map(u=><tr key={u.code}><td><button aria-pressed={context.code===u.code} onClick={()=>context.select(u.code)}>{u.name}</button></td>
        {u.pop.map((n,i)=><td key={i}>{fmt(n)}</td>)}<td>{signed(u.gain)}</td>
        <td className={u.gain<0?'dm-down':'dm-up'}>{signed(u.rate,true)}</td><td>{fmt(u.households!)}</td><td>{trends[u.trend]}</td>
      </tr>)}</tbody></table>
    {!rows.length&&<p>Aucune unité ne correspond à ces critères.</p>}
  </>
}

export function Demography({context,choose,open}:{context:Context;choose:(year:number)=>void;open:(mode:number)=>void}) {
  const {data,year,code}=context
  const units=useMemo(()=>series(data),[data])
  const [tab,switchTab]=useState(0)
  const [large,enlarge]=useState(false)
  const selected=units.find(u=>u.code===code)
  const totals=years.map((y,i)=>selected?selected.pop[i]:values(data,y)[0])
  const city=units.find(u=>u.name==='Settat')!
  const share=100*city.gain/(values(data,2024)[0]-values(data,2004)[0])
  return <div className={'dm'+(large?' dm-large':'')}>
    <div className="dm-head">
      <div className="dm-tabs">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>switchTab(i)}>{t}</button>)}</div>
      <button aria-label="Sources démographiques" title="Sources et limites" onClick={()=>open(7)}><Info/></button>
      <button aria-label={large?'Revoir la carte':'Agrandir les graphiques'} title={large?'Revoir la carte':'Agrandir les graphiques'} onClick={()=>enlarge(!large)}>{large?<Minimize2/>:<Maximize2/>}</button>
    </div>
    <div className="dm-body" key={tab}>
      {tab===0 && <div className="dm-pair">
        <div>
          <h3>{selected?.name??'Population provinciale'} <small>Habitants</small></h3>
          <div className="dm-legend">{selected?<button onClick={()=>context.select('')}>Revenir à la province</button>:<><span>Urbain</span><span>Rural</span></>}</div>
          {years.map((y,i)=>{
            const urban=values(data,y,'Urbain')[0]
            return <button className="dm-census" key={y} aria-pressed={year===y} onClick={()=>choose(y)}>
              <span>{y}</span>
              <i style={{width:100*totals[i]/Math.max(...totals)+'%'}} title={selected?selected.name:'Urbain '+fmt(urban)+' · Rural '+fmt(totals[i]-urban)}>
                <b style={{width:selected?'100%':100*urban/totals[i]+'%'}}/>
              </i><strong>{fmt(totals[i])}</strong>
            </button>
          })}
          <p>{selected?'Variation sur vingt ans · '+signed(selected.gain)+' hab. ('+signed(selected.rate,true)+')':
            'Part urbaine en '+year+' · '+fmt(100*values(data,year,'Urbain')[0]/values(data,year)[0],2)+' %'}</p>
        </div>
        <div>
          <h3>Gains · 2004–2024 <button onClick={()=>switchTab(2)}>Classements <ArrowRight/></button></h3>
          <Ranking context={context} units={units} preview choose={choose}/>
          <p>La ville de Settat représente {fmt(share,2)} % du gain net provincial.</p>
        </div>
      </div>}
      {tab===1&&<Breakdown units={units}/>}
      {tab===2&&<Ranking context={context} units={units} choose={choose}/>}
      {tab===3&&<Compare context={context} units={units}/>}
      {tab===4&&<Directory context={context} units={units}/>}
    </div>
  </div>
}
