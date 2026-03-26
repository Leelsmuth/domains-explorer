import type { DomainStatus } from '../types/domain'

export const STATUS_LABELS: Record<DomainStatus, string> = {
  active: 'Active',
  clientHold: 'Client hold',
  pendingTransfer: 'Pending transfer',
}

/** Chip / suffix copy: calendar registration term (`expires_at`) is in the past — distinct from API operational status. */
export const CALENDAR_PAST_EXPIRY_LABEL = 'Past expiry date'

export function getStatusLabel(status: DomainStatus): string {
  return STATUS_LABELS[status] ?? status
}

/** Tooltip for the calendar chip (avoid reading “Active” + “expired” as one contradictory state). */
export function getCalendarPastExpiryTitle(): string {
  return 'Registration term ended: expires_at is before today. This is independent of the API status beside it.'
}

/** Single-line display: operational label plus optional calendar suffix. */
export function getDisplayStatusLine(status: DomainStatus, calendarExpired: boolean): string {
  const base = getStatusLabel(status)
  return calendarExpired ? `${base} • ${CALENDAR_PAST_EXPIRY_LABEL}` : base
}
