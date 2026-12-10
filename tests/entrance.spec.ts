// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll } from 'vitest'
import { createApp, nextTick } from 'vue'
import Background from '../src/components/Background.vue'

describe('background entrance', () => {
  beforeAll(() => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false })
  })

  it('leaves the still backdrop showing until the video is playing', async () => {
    const root = document.createElement('div')
    const app = createApp(Background, { isPlaying: false })
    app.mount(root)
    const video = root.querySelector('video')!
    const layer = root.querySelector('.background')!

    video.dispatchEvent(new Event('canplay'))
    await nextTick()
    expect(layer.classList).not.toContain('live')

    video.dispatchEvent(new Event('playing'))
    await nextTick()
    expect(layer.classList).toContain('live')
    app.unmount()
  })
})
