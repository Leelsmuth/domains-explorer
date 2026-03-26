<script setup lang="ts">
import type { DomainRecord } from '../types/domain'
import { formatDateOnly } from '../utils/formatDate'
import DomainStatusBadge from './DomainStatusBadge.vue'

withDefaults(
  defineProps<{
    rows: DomainRecord[]
    loading: boolean
    selectedDomain: DomainRecord | null
    /** Shown when not loading and there are no rows (e.g. empty filter). */
    emptyMessage?: string
  }>(),
  { emptyMessage: '' },
)

const emit = defineEmits<{
  select: [row: DomainRecord]
}>()
</script>

<template>
  <div class="table-wrap">
    <table class="table" role="grid" aria-label="Domain records">
      <thead>
        <tr>
          <th scope="col">Domain</th>
          <th scope="col">Registrar</th>
          <th scope="col">Status</th>
          <th scope="col">Expires</th>
        </tr>
      </thead>
      <tbody v-if="!loading">
        <template v-if="rows.length === 0">
          <tr>
            <td colspan="4" class="empty-cell">
              {{ emptyMessage || 'No domains to display.' }}
            </td>
          </tr>
        </template>
        <template v-else>
          <tr
            v-for="row in rows"
            :key="row.domain"
            :class="{ 'is-selected': selectedDomain?.domain === row.domain }"
            tabindex="0"
            role="row"
            @click="emit('select', row)"
            @keydown.enter.prevent="emit('select', row)"
            @keydown.space.prevent="emit('select', row)"
          >
            <td class="domain-cell">{{ row.domain }}</td>
            <td>{{ row.registrar || '—' }}</td>
            <td>
              <DomainStatusBadge :record="row" />
            </td>
            <td class="muted">{{ formatDateOnly(row.expires_at) }}</td>
          </tr>
        </template>
      </tbody>
    </table>

    <div v-if="loading" class="table__loading" aria-live="polite">
      <div class="spinner" aria-hidden="true" />
      <span>Loading domain records…</span>
    </div>
  </div>
</template>

<style scoped lang="scss">
.table-wrap {
  position: relative;
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  overflow: auto;
  background: var(--color-surface);
  min-height: 200px;
}

.table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

thead {
  background: var(--color-surface-elevated);
  position: sticky;
  top: 0;
  z-index: 1;
}

th {
  text-align: left;
  padding: 0.65rem 1rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
  border-bottom: 1px solid var(--color-border);
}

td {
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

tbody tr {
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover {
    background: rgba(77, 159, 255, 0.06);
  }

  &:focus-visible {
    outline: none;
    background: rgba(77, 159, 255, 0.1);
  }

  &.is-selected {
    background: rgba(77, 159, 255, 0.14);
  }

  &:last-child td {
    border-bottom: none;
  }
}

.domain-cell {
  font-weight: 600;
  font-family: ui-monospace, 'Cascadia Code', monospace;
  font-size: 0.9rem;
}

.muted {
  color: var(--color-text-muted);
}

.empty-cell {
  text-align: center;
  padding: 2rem 1rem;
  color: var(--color-text-muted);
  font-size: 0.95rem;
}

.table__loading {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
  background: rgba(15, 20, 25, 0.85);
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.spinner {
  width: 28px;
  height: 28px;
  border: 3px solid var(--color-border);
  border-top-color: var(--color-accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
