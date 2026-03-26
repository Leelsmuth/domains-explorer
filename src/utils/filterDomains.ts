import type { DomainRecord, DomainStatus } from '../types/domain'
import { isExpired } from './derivedStatus'

export type StatusFilterValue = DomainStatus | ''

/** Calendar filter: independent of API `status`. */
export type ExpirationFilterValue = '' | 'expired' | 'notExpired'

export interface DomainFilters {
  domainQuery: string
  registrar: string
  status: StatusFilterValue
  expiration: ExpirationFilterValue
}

export function uniqueRegistrars(records: DomainRecord[]): string[] {
  const set = new Set(records.map((r) => r.registrar).filter(Boolean))
  return [...set].sort((a, b) => a.localeCompare(b))
}

export function filterDomains(records: DomainRecord[], filters: DomainFilters): DomainRecord[] {
  const q = filters.domainQuery.trim().toLowerCase()

  return records.filter((row) => {
    if (q && !row.domain.toLowerCase().includes(q)) {
      return false
    }
    if (filters.registrar && row.registrar !== filters.registrar) {
      return false
    }
    if (filters.status && row.status !== filters.status) {
      return false
    }
    if (filters.expiration === 'expired' && !isExpired(row.expires_at)) {
      return false
    }
    if (filters.expiration === 'notExpired' && isExpired(row.expires_at)) {
      return false
    }
    return true
  })
}
