import type { DomainRecord, DomainStatus } from '../types/domain'

/**
 * Calendar-based: `expires_at` is a valid instant strictly before `now`.
 * Missing/invalid dates are treated as not expired (unknown term).
 */
export function isExpired(
  expiresAt: string | null | undefined,
  now: Date = new Date(),
): boolean {
  if (expiresAt == null || expiresAt === '') return false
  const t = new Date(expiresAt)
  if (Number.isNaN(t.getTime())) return false
  return t.getTime() < now.getTime()
}

export interface DomainState {
  status: DomainStatus
  isExpired: boolean
}

/** Operational status (API) plus a separate calendar flag — both can be true (e.g. clientHold + expired). */
export function getDomainState(record: DomainRecord, now: Date = new Date()): DomainState {
  return {
    status: record.status,
    isExpired: isExpired(record.expires_at, now),
  }
}
