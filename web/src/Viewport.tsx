import { lazy, Suspense, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import {
  Box,
  Minus,
  Plus,
  LocateFixed,
  RotateCw,
  Map as MapIcon,
  Layers,
  UsersRound,
  House,
  Navigation2,
  Eye,
  EyeOff,
} from 'lucide-react'
import { fmt } from './data'
import {
  type Context,
  type Atlas,
  type Painted,
  type Point,
  paint,
  layerFor,
  project,
  imageBox,
  imageURL,
  bounds,
  colors,
  breaks,
} from './atlas'
const Volume = lazy(() => import('./Volume'))
const [west, south] = project(bounds[0]),
  [east, north] = project(bounds[1])
const center: Point = [(west + east) / 2, (north + south) / 2]
const path = (points: Point[]) =>
  'M' + points.map((point) => project(point).map(Math.round).join(',')).join('L')
const neutral = 'Limites actuelles · repérage uniquement'
type Camera = { center: Point; zoom: number; angle: number }
const home: Camera = { center, zoom: 1, angle: 0 }

export function Viewport({
  context,
  atlas,
  change,
  story,
}: {
  context: Context
  atlas: Atlas
  change: (metric: number) => void
  story: boolean
}) {
  const { data, year, code, mode, select } = context
  const layer = layerFor(context)
  const shapes = useMemo(() => paint(atlas, data, layer, year), [atlas, data, layer, year])
  const [camera, move] = useState(home)
  const [dimension, resize] = useState([800, 580])
  const [satellite, showSatellite] = useState(true)
  const [showLabels, toggleLabels] = useState(true)
  const [three, setThree] = useState(false)
  const [failed, fail] = useState(false)
  const [hover, inspect] = useState<{ code: string; left: number; top: number } | null>(null)
  const viewport = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number; camera: Camera; moved: boolean } | null>(null)
  const engine = useRef<import('maplibre-gl').Map | null>(null)
  const [width, height] = dimension
  const compact = width < 550 && height < 410
  const scale =
    Math.min(
      (width * (width < 550 ? 0.76 : 0.85)) / (east - west),
      (height * (compact ? 0.64 : 0.84)) / (south - north),
    ) * camera.zoom
  const angle = (camera.angle * Math.PI) / 180
  const rotate = (deltaX: number, deltaY: number, radians = angle): Point => [
    deltaX * Math.cos(radians) - deltaY * Math.sin(radians),
    deltaY * Math.cos(radians) + deltaX * Math.sin(radians),
  ]
  function screen(point: Point) {
    const [lon, lat] = project(point)
    const [horizontal, vertical] = rotate(lon - camera.center[0], lat - camera.center[1])
    return [width / 2 + horizontal * scale, height * 0.49 + vertical * scale]
  }
  const tilted = three && layer >= 0 && !failed
  const selected = shapes.find((zone) => zone.properties.code === code)
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      resize([entry.contentRect.width, entry.contentRect.height]),
    )
    observer.observe(viewport.current!)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    inspect(null)
    const focus = atlas.features.find((zone) => zone.properties.code === code)
    move(focus ? { center: project(focus.properties.point), zoom: story ? 1.55 : 2, angle: 0 } : home)
  }, [code, atlas, story])
  useEffect(() => {
    inspect(null)
    if (layer < 0) setThree(false)
  }, [layer, year])
  function reset() {
    move(home)
    engine.current?.fitBounds(bounds, { padding: 45, bearing: 0, pitch: 44, duration: 350 })
  }
  function zoom(factor: number) {
    if (engine.current) {
      engine.current.zoomTo(engine.current.getZoom() + Math.log2(factor))
      return
    }
    move((previous) => ({ ...previous, zoom: Math.max(0.7, Math.min(14, previous.zoom * factor)) }))
  }
  function pointer(event: PointerEvent<SVGSVGElement>) {
    const start = drag.current
    if (!start) return
    const [horizontal, vertical] = rotate(event.clientX - start.x, event.clientY - start.y, -angle)
    if (Math.abs(horizontal) + Math.abs(vertical) < 4 && !start.moved) return
    start.moved = true
    inspect(null)
    move({
      ...camera,
      center: [start.camera.center[0] - horizontal / scale, start.camera.center[1] - vertical / scale],
    })
  }
  function pick(zone: Painted[number], event: PointerEvent<SVGPathElement>) {
    if (drag.current?.moved || story) return
    const rect = viewport.current!.getBoundingClientRect()
    inspect({
      code: zone.properties.code,
      left: event.clientX - rect.left,
      top: event.clientY - rect.top,
    })
  }
  const current = shapes.find((zone) => zone.properties.code === hover?.code)?.properties
  const paths = useMemo(
    () => shapes.map((zone) => zone.geometry.coordinates.map(path).join('Z') + 'Z'),
    [shapes],
  )
  const outline = useMemo(() => atlas.outline.map(path).join(''), [atlas])
  const labels = useMemo(
    () => [
      ...shapes
        .filter(
          (zone) =>
            zone.properties.code === code ||
            zone.properties.ref.slice(5, 7) === '01' ||
            camera.zoom > 1.55,
        )
        .map((zone) => zone.properties)
        .sort((first, second) => Number(second.code === code) - Number(first.code === code)),
      ...atlas.nearby.map((item) => ({ ...item, code: '' })),
    ],
    [atlas, code, camera.zoom, shapes],
  )
  const occupied: number[][] = []
  const length = (scale * 1000) / Math.cos((32.77 * Math.PI) / 180)
  const km = [50, 20, 10, 5, 2, 1].find((value) => value * length < 100) ?? 1
  const joint = mode === 0 || mode === 5
  return (
    <div
      className={'viewport' + (compact ? ' compact' : '')}
      ref={viewport}
      onMouseLeave={() => inspect(null)}
    >
      {!tilted ? (
        <svg
          className="plane"
          role="img"
          aria-label="Carte interactive des communes de Settat"
          width={width}
          height={height}
          onPointerDown={(event) => {
            inspect(null)
            drag.current = { x: event.clientX, y: event.clientY, camera, moved: false }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={pointer}
          onPointerCancel={() => (drag.current = null)}
          onPointerUp={(event) => {
            if (drag.current && !drag.current.moved && !story) {
              const target = document
                .elementFromPoint(event.clientX, event.clientY)
                ?.getAttribute('data-zone')
              select(target ?? '')
            }
            drag.current = null
          }}
          onWheel={(event) => {
            if (!event.ctrlKey) zoom(event.deltaY < 0 ? 1.16 : 0.86)
          }}
        >
          <g
            transform={
              'translate(' +
              width / 2 +
              ' ' +
              height * 0.49 +
              ') rotate(' +
              camera.angle +
              ') scale(' +
              scale +
              ') translate(' +
              -camera.center[0] +
              ' ' +
              -camera.center[1] +
              ')'
            }
            className={story ? 'camera' : ''}
          >
            {satellite && (
              <image
                className="sat"
                href={imageURL}
                x={imageBox[0]}
                y={-imageBox[3]}
                width={imageBox[2] - imageBox[0]}
                height={imageBox[3] - imageBox[1]}
                preserveAspectRatio="none"
              />
            )}
            <path className="halo" d={outline} fill="none" vectorEffect="non-scaling-stroke" />
            {shapes.map(({ properties: prop }, index) => (
              <path
                key={prop.code}
                data-zone={prop.code}
                d={paths[index]}
                fillRule="evenodd"
                fill={prop.color}
                fillOpacity={prop.code === code ? 1 : layer < 0 ? 0.28 : 0.76}
                vectorEffect="non-scaling-stroke"
                onPointerMove={(event) => pick(shapes[index], event)}
                onPointerLeave={() => inspect(null)}
              />
            ))}
            <path d={outline} className="border" fill="none" vectorEffect="non-scaling-stroke" />
            {selected && (
              <path
                d={paths[shapes.indexOf(selected)]}
                className="highlight"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </g>
          {showLabels &&
            labels.map((item) => {
              const [left, top] = screen(item.point)
              const size = item.name.length * 6 + 14
              if (
                left < size / 2 + 5 ||
                left > width - size / 2 - 6 ||
                top < 12 ||
                top > height - 25 ||
                (!item.code &&
                  ((top < 67 && (left < 280 || left > width - 160)) ||
                    (top > height - 135 && left < 295)))
              )
                return null
              if (
                occupied.some(
                  ([other, high, space]) =>
                    Math.abs(left - other) < (size + space) / 2 && Math.abs(top - high) < 34,
                )
              )
                return null
              occupied.push([left, top, size])
              return (
                <g
                  key={item.name}
                  transform={'translate(' + left + ' ' + top + ')'}
                  className={
                    !item.code
                      ? 'outside'
                      : item.code === 'SET_005' || item.code === code
                        ? 'city major'
                        : 'city'
                  }
                >
                  {item.code && (
                    <>
                      <circle r="8" />
                      <circle r="3" />
                    </>
                  )}
                  <text textAnchor="middle" y={item.code ? 22 : 0}>
                    {item.name}
                  </text>
                </g>
              )
            })}
        </svg>
      ) : (
        <Suspense fallback={<div className="loading">Chargement de la vue 3D…</div>}>
          <Volume
            shapes={shapes}
            engine={engine}
            selected={code}
            satellite={satellite}
            inspect={inspect}
            orient={(angle) => move((old) => ({ ...old, angle }))}
            select={select}
            fail={() => fail(true)}
          />
        </Suspense>
      )}
      <div className="mapTop">
        {joint ? (
          <div className="segmented">
            {['Population', 'Ménages'].map((title, index) => (
              <button
                key={title}
                disabled={story}
                aria-pressed={context.metric === index}
                onClick={() => change(index)}
              >
                {index ? <House /> : <UsersRound />}
                {title}
              </button>
            ))}
          </div>
        ) : (
          <span className="mapTag">
            <Layers />
            {layer < 0 ? 'Repères communaux' : layer ? 'Ménages' : 'Population'}
          </span>
        )}
        <button
          className="layerButton"
          title="Fond satellite"
          aria-label="Fond satellite"
          aria-pressed={satellite}
          onClick={() => showSatellite(!satellite)}
        >
          <Layers /> Satellite
        </button>
      </div>
      <div className="mapTools">
        <button
          aria-label="Orienter au nord"
          title="Orienter au nord"
          onClick={() => {
            move({ ...camera, angle: 0 })
            engine.current?.resetNorth()
          }}
        >
          <Navigation2 style={{ transform: 'rotate(' + camera.angle + 'deg)' }} />
        </button>
        <div>
          <button title="Zoom avant" aria-label="Zoom avant" onClick={() => zoom(1.3)}>
            <Plus />
          </button>
          <button title="Zoom arrière" aria-label="Zoom arrière" onClick={() => zoom(0.77)}>
            <Minus />
          </button>
          <button
            title="Vue provinciale"
            aria-label="Vue provinciale"
            onClick={() => {
              if (!story) select('')
              reset()
            }}
          >
            <LocateFixed />
          </button>
        </div>
        <div>
          <button
            title={
              layer < 0
                ? 'Volumes disponibles sur les effectifs communaux de 2024'
                : 'Basculer entre 2D et 3D'
            }
            disabled={layer < 0 || failed}
            aria-pressed={tilted}
            onClick={() => {
              inspect(null)
              setThree(!tilted)
              move(home)
            }}
          >
            {tilted ? '2D' : '3D'}
          </button>
          <button
            aria-label="Rotation"
            title="Rotation"
            onClick={() =>
              engine.current
                ? engine.current.rotateTo(engine.current.getBearing() - 30)
                : move({ ...camera, angle: camera.angle + 30 })
            }
          >
            <RotateCw />
          </button>
          {tilted ? (
            <button
              title="Inclinaison"
              aria-label="Inclinaison"
              onClick={() => {
                const map = engine.current
                if (map) map.easeTo({ pitch: map.getPitch() > 55 ? 18 : map.getPitch() + 15 })
              }}
            >
              <Box />
            </button>
          ) : (
            <button
              title="Étiquettes"
              aria-label="Étiquettes"
              aria-pressed={showLabels}
              onClick={() => toggleLabels(!showLabels)}
            >
              {showLabels ? <Eye /> : <EyeOff />}
            </button>
          )}
        </div>
      </div>
      {hover && current && (
        <div
          className="tip"
          style={{
            left: Math.max(4, Math.min(width - 220, hover.left + 15)),
            top: Math.max(4, Math.min(height - 92, hover.top + 12)),
          }}
        >
          <b>{current.name}</b>
          {current.value !== null
            ? fmt(current.value) + (layer ? ' ménages' : ' habitants')
            : current.split
              ? 'Centre distinct · voir les données'
              : 'Repère actuel, sans valeur cartographiée'}
        </div>
      )}
      <div className="legend">
        {failed && <p>WebGL indisponible · vue 2D</p>}
        {layer < 0 ? (
          <span>
            <MapIcon />
            {neutral}
          </span>
        ) : (
          <>
            <strong>
              {layer ? 'Ménages' : 'Population'} · {year}
            </strong>
            <div className="swatches">
              {colors.map((color, index) => (
                <span key={color} style={{ borderTopColor: color }}>
                  {index ? fmt(breaks[layer][index - 1]) : '0'}
                  {index === 4 ? '+' : ''}
                </span>
              ))}
            </div>
            <small>
              <i />3 communes avec centre distinct
            </small>
            {tilted && (
              <small>Hauteur proportionnelle · {layer ? '0,68 / ménage' : '0,18 / hab.'}</small>
            )}
          </>
        )}
      </div>
      {!tilted && (
        <span className="scale" style={{ width: length * km }}>
          {km} km
        </span>
      )}
      <div className="credit">
        {satellite && (
          <a href="https://cloudless.eox.at" target="_blank" rel="noreferrer">
            Sentinel-2 cloudless · EOX 2016
          </a>
        )}{' '}
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
          © contributeurs OpenStreetMap
        </a>
      </div>
    </div>
  )
}
