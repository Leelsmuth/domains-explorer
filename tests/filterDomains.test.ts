import { describe, expect, it } from 'vitest'
import type { DomainRecord } from '../src/types/domain'
import {
  filterDomains,
  uniqueRegistrars,
  type DomainFilters,
} from '../src/utils/filterDomains'

const emptyFilters = (): DomainFilters => ({
  domainQuery: '',
  registrar: '',
  status: '',
  expiration: '',
})

const sample: DomainRecord[] = [
  {
    domain: 'alpha.com',
    registrar: 'Cloudflare',
    status: 'active',
    created_at: null,
    expires_at: null,
    nameservers: [],
    updated_at: null,
  },
  {
    domain: 'beta.io',
    registrar: 'Namecheap',
    status: 'clientHold',
    created_at: null,
    expires_at: null,
    nameservers: null,
    updated_at: null,
  },
  {
    domain: 'gamma.org',
    registrar: 'Cloudflare',
    status: 'pendingTransfer',
    created_at: null,
    expires_at: null,
    nameservers: null,
    updated_at: null,
  },
  {
    domain: 'delta.expired',
    registrar: 'GoDaddy',
    status: 'active',
    created_at: null,
    expires_at: '2020-01-01T00:00:00.000Z',
    nameservers: null,
    updated_at: null,
  },
  {
    domain: 'epsilon.hold-expired',
    registrar: 'Hover',
    status: 'clientHold',
    created_at: null,
    expires_at: '2018-01-01T00:00:00.000Z',
    nameservers: null,
    updated_at: null,
  },
]

describe('filterDomains', () => {
  it('filters by domain substring case-insensitively', () => {
    const filters: DomainFilters = { ...emptyFilters(), domainQuery: 'ETA' }
    const out = filterDomains(sample, filters)
    expect(out.map((r) => r.domain)).toEqual(['beta.io'])
  })

  it('filters by registrar', () => {
    const filters: DomainFilters = { ...emptyFilters(), registrar: 'Cloudflare' }
    const out = filterDomains(sample, filters)
    expect(out).toHaveLength(2)
    expect(out.every((r) => r.registrar === 'Cloudflare')).toBe(true)
  })

  it('filters by API status only (includes calendar-expired actives)', () => {
    const filters: DomainFilters = { ...emptyFilters(), status: 'active' }
    expect(filterDomains(sample, filters).map((r) => r.domain)).toEqual([
      'alpha.com',
      'delta.expired',
    ])
  })

  it('filters by calendar expired independently', () => {
    const filters: DomainFilters = { ...emptyFilters(), expiration: 'expired' }
    expect(filterDomains(sample, filters).map((r) => r.domain)).toEqual([
      'delta.expired',
      'epsilon.hold-expired',
    ])
  })

  it('filters active and not calendar-expired', () => {
    const filters: DomainFilters = {
      ...emptyFilters(),
      status: 'active',
      expiration: 'notExpired',
    }
    expect(filterDomains(sample, filters).map((r) => r.domain)).toEqual(['alpha.com'])
  })

  it('filters clientHold and calendar expired', () => {
    const filters: DomainFilters = {
      ...emptyFilters(),
      status: 'clientHold',
      expiration: 'expired',
    }
    expect(filterDomains(sample, filters)).toEqual([sample[4]])
  })

  it('filters by raw API status without expiration', () => {
    const filters: DomainFilters = { ...emptyFilters(), status: 'clientHold' }
    expect(filterDomains(sample, filters).map((r) => r.domain)).toEqual([
      'beta.io',
      'epsilon.hold-expired',
    ])
  })

  it('combines filters', () => {
    const filters: DomainFilters = {
      ...emptyFilters(),
      domainQuery: 'gam',
      registrar: 'Cloudflare',
      status: 'pendingTransfer',
    }
    expect(filterDomains(sample, filters)).toEqual([sample[2]])
  })
})

describe('uniqueRegistrars', () => {
  it('returns sorted unique registrar names', () => {
    expect(uniqueRegistrars(sample)).toEqual(['Cloudflare', 'GoDaddy', 'Hover', 'Namecheap'])
  })
})
