import { useState } from 'react'
import { ArrowRight, ArrowLeftRight } from 'lucide-react'
import { ChartPanel } from './ChartPanel'
import './temporal.css'
import { areas, fmt, values, years } from './data'
import type { Context } from './atlas'
import './temporal.css'

const tabs = ['Périodes', 'Territoires', 'Classements', 'Milieux', 'Services']
const periods = [[2004, 2014], [2014, 2024], [2004, 2024]]
export function comparisonPeriod(year: number, long: boolean) {
  if (year === 2014) return periods[0]
  if (long) return periods[2]
  return year === 2004 ? periods[0] : periods[1]
}
const services = ['Électricité', 'Eau courante', 'Réseau public', 'Fosse septique']
const signed = (n: number, digits = 0) => (n > 0 ? '+' : '') + fmt(n, digits)
const percent = (a: number, b: number) => 100 * (b / a - 1)
const tone = (n: number) => n < 0 ? 'var(--loss)' : 'var(--cyan)'

type Props = {
  context: Context
  period: number[]
  choose: (year: number, long: boolean) => void
  open: (mode: number) => void
}
type Period = { start: number; end: number }
type Pair = { label: string; a: number; b: number }

function TwinBars({ rows, start, end, rate = false, digits = 0 }: Period & {
  rows: Pair[]; rate?: boolean; digits?: number
}) {
  const max = rate ? 100 : Math.max(...rows.flatMap(row => [row.a, row.b]))
  return <div className="time-bars">
    <div className="dm-legend"><span>{start}</span><span>{end}</span></div>
    {rows.map(({ label, a, b }) => (
      <div key={label}>
        <div className="time-title">
          <span>{label}</span>
          <strong style={{color: tone(b-a)}}>
            {rate ? signed(b-a,1)+' pts' : signed(percent(a,b),1)+' %'}
          </strong>
        </div>
        {[a,b].map((n,i) => <div className="time-bar" key={i}>
          <i><b style={{width: 100*n/max+'%'}} /></i>
          <span>{fmt(n,digits)}{rate && ' %'}</span>
        </div>)}
      </div>
    ))}
  </div>
}

function Changes({ rows, pct = false, points = false, decimals = 0 }: {
  rows: Pair[]; pct?: boolean; points?: boolean; decimals?: number
}) {
  const diffs = rows.map(({a,b}) => pct ? percent(a,b) : b-a)
  const max = Math.max(1, ...diffs.map(Math.abs))
  return <div className="time-deltas">
    {rows.map(({label},i) => {
      const n = diffs[i]
      return <div key={label} className="time-delta">
        <span>{label}</span>
        <i><b style={{left: 50 + Math.min(0, n)*50/max+'%', width: 50*Math.abs(n)/max+'%', background:tone(n)}} /></i>
        <strong style={{color:tone(n)}}>{signed(n, pct || points ? 1 : decimals)}{pct ? ' %' : points ? ' pts' : ''}</strong>
      </div>
    })}
  </div>
}

type Detail = Period & { context: Context }
function Overview({context, start, end}: Detail) {
  const {data, code, metric} = context
  const selected = data.places.find(p=>p.code===code && p.year===start)
  const local = selected && metric === 0
  const fields = local ? [0] : [0,1]
  const entries = fields.map(i => ({
    label: i ? 'Ménages' : 'Habitants',
    a: local ? selected.population : values(data,start)[i],
    b: local ? data.places.find(p=>p.code===code && p.year===end)!.population : values(data,end)[i],
  }))
  const changes = areas.map(label=>({label,a:values(data,start,label)[metric],b:values(data,end,label)[metric]}))
  return <div className="dm-pair">
    <div>
      <h3>{local ? selected.name : 'Province de Settat'}<small>Variation en %</small></h3>
      <TwinBars rows={entries} start={start} end={end}/>
      {selected && <p>Les ménages par unité ne sont publiés qu’en 2024. {local ? 'Les effectifs locaux concernent la population légale.' : 'Les deux graphiques portent sur les agrégats provinciaux.'}</p>}
    </div>
    <div>
      <h3>Variation nette <small>{metric ? 'Ménages' : 'Habitants'}</small></h3>
      <Changes rows={changes} />
      <p>Le total provincial réunit les milieux urbain et rural. Choisissez Population ou Ménages sur la carte pour changer l’indicateur.</p>
    </div>
  </div>
}

function Territories({context,start,end}: Detail) {
  const {data,code,select,metric}=context
  const places=data.places.filter(p=>p.year===2024).sort((a,b)=>a.name.localeCompare(b.name,'fr'))
  const [second, setSecond] = useState(code ? '' : 'SET_005')
  const [relative, setRelative] = useState(false)
  const other = second === code ? (code ? '' : 'SET_005') : second
  const choices = [{code:'',name:'Province de Settat'},...places]
  const pair = [code, other].map(key => {
    const counts = years.map(y=>key ? data.places.find(p=>p.code===key && p.year===y)!.population : values(data,y)[0])
    const a = counts[years.indexOf(start)]
    const b = counts[years.indexOf(end)]
    return {
      label:choices.find(p=>p.code===key)!.name, a, b, counts,
      households:key ? places.find(p=>p.code===key)!.households! : values(data,2024)[1],
    }
  })
  const plot = pair.map(row => row.counts.map(n=>relative ? 100*n/row.a : n))
  const min = relative ? Math.floor(Math.min(...plot.flat())/10)*10-5 : 0
  const max = Math.max(...plot.flat())
  const x = (i:number) => 49 + i*150
  const y = (n:number) => 105 - 88*(n-min)/(max-min)
  return <div className="dm-pair">
    <div>
      <div className="time-choices">
        {[code,other].map((value,i)=><select key={i} value={value}
          aria-label={i?'Territoire B':'Territoire A'}
          onChange={e=>{
            if (i) setSecond(e.target.value)
            else {
              if (e.target.value === other) setSecond(code)
              select(e.target.value)
            }
          }}>
          {choices.map(p=><option key={p.code} disabled={i===1 && p.code===code} value={p.code}>{p.name}</option>)}
        </select>)}
        <button aria-label="Permuter les territoires" onClick={()=>{setSecond(code);select(other)}}><ArrowLeftRight/></button>
      </div>
      <svg className="time-lines" viewBox="0 0 400 136" aria-label="Population aux trois recensements" role="img">
        <rect x={x(years.indexOf(start))-10} y={3} width={20+x(years.indexOf(end))-x(years.indexOf(start))} height={115} rx={6} fill="var(--cyan)" opacity={0.07} />
        {years.map((yr,i)=><g key={yr}>
          <path d={'M'+x(i)+' 10v100'} stroke="var(--line)" />
          <text x={x(i)} y="131" fill={yr===start||yr===end?'currentColor':'var(--muted)'}>{yr}</text>
        </g>)}
        {plot.map((row,k)=><g key={k} fill={k?'var(--purple)':'var(--cyan)'}>
          <polyline fill="none" stroke={k?'var(--purple)':'var(--cyan)'} strokeWidth="2.4"
            points={row.map((v,i)=>x(i)+','+y(v)).join(' ')} />
          {row.map((v,i)=><g key={i}>
            <circle cx={x(i)} cy={y(v)} r="4"><title>{pair[k].label+' · '+years[i]+' · '+fmt(v,relative?1:0)}</title></circle>
            <text x={x(i)} y={y(v)+(v>plot[1-k][i] || (!k && v===plot[1-k][i])?-8:14)}>{fmt(v,relative?1:0)}</text>
          </g>)}
        </g>)}
      </svg>
    </div>
    <div>
      <h3>Population <button aria-pressed={relative} onClick={()=>setRelative(!relative)}>{relative?'Effectifs':'Base 100 en '+start}</button></h3>
      <table><thead><tr><th>Unité</th><th>{start}</th><th>{end}</th><th>Écart</th><th>Variation</th></tr></thead>
        <tbody>{pair.map((p,i)=><tr key={i}><td style={{color:i?'var(--purple)':'var(--cyan)'}}>{p.label}</td>
          <td>{fmt(p.a)}</td><td>{fmt(p.b)}</td><td>{signed(p.b-p.a)}</td><td>{signed(percent(p.a,p.b),1)} %</td></tr>)}</tbody>
      </table>
      <p>{metric ? 'Ménages en 2024 uniquement · '+pair.map(p=>p.label+' '+fmt(p.households)).join(' / ')+'. ' : ''}
        Le premier territoire suit la carte. Les périmètres historiques restent à vérifier.</p>
    </div>
  </div>
}

function Ranking({context, start, end}: Detail) {
  const {data,code,select}=context
  const [pct, setPct] = useState(false)
  const [loss, setLoss] = useState(false)
  const [category,setCategory] = useState('')
  const rows=data.places.filter(p=>p.year===start&&(!category||category===p.kind)).map(p=>{
    const b=data.places.find(q=>q.code===p.code&&q.year===end)!.population
    return {...p, b, diff:pct?percent(p.population,b):b-p.population}
  }).sort((a,b)=>(loss?-1:1)*(b.diff-a.diff))
  const max=Math.max(1,...rows.map(r=>Math.abs(r.diff)))
  return <>
    <div className="dm-tools">
      <select aria-label="Catégorie comparée" value={category} onChange={e=>setCategory(e.target.value)}>
        <option value="">Toutes les unités</option>
        <option value="commune_urbaine">Communes urbaines</option>
        <option value="commune_rurale">Communes rurales</option>
        <option value="centre_urbain">Centres urbains</option>
      </select>
      <button onClick={()=>setLoss(!loss)}>{loss?'Pertes en premier':'Gains en premier'}</button>
      <button aria-pressed={pct} onClick={()=>setPct(!pct)}>{pct?'Variation en %':'Écart en habitants'}</button>
      <small>{rows.filter(r=>r.diff>0).length} en hausse · {rows.filter(r=>r.diff<0).length} en baisse</small>
    </div>
    <div className="time-ranks">
      {rows.map(r=><button key={r.code} aria-pressed={r.code===code} onClick={()=>select(r.code===code?'':r.code)}
        title={r.name+' · '+fmt(r.population)+' → '+fmt(r.b)+' habitants'}>
        <span>{r.name}</span>
        <i><b style={{width:100*Math.abs(r.diff)/max+'%',background:tone(r.diff)}}/></i>
        <strong style={{color:tone(r.diff)}}>{signed(r.diff,pct?2:0)}{pct?' %':''}</strong>
      </button>)}
    </div>
  </>
}

function Areas({context,start,end}: Detail) {
  const [field,setField] = useState(0)
  const rows = areas.slice(1).map(label=>({
    label, a:values(context.data,start,label)[field], b:values(context.data,end,label)[field],
  }))
  const total = [start,end].map(y=>values(context.data,y)[field])
  const size=field===2
  const left=rows[0]
  return <div className="dm-pair">
    <div>
      <h3>Urbain et rural
        <select aria-label="Indicateur par milieu" value={field} onChange={e=>setField(+e.target.value)}>
          {['Habitants','Ménages','Taille moyenne'].map((label,i)=><option key={i} value={i}>{label}</option>)}
        </select>
      </h3>
      <TwinBars rows={rows} start={start} end={end} digits={size?1:0}/>
    </div>
    <div>
      <h3>{size?'Écart urbain − rural':'Part du milieu urbain'} <small>{size?'Personnes par ménage':'% du total provincial'}</small></h3>
      {size ? <Changes rows={[{label:String(start),a:rows[1].a,b:left.a},{label:String(end),a:rows[1].b,b:left.b}]} decimals={1}/> :
        [left.a,left.b].map((v,i)=>{
          const share=100*v/total[i]
          return <div key={i} className="dm-split"><span>{i?end:start}</span>
            <strong>{fmt(share,1)} % urbain · {fmt(100-share,1)} % rural</strong>
            <i style={{background:'var(--purple)'}}><b style={{width:share+'%'}}/></i></div>
        })}
      <p>{size?'Les tailles moyennes sont les valeurs publiées pour chaque milieu.':
        'Variation de la part urbaine · '+signed(100*(left.b/total[1]-left.a/total[0]),2)+' points.'}</p>
    </div>
  </div>
}

function Services({context,start,end}: Detail) {
  const [area, setArea] = useState('Province')
  const rows = services.map((label,i)=>({
    label,a:values(context.data,start,area)[i+3], b:values(context.data,end,area)[i+3],
  }))
  return <div className="dm-pair">
    <div>
      <h3>Part des ménages
        <select aria-label="Milieu des services" value={area} onChange={e=>setArea(e.target.value)}>
          {areas.map(a=><option key={a}>{a}</option>)}
        </select>
      </h3>
      <table><thead><tr><th>Service</th><th>{start}</th><th>{end}</th></tr></thead>
        <tbody>{rows.map(r=><tr key={r.label}><td>{r.label}</td><td>{fmt(r.a,1)} %</td><td>{fmt(r.b,1)} %</td></tr>)}</tbody>
      </table>
    </div>
    <div><h3>Évolution de l’accès <small>Points de pourcentage</small></h3>
      <Changes rows={rows} points/>
      <p>Réseau public et fosse septique décrivent deux modes d’assainissement distincts.</p>
    </div>
  </div>
}

const views = [Overview, Territories, Ranking, Areas, Services]
export function Temporal({context, period, choose, open}: Props) {
  const [tab, switchTab] = useState(0)
  const [start,end]=period
  const Content=views[tab]
  return <ChartPanel tabs={tabs} tab={tab} switchTab={switchTab} open={open}>
    <div className="time-period" role="group" aria-label="Période de comparaison">
      {periods.map(([a,b],i)=><button key={i} aria-pressed={a===start&&b===end}
        aria-label={a+' à '+b} onClick={()=>choose(b,i===2)}>
        {a}<ArrowRight/>{b}
      </button>)}
      <small>{['Bilan','Population','Population','Province','Logement'][tab]} · {end-start} ans</small>
    </div>
    <Content start={start} end={end} context={context} />
  </ChartPanel>
}
