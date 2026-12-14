import { useEffect, useRef } from 'react'

export default function Field({
  population,
  paused,
  baseline,
}: {
  population: number
  paused: boolean
  baseline: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef(population)
  const frozen = useRef(paused)
  useEffect(() => {
    target.current = population
    frozen.current = paused
  }, [population, paused])
  useEffect(() => {
    const element = canvas.current!
    const context = element.getContext('2d')
    if (!context) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false,
      frame = 0,
      last = 0,
      time = 0,
      width = 0,
      height = 0,
      shown = target.current,
      tilt = 0,
      aim = 0
    const draw = (now: number) => {
      if (!visible) return
      frame = requestAnimationFrame(draw)
      if (
        now - last < 40 ||
        ((frozen.current || reduced.matches) && shown === target.current && last)
      )
        return
      if (!frozen.current && !reduced.matches) time += Math.min(now - last, 60) * 0.0005
      last = now
      shown =
        frozen.current || reduced.matches ? target.current : shown + (target.current - shown) * 0.13
      tilt += ((reduced.matches ? 0 : aim) - tilt) * 0.06
      context.clearRect(0, 0, width, height)
      const compact = matchMedia('(max-width: 720px)').matches
      const columns = compact ? 140 : 320
      const total = Math.round(shown / (compact ? 50 : 10))
      const rows = Math.ceil(total / columns)
      for (let row = 0; row < rows; row++) {
        const depth = row / rows
        const scale = 1 / (1.42 - depth * 0.63)
        const phase = depth * 6.28 + time
        const blue = Math.cos(phase * 0.85)
        context.fillStyle = `rgb(${53 + 65 * blue},${188 + 59 * blue},255)`
        context.strokeStyle = context.fillStyle
        const size = (0.62 + depth * 1.1) * (width < 800 ? 0.83 : 1)
        const opacity = 0.43 + 0.25 * Math.cos(depth * 17 + time)
        context.globalAlpha = opacity
        if (row % 9 === 0) context.beginPath()
        for (let col = 0; col < columns && row * columns + col < total; col++) {
          const across = (col / columns - 0.5) * scale * 1.55 + 0.5
          const horizontal = across * width
          const peak = Math.exp(-(((across - 0.69 - 0.16 * Math.sin(phase * 0.64)) / 0.21) ** 2))
          const wave =
            0.09 * Math.sin(across * 9 + phase * 1.1) + 0.05 * Math.cos(across * 14 - phase * 0.56)
          const vertical =
            height *
            (0.53 +
              depth * 0.43 +
              wave -
              peak * (0.18 + (0.21 * shown) / baseline) +
              tilt * (depth - 0.5) * 0.12)
          context.fillRect(horizontal, vertical, size, size)
          if (row % 9 === 0) context.lineTo(horizontal, vertical)
        }
        if (row % 9 === 0) {
          context.lineWidth = 0.55
          context.globalAlpha = 0.24
          context.stroke()
        }
      }
    }
    const resize = new ResizeObserver(() => {
      width = element.clientWidth
      height = element.clientHeight
      const ratio = Math.min(devicePixelRatio, 1.5)
      element.width = width * ratio
      element.height = height * ratio
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      last = 0
    })
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(frame)
      if (visible) frame = requestAnimationFrame(draw)
    })
    const pointer = (event: PointerEvent) => {
      aim = event.clientY / innerHeight - 0.5
    }
    window.addEventListener('pointermove', pointer)
    resize.observe(element)
    observer.observe(element)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      observer.disconnect()
      window.removeEventListener('pointermove', pointer)
    }
  }, [baseline])
  return <canvas ref={canvas} aria-hidden="true" />
}
