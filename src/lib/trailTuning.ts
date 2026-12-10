/** Remembers the values picked in the trail tuner, in this browser only. */
import { TRAIL_DEFAULTS, TRAIL_SHAPES, TRAIL_STYLES, type PixelTrailOptions } from './pixelTrail'

export type TrailParams = Required<PixelTrailOptions>

const KEY = 'trail-tuning'

/** The tuner is a design tool: local servers and Pages branch previews only, never the live site. */
export function tunerAllowed(hostname: string): boolean {
  return (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname.endsWith('.leonardovelazquez.pages.dev')
  )
}

/** Saved values over the defaults; anything missing or malformed keeps its default. */
export function loadTuning(): TrailParams {
  const params: TrailParams = { ...TRAIL_DEFAULTS }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>
    for (const key of ['tail', 'taper', 'tile', 'levels', 'radius', 'strength', 'fade'] as const) {
      const value = saved[key]
      if (typeof value === 'number' && Number.isFinite(value) && value > 0) params[key] = value
    }
    params.shape = TRAIL_SHAPES.find(s => s === saved.shape) ?? params.shape
    params.style = TRAIL_STYLES.find(s => s === saved.style) ?? params.style
  } catch {
    // Storage blocked or corrupt: the defaults are fine.
  }
  return params
}

export function saveTuning(params: TrailParams): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(params))
  } catch {
    // Storage blocked: values last until reload.
  }
}
