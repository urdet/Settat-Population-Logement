import { useState } from 'react'
import { fmt, years, values, growth, ageShares, type Data } from './data'
export function Years({
  year,
  change,
  options = years,
}: {
  year: number
  change: (year: number) => void
  options?: number[]
}) {
  return (
    <div className="years" role="group" aria-label="Année du recensement">
      {options.map((option) => (
        <button key={option} aria-pressed={option === year} onClick={() => change(option)}>
          {option}
        </button>
      ))}
    </div>
  )
}

export function Bars({
  rows,
  max,
  digits = 0,
}: {
  rows: [string, number][]
  max: number
  digits?: number
}) {
  return (
    <div className="bars">
      {rows.map(([title, value]) => (
        <div className="bar" key={title}>
          <div>
            {title}
            <b>{fmt(value, digits)}</b>
          </div>
          <div className="track">
            <div style={{ width: `${(100 * value) / max}%` }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export function Pyramid({ data }: { data: Data }) {
  const [year, change] = useState(2014)
  const [selected, select] = useState('0-4')
  const rows = data.pyramid.filter((row) => row.year === year)
  const current = rows.find((row) => row.group === selected)!
  const limit = Math.ceil(
    Math.max(...data.pyramid.map((row) => (100 * Math.max(row.male, row.female)) / row.total)),
  )
  return (
    <details className="pyramid">
      <summary>Pyramides des âges · 2004 et 2014</summary>
      <Years year={year} change={change} options={years.slice(0, 2)} />
      <p>
        En % des {fmt(current.total)} personnes dont l’âge est déclaré. De 0 au centre à {limit} % de
        chaque côté. Sélectionnez une tranche pour lire les effectifs.
      </p>
      <div className="sexes">
        <span>Hommes</span>
        <span>Femmes</span>
      </div>
      {rows.map((row) => (
        <button
          className="pair"
          key={row.group}
          aria-pressed={row.group === selected}
          onClick={() => select(row.group)}
          onFocus={() => select(row.group)}
          onPointerEnter={() => select(row.group)}
          aria-label={`${row.group} ans : ${row.male} hommes, ${row.female} femmes`}
        >
          <span style={{ width: `${(10000 * row.male) / row.total / limit}%` }} />
          {row.group}
          <span style={{ width: `${(10000 * row.female) / row.total / limit}%` }} />
        </button>
      ))}
      <p aria-live="polite">
        {selected} ans · {fmt(current.male)} hommes ({fmt((current.male / current.total) * 100, 2)} %) et{' '}
        {fmt(current.female)} femmes ({fmt((current.female / current.total) * 100, 2)} %).
      </p>
      <cite>HCP · RGPH · Carnet 04 · hors âges non déclarés</cite>
    </details>
  )
}

export function narrative(data: Data) {
  const start = values(data, 2004),
    middle = values(data, 2014),
    end = values(data, 2024)
  const rural = values(data, 2024, 'Rural'),
    prior = values(data, 2014, 'Rural')
  return [
    {
      title: 'Le paradoxe de Settat',
      mode: 0,
      year: 2024,
      duration: 60,
      text:
        'Entre 2004 et 2024, la population gagne ' +
        growth(start[0], end[0]) +
        ' %, mais les ménages progressent de ' +
        growth(start[1], end[1]) +
        ' %. Pourquoi compter les personnes ne suffit-il pas ?',
    },
    {
      title: 'La croissance ralentit',
      mode: 1,
      year: 2014,
      duration: 65,
      text:
        'La province gagne ' +
        fmt(middle[0] - start[0]) +
        ' habitants de 2004 à 2014, puis ' +
        fmt(end[0] - middle[0]) +
        ' sur la décennie suivante. Il ne s’agit pas d’une série annuelle.',
    },
    {
      title: 'Le poids des générations',
      mode: 2,
      year: 2024,
      duration: 65,
      text:
        'Les 60 ans et plus passent de ' +
        fmt(ageShares(data, 2014)[2], 1) +
        ' % à ' +
        fmt(ageShares(data, 2024)[2], 1) +
        ' % en dix ans. Aucun croisement par âge et sexe n’est disponible en 2024.',
    },
    {
      title: 'Des ménages plus petits',
      mode: 3,
      metric: 1,
      year: 2024,
      duration: 85,
      text:
        'La taille moyenne provinciale passe de ' +
        fmt(start[2], 1) +
        ' à ' +
        fmt(end[2], 1) +
        ' personnes. Depuis 2014, les campagnes perdent ' +
        fmt(prior[0] - rural[0]) +
        ' habitants et gagnent ' +
        fmt(rural[1] - prior[1]) +
        ' ménages.',
    },
    {
      title: 'Habiter Settat',
      mode: 4,
      metric: 4,
      year: 2024,
      duration: 75,
      text:
        'En campagne, ' +
        fmt(rural[3], 1) +
        ' % des ménages ont l’électricité, mais seulement ' +
        fmt(rural[4], 1) +
        ' % ont l’eau courante, contre ' +
        fmt(values(data, 2024, 'Urbain')[4], 1) +
        ' % en ville.',
    },
    {
      title: 'Ville et province',
      mode: 1,
      year: 2024,
      code: 'SET_005',
      duration: 65,
      text: 'La commune de Settat est une partie de la province. Les unités n’ont pas toutes la même taille. Les centres statistiques restent distincts et les périmètres historiques ne sont pas harmonisés.',
    },
    {
      title: 'Compter, situer, vérifier',
      mode: 5,
      year: 2024,
      duration: 65,
      text: 'Suivre les ménages et leurs services complète le bilan démographique. Trois recensements ne suffisent ni à identifier les causes des changements ni à chiffrer un déficit de logements.',
    },
  ]
}
