import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { DomainRecord } from '../src/types/domain'
import { CALENDAR_PAST_EXPIRY_LABEL } from '../src/utils/statusLabels'
import DomainStatusBadge from '../src/components/DomainStatusBadge.vue'

function record(overrides: Partial<DomainRecord> = {}): DomainRecord {
  return {
    domain: 'x.com',
    registrar: 'R',
    status: 'active',
    created_at: null,
    expires_at: '2030-01-01T00:00:00.000Z',
    nameservers: null,
    updated_at: null,
    ...overrides,
  }
}

describe('DomainStatusBadge', () => {
  it('renders Active without calendar chip when expiry is future', () => {
    const w = mount(DomainStatusBadge, { props: { record: record() } })
    expect(w.text()).toContain('Active')
    expect(w.text()).not.toContain(CALENDAR_PAST_EXPIRY_LABEL)
  })

  it('shows API label plus past-expiry-date chip when calendar is past (API active)', () => {
    const w = mount(
      DomainStatusBadge,
      {
        props: {
          record: record({
            expires_at: '2020-01-01T00:00:00.000Z',
          }),
        },
      },
    )
    expect(w.text()).toMatch(/Active/)
    expect(w.text()).toContain(CALENDAR_PAST_EXPIRY_LABEL)
  })

  it('shows Client hold and past expiry date when both apply', () => {
    const w = mount(
      DomainStatusBadge,
      {
        props: {
          record: record({
            status: 'clientHold',
            expires_at: '2018-01-01T00:00:00.000Z',
          }),
        },
      },
    )
    expect(w.text()).toContain('Client hold')
    expect(w.text()).toContain(CALENDAR_PAST_EXPIRY_LABEL)
  })

  it('renders Client hold without calendar chip when no expiry date', () => {
    const w = mount(
      DomainStatusBadge,
      { props: { record: record({ status: 'clientHold', expires_at: null }) } },
    )
    expect(w.text()).toContain('Client hold')
    expect(w.text()).not.toContain(CALENDAR_PAST_EXPIRY_LABEL)
  })
})
