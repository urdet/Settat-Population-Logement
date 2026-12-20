import { useEffect, useRef, type RefObject } from 'react'
import maplibre from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { bounds, imageBox, imageURL, invert, type Painted } from './atlas'

type Props = {
  engine: RefObject<maplibre.Map | null>
  shapes: Painted
  selected: string
  satellite: boolean
  inspect: (info: { code: string; left: number; top: number } | null) => void
  orient: (angle: number) => void
  select: (code: string) => void
  fail: () => void
}
function collection(shapes: Painted) {
  return { type: 'FeatureCollection' as const, features: shapes }
}
export default function Volume(props: Props) {
  const container = useRef<HTMLDivElement>(null)
  const latest = useRef(props)
  const { engine, shapes, selected, satellite } = props
  function update() {
    const map = engine.current
    if (!map?.getLayer('volumes')) return
    const current = latest.current
    map.getSource<maplibre.GeoJSONSource>('zones')?.setData(collection(current.shapes))
    map.setLayoutProperty('photo', 'visibility', current.satellite ? 'visible' : 'none')
    map.setPaintProperty('volumes', 'fill-extrusion-color', [
      'case',
      ['==', ['get', 'code'], current.selected],
      '#ffd184',
      ['get', 'color'],
    ])
  }
  function focus() {
    const map = engine.current
    if (!map) return
    const point = latest.current.shapes.find((row) => row.properties.code === latest.current.selected)
      ?.properties.point
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 480
    if (point) map.easeTo({ center: point, zoom: 8.7, duration })
    else map.fitBounds(bounds, { padding: 42, pitch: 44, duration })
  }
  useEffect(() => {
    if (!document.createElement('canvas').getContext('webgl2')) {
      latest.current.fail()
      return
    }
    const [left, bottom, right, top] = imageBox
    let map: maplibre.Map
    try {
      map = new maplibre.Map({
        container: container.current!,
        attributionControl: false,
        pixelRatio: Math.min(window.devicePixelRatio, 1.35),
        minZoom: 6,
        maxZoom: 13,
        pitch: 44,
        maxPitch: 65,
        renderWorldCopies: false,
        bounds,
        fitBoundsOptions: { padding: 42 },
        style: {
          version: 8,
          sources: {
            photo: {
              type: 'image',
              url: imageURL,
              coordinates: [
                invert([left, -top]),
                invert([right, -top]),
                invert([right, -bottom]),
                invert([left, -bottom]),
              ],
            },
            zones: { type: 'geojson', data: collection(latest.current.shapes), tolerance: 0.3 },
          },
          layers: [
            { type: 'background', id: 'base', paint: { 'background-color': '#091a2b' } },
            {
              type: 'raster',
              id: 'photo',
              source: 'photo',
              paint: { 'raster-saturation': -0.75, 'raster-opacity': 0.42 },
            },
            {
              type: 'fill',
              id: 'footprint',
              source: 'zones',
              paint: {
                'fill-color': ['get', 'color'],
                'fill-opacity': 0.6,
                'fill-outline-color': '#92edf4',
              },
            },
            {
              type: 'fill-extrusion',
              id: 'volumes',
              source: 'zones',
              paint: {
                'fill-extrusion-color': ['get', 'color'],
                'fill-extrusion-opacity': 0.94,
                'fill-extrusion-height': ['get', 'height'],
              },
            },
          ],
        },
      })
    } catch {
      latest.current.fail()
      return
    }
    engine.current = map
    const updateTheme = () => {
      if (!map.getLayer('base')) return
      const light = document.documentElement.dataset.theme === 'light'
      map.setPaintProperty('base', 'background-color', light ? '#d4e3ec' : '#091a2b')
      map.setPaintProperty('photo', 'raster-opacity', light ? 0.25 : 0.42)
      map.setPaintProperty('footprint', 'fill-outline-color', light ? '#367387' : '#92edf4')
    }
    const themeObserver = new MutationObserver(updateTheme)
    themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']})
    map.on('load', () => {
      updateTheme()
      update()
      focus()
      for (const { properties } of latest.current.shapes) {
        if (properties.ref.slice(5, 7) !== '01') continue
        const label = document.createElement('span')
        label.className = 'label3d'
        label.textContent = properties.name
        new maplibre.Marker({ element: label, anchor: 'top', offset: [0, 3] })
          .setLngLat(properties.point)
          .addTo(map)
      }
    })
    map.on('rotateend', () => latest.current.orient(-map.getBearing()))
    map.on('webglcontextlost', () => latest.current.fail())
    const hit = (event: maplibre.MapMouseEvent) =>
      map.getLayer('volumes')
        ? map.queryRenderedFeatures(event.point, { layers: ['volumes', 'footprint'] })[0]?.properties
            .code
        : null
    map.on('mousemove', (event) => {
      const code = hit(event)
      map.getCanvas().style.cursor = code ? 'pointer' : 'grab'
      latest.current.inspect(code ? { code, left: event.point.x, top: event.point.y } : null)
    })
    map.on('click', (event) => latest.current.select(hit(event) ?? ''))
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(container.current!)
    return () => {
      themeObserver.disconnect()
      observer.disconnect()
      engine.current = null
      map.remove()
    }
  }, [engine])
  useEffect(() => {
    latest.current = props
  })
  useEffect(update, [shapes, selected, satellite])
  useEffect(focus, [selected])
  return <div className="volume" ref={container} />
}
