import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App.vue'
import { SEED_DOMAINS } from '../src/api/seedDomains'

const hoisted = vi.hoisted(() => ({
  fetchDomains: vi.fn<[], Promise<typeof SEED_DOMAINS>>(),
}))

vi.mock('../src/api/domains', () => ({
  fetchDomains: hoisted.fetchDomains,
  MOCK_FAILURE_RATE: 0,
}))

describe('App integration', () => {
  afterEach(() => {
    hoisted.fetchDomains.mockReset()
  })

  it('loads domains and shows row after fetch resolves', async () => {
    hoisted.fetchDomains.mockResolvedValue([SEED_DOMAINS[0]!])
    const w = mount(App)
    await flushPromises()
    expect(hoisted.fetchDomains).toHaveBeenCalled()
    expect(w.text()).toContain(SEED_DOMAINS[0]!.domain)
  })

  it('shows error and retry when fetch rejects', async () => {
    hoisted.fetchDomains.mockRejectedValueOnce(new Error('network down'))
    const w = mount(App)
    await flushPromises()
    expect(w.text()).toContain('network down')
    expect(w.text()).toContain('Retry')
    hoisted.fetchDomains.mockResolvedValueOnce([SEED_DOMAINS[1]!])
    await w.find('button.btn--primary').trigger('click')
    await flushPromises()
    expect(w.text()).toContain(SEED_DOMAINS[1]!.domain)
  })
})
