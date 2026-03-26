<script setup lang="ts">
import { computed } from 'vue'
import type { DomainRecord, DomainStatus } from '../types/domain'
import { isExpired } from '../utils/derivedStatus'
import {
  CALENDAR_PAST_EXPIRY_LABEL,
  getCalendarPastExpiryTitle,
  getStatusLabel,
} from '../utils/statusLabels'

const props = defineProps<{
  record: DomainRecord
}>()

const calendarExpired = computed(() => isExpired(props.record.expires_at))

const badgeClass: Record<DomainStatus, string> = {
  active: 'badge--active',
  clientHold: 'badge--hold',
  pendingTransfer: 'badge--transfer',
}
</script>

<template>
  <span class="badge-row">
    <span
      class="badge"
      :class="badgeClass[record.status]"
      :title="'API / registrar status: ' + getStatusLabel(record.status)"
    >
      <span class="badge__dot" aria-hidden="true" />
      <span>{{ getStatusLabel(record.status) }}</span>
    </span>
    <template v-if="calendarExpired">
      <span class="badge-sep" aria-hidden="true">•</span>
      <span
        class="badge badge--calendar-tag"
        :title="getCalendarPastExpiryTitle()"
      >
        {{ CALENDAR_PAST_EXPIRY_LABEL }}
      </span>
    </template>
  </span>
</template>

<style scoped lang="scss">
.badge-row {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.badge-sep {
  color: var(--color-text-muted);
  font-size: 0.75rem;
  user-select: none;
}

.badge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.badge--active {
  background: rgba(127, 216, 143, 0.15);
  color: var(--color-success);
}

.badge--hold {
  background: rgba(240, 113, 120, 0.15);
  color: var(--color-danger);
}

.badge--transfer {
  background: rgba(230, 192, 123, 0.18);
  color: var(--color-warning);
}

.badge--calendar-tag {
  background: rgba(139, 155, 180, 0.22);
  color: var(--color-text-muted);
  font-weight: 600;
  max-width: 100%;
}
</style>
