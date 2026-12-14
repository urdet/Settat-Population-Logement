import { useEffect, useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { areas, fmt, labels, units, years } from './data'
import { Bars } from './Story'
import type { Context } from './atlas'

const kinds = {
  commune_urbaine: 'Commune urbaine',
  commune_rurale: 'Commune rurale',
  centre_urbain: 'Centre statistique',
}
const any = 'Tous'
function Filter({
  title,
  value,
  options,
  change,
}: {
  title: string
  value: string
  options: string[]
  change: (value: string) => void
}) {
  return (
    <label>
      {title}
      <select aria-label={title} value={value} onChange={(event) => change(event.target.value)}>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </label>
  )
}
export function Explorer({
  context,
  change,
}: {
  context: Context
  change: (metric: number, year: number, code: string) => void
}) {
  const { data, metric, year, code } = context
  const [area, setArea] = useState(() => {
    const value = new URLSearchParams(location.search).get('milieu') ?? any
    return !code && metric < 7 && [...areas, ...(metric < 2 ? Object.values(kinds) : [])].includes(value)
      ? value
      : any
  })
  const [search, setSearch] = useState(() => new URLSearchParams(location.search).get('recherche') ?? '')
  useEffect(() => {
    const url = new URL(location.href)
    if (area === any) url.searchParams.delete('milieu')
    else url.searchParams.set('milieu', area)
    if (!search) url.searchParams.delete('recherche')
    else url.searchParams.set('recherche', search)
    history.replaceState(null, '', url)
  }, [area, search])
  const place = data.places.find((row) => row.code === code && row.year === year)?.name ?? any
  const age = metric >= 7,
    local = metric < 2
  const places = data.places
    .filter((row) => row.year === year && (area === any || area === kinds[row.kind]))
    .sort((first, second) => first.name.localeCompare(second.name, 'fr'))
  const rows = age
    ? data.ages
        .filter((row) => row.year === year && row.group === ['0-14', '15-59', '60+'][metric - 7])
        .map((row) => ({
          name: 'Province',
          kind: 'Part publiée',
          value: row.share,
          source: row.link,
          code: row.group,
        }))
    : [
        ...data.series
          .filter((row) => row.year === year && (area === any || area === row.area) && place === any)
          .map((row) => ({
            name: row.area,
            kind: 'Agrégat',
            value: row.values[metric],
            source: row.links[metric],
            code: row.codes[metric],
          })),
        ...(local
          ? places
              .filter((row) => place === any || place === row.name)
              .map((row) => ({
                name: row.name,
                kind: kinds[row.kind],
                value: metric ? row.households : row.population,
                source: row.link,
                code: row.code,
              }))
          : []),
      ]
  const results = rows
    .filter((row) =>
      `${row.name} ${row.code} ${row.kind}`.toLowerCase().includes(search.trim().toLowerCase()),
    )
    .sort((first, second) => (second.value ?? -1) - (first.value ?? -1))
  const visible = results.filter(
    (row) => row.kind !== 'Agrégat' && row.value !== null && (!local || place !== any || area !== any),
  )
  const chart = (
    visible.length ? visible : results.filter((row) => row.value !== null && row.kind === 'Agrégat')
  ).slice(0, 5)
  const digits = metric < 2 ? 0 : 1
  const columns = [
    'Année',
    'Unité territoriale',
    'Type',
    'Indicateur',
    'Valeur',
    'Unité',
    'Référence',
    'Source',
  ]
  const csv = [
    columns,
    ...results.map((row) => [
      year,
      row.name,
      row.kind,
      labels[metric],
      row.value === null ? '' : String(row.value).replace('.', ','),
      units[metric],
      row.code,
      data.sources[row.source],
    ]),
  ]
    .map((row) => row.map((value) => '"' + String(value).replaceAll('"', '""') + '"').join(';'))
    .join('\r\n')
  return (
    <section id="explorer" className="block">
      <small>Accès aux séries</small>
      <h2>Explorer les données</h2>
      <div className="filters">
        <Filter
          title="Indicateur"
          value={labels[metric]}
          options={labels}
          change={(label) => {
            const next = labels.indexOf(label)
            setArea(any)
            setSearch('')
            change(next, next >= 7 && year === 2004 ? 2014 : year, next < 2 ? code : '')
          }}
        />
        <Filter
          title="Année"
          value={String(year)}
          options={years.slice(age ? 1 : 0).map(String)}
          change={(value) => change(metric, +value, code)}
        />
        {!age && (
          <Filter
            title="Milieu ou catégorie"
            value={area}
            options={[any, ...areas, ...(local ? Object.values(kinds) : [])]}
            change={(value) => {
              setArea(value)
              change(metric, year, '')
            }}
          />
        )}
        {local && places.length > 0 && (
          <Filter
            title="Territoire"
            value={place}
            options={[any, ...places.map((row) => row.name)]}
            change={(value) =>
              change(metric, year, places.find((row) => row.name === value)?.code ?? '')
            }
          />
        )}
        <label>
          Rechercher
          <input
            placeholder="Nom ou identifiant"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>
      <div className="tools">
        <button
          onClick={() => {
            setArea(any)
            setSearch('')
            change(0, 2024, '')
          }}
        >
          <RotateCcw size={16} /> Réinitialiser
        </button>
        {results.length > 0 && (
          <a
            download={`settat-${year}.csv`}
            href={'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFF' + csv)}
          >
            <Download size={17} /> Télécharger le CSV
          </a>
        )}
      </div>
      {local && (
        <p>
          Les milieux sont des agrégats officiels, distincts des catégories locales. Ne pas additionner
          les lignes ni supposer de périmètres constants. Les ménages par unité ne sont disponibles qu’en
          2024.
        </p>
      )}
      {age && <p>Parts provinciales disponibles en 2014 et 2024 seulement.</p>}
      <div className="compare">
        <div>
          <h3>
            {labels[metric]} · {year}
          </h3>
          <cite>
            {visible.length > 5
              ? 'Cinq premières unités locales'
              : visible.length && local
                ? 'Unités locales'
                : 'Sélection'}{' '}
            · {units[metric]}
          </cite>
          {chart.length ? (
            <Bars
              rows={chart.map((row) => [row.name, row.value!])}
              max={metric >= 3 ? 100 : Math.max(1, ...chart.map((row) => row.value!))}
              digits={digits}
            />
          ) : (
            <p>
              {results.length
                ? results.some((row) => row.value !== null)
                  ? 'Choisissez une catégorie pour comparer les unités locales.'
                  : 'Valeurs non disponibles pour cette sélection.'
                : 'Aucun résultat. Modifiez vos filtres.'}
            </p>
          )}
        </div>
        <div className="table" tabIndex={0}>
          <table>
            <caption aria-live="polite">
              {results.length} résultat(s) · {units[metric]}
            </caption>
            <thead>
              <tr>
                <th>Territoire</th>
                <th>Catégorie</th>
                <th>Valeur</th>
              </tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={row.code}>
                  <th>
                    {row.code.startsWith('SET_') && (
                      <button
                        onClick={() => context.select(row.code)}
                        aria-label={'Sélectionner ' + row.name}
                      >
                        ◎{' '}
                      </button>
                    )}
                    <a href={data.sources[row.source]} target="_blank" rel="noreferrer">
                      {row.name} ↗
                    </a>
                  </th>
                  <td>{row.kind}</td>
                  <td>{row.value === null ? 'Indisponible' : fmt(row.value, digits)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
