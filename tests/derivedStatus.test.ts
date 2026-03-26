import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { DomainRecord } from '../src/types/domain'
import { getDomainState, isExpired } from '../src/utils/derivedStatus'

const base: DomainRecord = {
  domain: 'example.com',
  registrar: 'Test',
  status: 'active',
  created_at: null,
  expires_at: null,
  nameservers: null,
  updated_at: null,
}

describe('isExpired', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2025-06-01T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns false when expires_at is in the future', () => {
    expect(isExpired('2026-01-01T00:00:00.000Z')).toBe(false)
  })

  it('returns true when expires_at is in the past', () => {
    expect(isExpired('2020-06-01T00:00:00.000Z')).toBe(true)
  })

  it('returns false when expires_at is null or empty', () => {
    expect(isExpired(null)).toBe(false)
    expect(isExpired('')).toBe(false)
  })

  it('returns false when expires_at is invalid', () => {
    expect(isExpired('not-a-date')).toBe(false)
  })
})

describe('getDomainState', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2025-06-01T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns both clientHold and isExpired true when applicable', () => {
    const r: DomainRecord = {
      ...base,
      status: 'clientHold',
      expires_at: '2020-01-01T00:00:00.000Z',
    }
    expect(getDomainState(r)).toEqual({
      status: 'clientHold',
      isExpired: true,
    })
  })

  it('returns active with isExpired false when expiry is future', () => {
    const r: DomainRecord = {
      ...base,
      expires_at: '2026-01-01T00:00:00.000Z',
    }
    expect(getDomainState(r)).toEqual({ status: 'active', isExpired: false })
  })
})
