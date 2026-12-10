import { describe, it, expect } from 'vitest'
import { tunerAllowed } from '../src/lib/trailTuning'

describe('tunerAllowed', () => {
  it('opens on local servers and branch previews', () => {
    for (const host of ['localhost', '127.0.0.1', 'trail-variants.leonardovelazquez.pages.dev'])
      expect(tunerAllowed(host)).toBe(true)
  })

  it('stays hidden on the live site', () => {
    for (const host of [
      'leonardovelazquez.com',
      'www.leonardovelazquez.com',
      'leonardovelazquez.pages.dev',
    ])
      expect(tunerAllowed(host)).toBe(false)
  })
})
