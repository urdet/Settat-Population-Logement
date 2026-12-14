import type { Data } from './data'

export type Point = [number, number]
export type Zone = {
  type: 'Feature'
  geometry: { type: 'Polygon'; coordinates: Point[][] }
  properties: { name: string; code: string; ref: string; point: Point; split: boolean }
}
export type Atlas = { features: Zone[]; outline: Point[][]; nearby: { name: string; point: Point }[] }
export type Selection = { year: number; mode: number; code: string; metric: number }
export type Context = Selection & { data: Data; select: (code: string) => void }
export const modes = [
  'Vue d’ensemble',
  'Démographie',
  'Structure de la population',
  'Ménages',
  'Conditions de logement',
  'Comparaison temporelle',
  'Explorer les données',
  'Méthodologie',
]
export const colors = ['#143f65', '#125d89', '#0788ae', '#00b8ca', '#55f3dc']
export const breaks = [
  [6000, 9000, 12000, 18000],
  [1300, 2000, 2700, 4000],
]
export const heightFactor = [0.18, 0.68]
export const imageURL = import.meta.env.BASE_URL + 'data/sentinel.jpg'
export const bounds: [Point, Point] = [
  [-8.07936, 32.31926],
  [-6.85321, 33.23168],
]
export const imageBox = [-1020000, 3710000, -640000, 4010000]
export function project([lon, lat]: Point): Point {
  return [(lon * Math.PI * 6378137) / 180, -6378137 * Math.asinh(Math.tan((lat * Math.PI) / 180))]
}
export function invert([east, south]: Point): Point {
  return [(east * 180) / Math.PI / 6378137, (Math.atan(Math.sinh(-south / 6378137)) * 180) / Math.PI]
}
export function layerFor({ mode, year, metric }: Selection) {
  if (year !== 2024 || [2, 4, 7].includes(mode) || metric > 1) return -1
  return metric
}
export function paint(atlas: Atlas, data: Data, layer: number, year: number) {
  const rows = new Map(data.places.filter((row) => row.year === year).map((row) => [row.code, row]))
  return atlas.features.map((zone) => {
    const props = zone.properties
    const row = rows.get(props.code)!
    const value = layer < 0 || props.split ? null : layer === 0 ? row.population : row.households
    const color =
      value === null
        ? layer < 0
          ? '#245876'
          : '#526477'
        : colors[breaks[layer].filter((limit) => value >= limit).length]
    return {
      ...zone,
      properties: { ...props, value, color, height: value === null ? 0 : value * heightFactor[layer] },
    }
  })
}
export type Painted = ReturnType<typeof paint>
export async function readAtlas(data: Data): Promise<Atlas> {
  const result = await fetch(import.meta.env.BASE_URL + 'data/communes.geojson')
  if (!result.ok) throw Error()
  const atlas: Atlas = await result.json()
  if (
    atlas.features.length !== 46 ||
    new Set(atlas.features.map((zone) => zone.properties.code)).size !== 46
  )
    throw Error()
  for (const zone of atlas.features) {
    const { code, name } = zone.properties
    if (
      !data.places.some(
        (row) =>
          row.year === 2024 && row.code === code && row.name === name && row.kind !== 'centre_urbain',
      )
    )
      throw Error()
  }
  return atlas
}
