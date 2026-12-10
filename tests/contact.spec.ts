import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import Contact from '../src/pages/Contact.vue'

describe('Contact', () => {
  it('offers an email link and no form', () => {
    const root = document.createElement('div')
    const app = createApp(Contact)
    app.mount(root)
    const mail = root.querySelector('a[href^="mailto:"]')
    expect(mail?.getAttribute('href')).toBe('mailto:leo@leonardovelazquez.com')
    expect(root.querySelector('form')).toBeNull()
    app.unmount()
  })
})
