import { z } from 'zod'

export const years = [2004, 2014, 2024]
export const areas = ['Province', 'Urbain', 'Rural']
export const labels = [
  'Population légale',
  'Nombre de ménages',
  'Taille moyenne',
  'Électricité',
  'Eau potable courante',
  'Assainissement · réseau public',
  'Assainissement · fosse septique',
  '0–14 ans',
  '15–59 ans',
  '60 ans et plus',
]
export const units = ['habitants', 'ménages', 'personnes par ménage', ...Array<string>(7).fill('%')]
const year = z.number().refine((value) => years.includes(value))
const count = z.number().int().positive()
const link = z.number().int().nonnegative()
const share = z.number().min(0).max(100)
const byArea = z.array(share).length(3)
const historyByArea = z.record(z.string(), z.array(z.array(share.nullable()).length(3)).length(3))
const schema = z.object({
  topics: z.object({
    ages2014: z.array(byArea).length(2),
    sex2024: z.array(share).length(2),
    buildingAge: historyByArea,
    tenure: historyByArea,
    environment: z.record(z.string(), byArea),
    stock: z.array(z.object({label: z.string(), share, estimate: count})).length(3),
    comfort: z.array(z.record(z.string(), byArea)).length(2),
  }),
  pyramid: z
    .array(
      z.object({
        year: z.union([z.literal(2004), z.literal(2014)]),
        group: z.string(),
        male: count,
        female: count,
        total: count,
      }),
    )
    .length(32),
  series: z
    .array(
      z.object({
        year,
        area: z.enum(['Province', 'Urbain', 'Rural']),
        values: z.array(z.number().nonnegative()).length(7),
        links: z.array(link).length(7),
        codes: z.array(z.string()).length(7),
      }),
    )
    .length(9),
  ages: z
    .array(
      z.object({
        year,
        group: z.enum(['0-14', '15-59', '60+']),
        share: z.number().min(0).max(100),
        link,
      }),
    )
    .length(6),
  places: z
    .array(
      z.object({
        year,
        code: z.string().regex(/^SET_\d{3}$/),
        name: z.string(),
        kind: z.enum(['commune_urbaine', 'commune_rurale', 'centre_urbain']),
        circle: z.string().nullable(),
        population: count,
        households: count.nullable(),
        link,
      }),
    )
    .length(147),
  sources: z.array(z.string().startsWith('https://www.hcp.ma/')),
})
export type Data = z.infer<typeof schema>
export async function load() {
  const response = await fetch(`${import.meta.env.BASE_URL}data/settat.json`)
  if (!response.ok) throw Error()
  const data = schema.parse(await response.json())
  const manifest = await (await fetch(import.meta.env.BASE_URL + 'data/manifest.json')).json()
  const expected = [
    'Population légale',
    'Nombre de ménages',
    'Taille moyenne des ménages',
    'Électricité',
    'Eau potable courante',
    'Réseau public',
    'Fosse septique',
  ]
  if (JSON.stringify(manifest.metrics) !== JSON.stringify(expected)) throw Error()
  for (const row of data.series) {
    if (
      row.links.some((index) => !data.sources[index]) ||
      row.values.slice(3).some((value) => value > 100)
    )
      throw Error()
  }
  for (const census of years) {
    const local = data.places.filter((row) => row.year === census)
    if (
      new Set(local.map((row) => row.code)).size !== 49 ||
      local.some((row) => (row.households === null) !== (census !== 2024))
    )
      throw Error()
    for (const area of areas) values(data, census, area)
    if (census !== 2004) ageShares(data, census)
  }
  return data
}
export function values(data: Data, year: number, area = 'Province') {
  return data.series.find((row) => row.year === year && row.area === area)!.values
}
export function ageShares(data: Data, year: number) {
  return ['0-14', '15-59', '60+'].map(
    (group) => data.ages.find((row) => row.year === year && row.group === group)!.share,
  )
}
export const fmt = (value: number, digits = 0) =>
  value.toLocaleString('fr-FR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
export const growth = (start: number, end: number) => fmt((end / start - 1) * 100, 1)
