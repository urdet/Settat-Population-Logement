import {
  ArrowUpRight,
  ArrowDownRight,
  UsersRound,
  House,
  Users,
  Lightbulb,
  ChartNoAxesCombined,
  MapPinned,
  Info,
  ChevronRight,
} from 'lucide-react'
import { ageShares, values, years, labels, fmt, growth, type Data } from './data'
import { type Context, modes } from './atlas'
import { Bars, Pyramid } from './Story'
const icons = [UsersRound, House, Users]
const titles = ['Population légale', 'Ménages', 'Taille moyenne']
export function Panel({
  context,
  open,
  change,
  period,
}: {
  context: Context
  open: (mode: number) => void
  change: (metric: number) => void
  period?: number[]
}) {
  const { data, code, year, mode, metric } = context
  const place = data.places.find((row) => row.code === code && row.year === year)
  const start = values(data, 2004),
    end = values(data, 2024),
    middle = values(data, 2014)
  const current = values(data, year)
  const local = place && [0, 1, 3, 5, 6].includes(mode) && metric < 2
  const display = local ? [place.population, place.households] : current.slice(0, 3)
  const group = mode === 2 || metric >= 7
  const service = mode === 4 || (metric >= 3 && metric < 7)
  const active = service ? metric : mode === 3 || metric === 1 ? 1 : 0
  const urban = values(data, year, 'Urbain')[active]
  const rural = values(data, year, 'Rural')[active]
  const share = (100 * urban) / current[active]
  const ages = year !== 2004 ? ageShares(data, year) : null
  const insight = [
    'En vingt ans, le nombre de ménages augmente de ' +
      growth(start[1], end[1]) +
      ' %, contre ' +
      growth(start[0], end[0]) +
      ' % pour la population.',
    'Le gain provincial passe de ' +
      fmt(middle[0] - start[0]) +
      ' à ' +
      fmt(end[0] - middle[0]) +
      ' habitants entre les deux décennies.',
    'Entre 2014 et 2024, la part des 60 ans et plus gagne ' +
      fmt(ageShares(data, 2024)[2] - ageShares(data, 2014)[2], 1) +
      ' points. Les parts ne mesurent pas les effectifs.',
    'De 2014 à 2024, le milieu rural perd ' +
      fmt(values(data, 2014, 'Rural')[0] - values(data, 2024, 'Rural')[0]) +
      ' habitants mais gagne ' +
      fmt(values(data, 2024, 'Rural')[1] - values(data, 2014, 'Rural')[1]) +
      ' ménages.',
    'Écart urbain − rural : ' +
      fmt(urban - rural, 1) +
      ' points. Les équipements ne sont pas exclusifs. Une fosse septique n’est pas un raccordement au réseau.',
    period ? 'De ' + period[0] + ' à ' + period[1] + ', la province gagne ' +
      fmt(values(data,period[1])[0] - values(data,period[0])[0]) + ' habitants et ' +
      fmt(values(data,period[1])[1] - values(data,period[0])[1]) + ' ménages.' :
    'En 2024, à ratio ménages / habitants de 2004 constant : environ ' +
      fmt((end[0] * start[1]) / start[0]) +
      ' ménages. Simulation comptable, pas une prévision.',
  ]
  return (
    <aside className="analysis">
      <div className="heading">
        <span className="eyebrow">
          <ChartNoAxesCombined /> {modes[mode]}
        </span>
        <h2>{place?.name ?? 'Province de Settat'}</h2>
        <div className="sub">
          {place
            ? place.kind === 'centre_urbain'
              ? 'Centre statistique'
              : place.kind === 'commune_rurale'
                ? 'Commune rurale'
                : 'Commune urbaine'
            : 'Maroc · Casablanca-Settat'}{' '}
          <span>RGPH {year}</span>
        </div>
      </div>
      {year !== 2024 && !place && (
        <p className="notice">
          Contours actuels : pas de projection des effectifs de {year} sur les communes.
        </p>
      )}
      {place && !local && (
        <p className="notice">
          Indicateur indisponible à cette échelle. Les chiffres suivants concernent la province.
        </p>
      )}
      {group ? (
        <div className="padded">
          <h3>Parts provinciales · %</h3>
          {ages ? (
            <Bars rows={ages.map((value, index) => [labels[index + 7], value])} max={100} digits={1} />
          ) : (
            <p>Pas de parts publiées comparables en 2004. Consulter la pyramide.</p>
          )}
          <Pyramid data={data} />
        </div>
      ) : service ? (
        <div className="padded">
          <label>
            Service étudié
            <select
              aria-label="Service"
              value={metric}
              onChange={(event) => change(+event.target.value)}
            >
              {labels.slice(3, 7).map((name, index) => (
                <option value={index + 3} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </label>
          <h3>Part des ménages · %</h3>
          <Bars
            rows={[
              ['Province', current[metric]],
              ['Urbain', urban],
              ['Rural', rural],
            ]}
            max={100}
            digits={1}
          />
        </div>
      ) : (
        <div className="kpis">
          {display.map((value, index) => {
            const Icon = icons[index]
            const delta = value === null ? null : (value / start[index] - 1) * 100
            const Direction = delta !== null && delta < 0 ? ArrowDownRight : ArrowUpRight
            return (
              <div className={'kpi k' + index} key={index}>
                <span className="kicon">
                  <Icon />
                </span>
                <div>
                  <span>{titles[index]}</span>
                  <strong>
                    {value === null ? 'Indisponible' : fmt(value, index === 2 ? 1 : 0)}
                    {index === 2 && <small>pers.</small>}
                  </strong>
                </div>
                {!local && year !== 2004 && delta !== null && (
                  <div className="delta">
                    <b className={delta < 0 ? 'fall' : ''}>
                      <Direction />
                      {delta > 0 ? '+' : ''}
                      {fmt(delta, 1)} %
                    </b>
                    <small>depuis 2004</small>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
      {local ? (
        <div className="padded">
          <h3>Lecture territoriale</h3>
          <p>
            Les effectifs locaux sont consultables par millésime. Les ménages locaux ne sont publiés
            qu’en 2024. Les périmètres historiques restent à vérifier.
          </p>
          {(place.kind === 'centre_urbain' ||
            data.places.some((row) => row.name === place.name + ' (centre)')) && (
            <p className="notice">
              Centre et commune distincts. Aucune valeur fusionnée ou colorée sur le polygone.
            </p>
          )}
          <button className="inline" onClick={() => context.select('')}>
            Revenir à la province <ChevronRight />
          </button>
        </div>
      ) : (
        !group &&
        !service && (
          <div className="split">
            <h3>{active ? 'Ménages' : 'Population'} par milieu</h3>
            <div className="distribution">
              <div
                className="donut"
                style={{ background: 'conic-gradient(var(--cyan) ' + share + '%,var(--purple) 0)' }}
              >
                <b>
                  100<small>%</small>
                </b>
              </div>
              <div className="parts">
                {[urban, rural].map((count, index) => (
                  <div key={index}>
                    <span>
                      <i />
                      {index ? 'Rural' : 'Urbain'}
                    </span>
                    <b>{fmt(index ? 100 - share : share, 1)} %</b>
                    <small>
                      {fmt(count)} {active ? 'ménages' : 'hab.'}
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )
      )}
      <div className="insight">
        <h3>
          <Lightbulb /> À retenir · Province
        </h3>
        <p>{insight[mode] ?? (group ? insight[2] : service ? insight[4] : insight[0])}</p>
      </div>
      <div className="source">
        <button onClick={() => open(7)}>
          <Info /> Source : HCP · RGPH {year}
          <ChevronRight />
        </button>
      </div>
    </aside>
  )
}
function Evolution({
  data,
  year,
  choose,
}: {
  data: Data
  year: number
  choose: (year: number) => void
}) {
  const initial = values(data, 2004)
  const series = [0, 1].map((index) =>
    years.map((census) => (values(data, census)[index] / initial[index]) * 100),
  )
  return (
    <section className="evolution">
      <h3>
        Évolution comparée <small>Indice base 100 en 2004</small>
      </h3>
      <div className="keys">
        <span>
          <i />
          Population
        </span>
        <span>
          <i />
          Ménages
        </span>
      </div>
      <div className="plot">
        {[100, 120, 140, 160].map((level) => (
          <div className="gridline" key={level} style={{ bottom: (level - 100) / 0.6 + '%' }}>
            <span>{level}</span>
          </div>
        ))}
        <svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true">
          {series.map((numbers, index) => {
            const points = numbers
              .map((value, position) => position * 100 + ',' + (160 - value))
              .join(' ')
            const color = index ? 'var(--purple)' : 'var(--cyan)'
            return (
              <g key={index}>
                <defs>
                  <linearGradient id={'fill' + index} x2="0" y2="1">
                    <stop stopColor={color} stopOpacity=".22" />
                    <stop offset="1" stopColor={color} stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <polygon points={points + ' 200,60 0,60'} fill={'url(#fill' + index + ')'} />
                <polyline
                  points={points}
                  fill="none"
                  stroke={color}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            )
          })}
        </svg>
        {years.map((census, position) => (
          <button
            className="point"
            aria-pressed={year === census}
            key={census}
            onClick={() => choose(census)}
            style={{ left: position * 50 + '%' }}
            aria-label={
              census +
              ' · Population ' +
              fmt(series[0][position], 1) +
              ' · Ménages ' +
              fmt(series[1][position], 1)
            }
          >
            <span>{census}</span>
            {series.map((numbers, index) => (
              <b
                key={index}
                style={{
                  bottom: (numbers[position] - 100) / 0.6 + '%',
                  color: index ? 'var(--purple)' : 'var(--cyan)',
                }}
              >
                {(position === 2 || position === 1) && <em>{fmt(numbers[position], 1)}</em>}
              </b>
            ))}
          </button>
        ))}
      </div>
    </section>
  )
}
function Ranks({ context }: { context: Context }) {
  const { data, year, mode, metric, code, select } = context
  const households = mode === 3 || metric === 1
  const field = households ? 'households' : 'population'
  const rows = data.places
    .filter((row) => row.year === year && row.kind === 'commune_urbaine' && row[field] !== null)
    .sort((first, second) => second[field]! - first[field]!)
  return (
    <section className="ranks">
      <h3>
        <MapPinned /> Communes urbaines{' '}
        <small>
          {households ? 'Ménages' : 'Habitants'} · {year}
        </small>
      </h3>
      {rows.length ? (
        <div>
          {rows.map((row) => (
            <button key={row.code} aria-pressed={row.code === code} onClick={() => select(row.code)}>
              <span>{row.name}</span>
              <div className="track">
                <div style={{ width: (100 * row[field]!) / rows[0][field]! + '%' }} />
              </div>
              <b>{fmt(row[field]!)}</b>
            </button>
          ))}
        </div>
      ) : (
        <p>Effectifs de ménages par commune indisponibles avant 2024.</p>
      )}
    </section>
  )
}
export function Dock({ context, choose }: { context: Context; choose: (year: number) => void }) {
  const { data, year, mode } = context
  if (mode === 2)
    return (
      <>
        {years.slice(1).map((census) => (
          <section key={census}>
            <h3>
              Structure par âge · {census} <small>Province · %</small>
            </h3>
            <Bars
              rows={ageShares(data, census).map((item, index) => [labels[index + 7], item])}
              max={100}
              digits={1}
            />
          </section>
        ))}
      </>
    )
  if (mode === 4)
    return (
      <>
        {['Urbain', 'Rural'].map((area) => (
          <section key={area}>
            <h3>
              {area} · {year} <small>% des ménages</small>
            </h3>
            <Bars
              rows={values(data, year, area)
                .slice(3)
                .map((item, index) => [
                  ['Électricité', 'Eau courante', 'Réseau public', 'Fosse septique'][index],
                  item,
                ])}
              max={100}
              digits={1}
            />
          </section>
        ))}
      </>
    )
  if (mode === 1 || mode === 3)
    return (
      <>
        <section>
          <h3>
            {mode === 1 ? 'Habitants' : 'Ménages'} · Province <small>Effectifs recensés</small>
          </h3>
          <Bars
            rows={years.map((census) => [String(census), values(data, census)[mode === 1 ? 0 : 1]])}
            max={values(data, 2024)[mode === 1 ? 0 : 1]}
          />
        </section>
        <Ranks context={context} />
      </>
    )
  return (
    <>
      <Evolution data={data} year={year} choose={choose} />
      {mode === 5 ? (
        <section>
          <h3>Variations 2014–2024 · effectifs</h3>
          <table>
            <thead>
              <tr>
                <th>Milieu</th>
                <th>Habitants</th>
                <th>Ménages</th>
              </tr>
            </thead>
            <tbody>
              {['Province', 'Urbain', 'Rural'].map((area) => (
                <tr key={area}>
                  <th>{area}</th>
                  {[0, 1].map((index) => {
                    const diff = values(data, 2024, area)[index] - values(data, 2014, area)[index]
                    return (
                      <td key={index}>
                        {diff > 0 ? '+' : ''}
                        {fmt(diff)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <Ranks context={context} />
      )}
    </>
  )
}
export function Method({ data }: { data: Data }) {
  return (
    <section className="method">
      <h2>Méthodologie</h2>
      <h3>Un atlas historique, pas un système en temps réel</h3>
      <p>
        Plateforme interactive d’intelligence démographique et territoriale — 2004–2024. Projet d’analyse
        de données, cycle ingénieur en IA et apprentissage automatique, INNIA Settat. Trois recensements
        du Haut-Commissariat au Plan (HCP), aucune mesure continue.
      </p>
      <h3>Comment lire la carte ?</h3>
      <p>
        Contours actuels OpenStreetMap (ODbL), via{' '}
        <a href="https://github.com/zkousama/morocco-communes/tree/main/data/v1/geometry">
          Communes du Maroc
        </a>
        . Correspondance par nom exact au sein de la province, non certifiée par le HCP. Sur 46 communes,
        43 sont colorées uniquement en 2024. Guisser, Oulad Said et Ras El Ain Chaouia ont des centres
        distincts : pas de fusion. Les repères sont des étiquettes de polygones et non des positions de
        bâtiments.
      </p>
      <p>
        Les teintes indiquent des effectifs, pas des densités. La hauteur 3D est linéaire, 0,18 unité
        verticale par habitant ou 0,68 par ménage ; elle ne mesure pas le relief. Limites non validées
        pour les anciens recensements. <a href="https://cloudless.eox.at">EOxCloudless par EOX IT Services GmbH</a>,
        données Copernicus Sentinel modifiées de 2016,{' '}
        <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, fond fixe assombri.
      </p>
      <h3>Contrôles et définitions</h3>
      <p>
        Carnets 01–03 : tables distinctes, références et contrôles des absences. Total légal 2004 : 595
        165, contre 595 166 par somme locale. Le carnet 07 retient la série légale. Ne pas additionner la
        province et les deux milieux.
      </p>
      <p>
        04 : parts publiées 2014 et 2024. Les pyramides portent sur les âges déclarés, pas la totalité de
        la population légale. 05 : taille moyenne publiée, non recalculée. 06 : parts des ménages par
        service, pas d’équipement conjoint déductible. 07 : indice = 100 × valeur / référence ; variation
        relative = indice − 100 ; différences de taux en points. Association ne signifie pas causalité.
      </p>
      <h3>Support de soutenance</h3>
      <a href={import.meta.env.BASE_URL + 'soutenance.html'} download>
        Télécharger la fiche HTML hors connexion
      </a>
      <h3>Publications indiquées dans le classeur</h3>
      <p>
        Transcriptions partiellement recoupées. Les séries sont contrôlées contre les CSV des carnets,
        sans vérification indépendante exhaustive.
      </p>
      {data.sources.map((url) => (
        <a key={url} href={url} target="_blank" rel="noreferrer">
          HCP ·{' '}
          {url.includes('Arabe') ? 'Note 2024' : url.includes('2014') ? 'Série 2014' : 'Série 2004'} ↗　
        </a>
      ))}
    </section>
  )
}
