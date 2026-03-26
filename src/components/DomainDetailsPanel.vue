<script setup lang="ts">
import { computed } from 'vue'
import type { DomainRecord } from '../types/domain'
import { isExpired } from '../utils/derivedStatus'
import { formatDateTime } from '../utils/formatDate'
import { getDisplayStatusLine, getStatusLabel } from '../utils/statusLabels'
import DomainStatusBadge from './DomainStatusBadge.vue'

const props = defineProps<{
  record: DomainRecord
}>()

const emit = defineEmits<{
  close: []
}>()

const calendarExpired = computed(() => isExpired(props.record.expires_at))

function nsList(ns: string[] | null): string[] {
  if (ns == null || ns.length === 0) return []
  return ns
}
</script>

<template>
  <aside class="panel" aria-label="Domain details">
    <header class="panel__header">
      <div>
        <h2 class="panel__title">{{ props.record.domain }}</h2>
        <p class="panel__subtitle">{{ props.record.registrar || 'Unknown registrar' }}</p>
      </div>
      <button
        type="button"
        class="panel__close"
        aria-label="Close details"
        @click="emit('close')"
      >
        ×
      </button>
    </header>

    <dl class="details">
      <div class="details__row details__row--stack">
        <dt>Status</dt>
        <dd>
          <DomainStatusBadge :record="props.record" />
          <p class="details__line-muted">
            {{ getDisplayStatusLine(props.record.status, calendarExpired) }}
          </p>
          <p v-if="calendarExpired" class="details__hint">
            The registration <strong>term end</strong> (<code>expires_at</code>) is in the past. That is separate from the
            <strong>{{ getStatusLabel(props.record.status) }}</strong> status from the API (e.g. “Active” can still mean
            “operating” in the product while the paid-through date has passed). Grace, redemption, and registry phases are
            not modeled here.
          </p>
        </dd>
      </div>
      <div class="details__row">
        <dt>Registrar status (API)</dt>
        <dd>{{ getStatusLabel(props.record.status) }}</dd>
      </div>
      <div class="details__row">
        <dt>Past expiry date</dt>
        <dd>{{ calendarExpired ? 'Yes (expires_at before now)' : 'No' }}</dd>
      </div>
      <div class="details__row">
        <dt>Created</dt>
        <dd>{{ formatDateTime(props.record.created_at) }}</dd>
      </div>
      <div class="details__row">
        <dt>Expires</dt>
        <dd>{{ formatDateTime(props.record.expires_at) }}</dd>
      </div>
      <div class="details__row">
        <dt>Last updated</dt>
        <dd>{{ formatDateTime(props.record.updated_at) }}</dd>
      </div>
      <div class="details__row details__row--stack">
        <dt>Nameservers</dt>
        <dd>
          <ul v-if="nsList(props.record.nameservers).length" class="ns-list">
            <li v-for="n in nsList(props.record.nameservers)" :key="n" class="ns-list__item">
              {{ n }}
            </li>
          </ul>
          <span v-else class="muted">No nameserver data</span>
        </dd>
      </div>
    </dl>
  </aside>
</template>

<style scoped lang="scss">
.panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--color-surface-elevated);
  border-left: 1px solid var(--color-border);
}

.panel__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.1rem;
  border-bottom: 1px solid var(--color-border);
}

.panel__title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  word-break: break-all;
  font-family: ui-monospace, 'Cascadia Code', monospace;
}

.panel__subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.panel__close {
  flex-shrink: 0;
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--color-text-muted);
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;

  &:hover {
    background: var(--color-surface);
    color: var(--color-text);
  }
}

.details {
  margin: 0;
  padding: 1rem 1.1rem 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  overflow: auto;
}

.details__row {
  display: grid;
  grid-template-columns: 120px 1fr;
  gap: 0.5rem 1rem;
  font-size: 0.9rem;

  &--stack {
    grid-template-columns: 1fr;
  }

  dt {
    margin: 0;
    color: var(--color-text-muted);
    font-weight: 600;
    font-size: 0.72rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  dd {
    margin: 0;
  }
}

.details__line-muted {
  margin: 0.5rem 0 0;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.details__hint {
  margin: 0.65rem 0 0;
  font-size: 0.82rem;
  color: var(--color-text-muted);
  line-height: 1.45;
}

.ns-list {
  margin: 0;
  padding-left: 1.1rem;
}

.ns-list__item {
  font-family: ui-monospace, 'Cascadia Code', monospace;
  font-size: 0.85rem;
  word-break: break-all;
}

.muted {
  color: var(--color-text-muted);
}
</style>
