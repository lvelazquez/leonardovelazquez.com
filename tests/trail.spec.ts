import { describe, it, expect, beforeEach } from 'vitest'
import { TRAIL_DEFAULTS, cometStamp, maxLevels, smallestBlock } from '../src/lib/pixelTrail'
import { loadTuning, saveTuning } from '../src/lib/trailTuning'

describe('block sizes', () => {
  it('keeps the default range of 18px to 72px', () => {
    expect(smallestBlock(TRAIL_DEFAULTS.tile, TRAIL_DEFAULTS.levels)).toBe(18)
  })
  it('never halves below 2px', () => {
    expect(maxLevels(72)).toBe(6)
    expect(smallestBlock(8, 8)).toBe(2)
  })
})

describe('comet', () => {
  it('is full at the head and gone at the end of the tail', () => {
    expect(cometStamp(0, 1000, 40, 1)).toEqual({ radius: 40, value: 1 })
    expect(cometStamp(500, 1000, 40, 2)).toEqual({ radius: 10, value: 0.5 })
    expect(cometStamp(1500, 1000, 40, 1)).toEqual({ radius: 0, value: 0 })
  })
})

describe('tuning storage', () => {
  beforeEach(() => localStorage.clear())

  it('round-trips the saved values', () => {
    const params = { ...TRAIL_DEFAULTS, tile: 40, style: 'bone' as const }
    saveTuning(params)
    expect(loadTuning()).toEqual(params)
  })
  it('ignores corrupt or out-of-type values', () => {
    localStorage.setItem('trail-tuning', '{"tile":"big","style":"neon","radius":-1}')
    expect(loadTuning()).toEqual(TRAIL_DEFAULTS)
    localStorage.setItem('trail-tuning', 'null')
    expect(loadTuning()).toEqual(TRAIL_DEFAULTS)
  })
})
