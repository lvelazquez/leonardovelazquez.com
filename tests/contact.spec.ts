import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Contact from '../src/pages/Contact.vue'

describe('Contact', () => {
  it('offers an email link and no form', () => {
    const wrapper = mount(Contact)
    const mail = wrapper.find('a[href^="mailto:"]')
    expect(mail.attributes('href')).toBe('mailto:leo@leonardovelazquez.com')
    expect(wrapper.find('form').exists()).toBe(false)
  })
})
