import { describe, expect, it } from 'vitest'
import { formatDateOnly, formatDateTime } from '../src/utils/formatDate'

describe('formatDateTime', () => {
  it('returns em dash for null or empty', () => {
    expect(formatDateTime(null)).toBe('—')
    expect(formatDateTime('')).toBe('—')
  })

  it('formats valid ISO strings', () => {
    const s = '2025-03-01T12:00:00.000Z'
    expect(formatDateTime(s)).not.toBe('—')
    expect(formatDateTime(s)).toMatch(/2025/)
  })
})

describe('formatDateOnly', () => {
  it('returns em dash for invalid input', () => {
    expect(formatDateOnly('not-a-date')).toBe('—')
  })
})
