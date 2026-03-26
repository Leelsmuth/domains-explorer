<script setup lang="ts">
import type { ExpirationFilterValue, StatusFilterValue } from '../utils/filterDomains'

const props = defineProps<{
  domainInput: string
  registrar: string
  status: StatusFilterValue
  expiration: ExpirationFilterValue
  registrarOptions: string[]
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:domainInput': [value: string]
  'update:registrar': [value: string]
  'update:status': [value: StatusFilterValue]
  'update:expiration': [value: ExpirationFilterValue]
  clear: []
}>()

const statusOptions: { value: StatusFilterValue; label: string }[] = [
  { value: '', label: 'All (API status)' },
  { value: 'active', label: 'Active' },
  { value: 'clientHold', label: 'Client hold' },
  { value: 'pendingTransfer', label: 'Pending transfer' },
]

const expirationOptions: { value: ExpirationFilterValue; label: string }[] = [
  { value: '', label: 'Any expiry date' },
  { value: 'expired', label: 'Past expiry date' },
  { value: 'notExpired', label: 'Not past expiry date' },
]
</script>

<template>
  <section class="filters" aria-label="Filter domains">
    <div class="filters__grid">
      <label class="field">
        <span class="field__label">Domain name</span>
        <input
          class="field__input"
          type="search"
          placeholder="Search by domain…"
          autocomplete="off"
          :disabled="props.disabled"
          :value="props.domainInput"
          @input="
            emit('update:domainInput', ($event.target as HTMLInputElement).value)
          "
        />
      </label>

      <label class="field">
        <span class="field__label">Registrar</span>
        <select
          class="field__input"
          :disabled="props.disabled"
          :value="props.registrar"
          @change="
            emit('update:registrar', ($event.target as HTMLSelectElement).value)
          "
        >
          <option value="">All registrars</option>
          <option v-for="r in props.registrarOptions" :key="r" :value="r">
            {{ r }}
          </option>
        </select>
      </label>

      <label class="field">
        <span class="field__label">API status</span>
        <select
          class="field__input"
          :disabled="props.disabled"
          :value="props.status"
          @change="
            emit(
              'update:status',
              ($event.target as HTMLSelectElement).value as StatusFilterValue,
            )
          "
        >
          <option v-for="opt in statusOptions" :key="String(opt.value)" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </label>

      <label class="field">
        <span class="field__label">Expiry date</span>
        <select
          class="field__input"
          :disabled="props.disabled"
          :value="props.expiration"
          @change="
            emit(
              'update:expiration',
              ($event.target as HTMLSelectElement).value as ExpirationFilterValue,
            )
          "
        >
          <option v-for="opt in expirationOptions" :key="String(opt.value)" :value="opt.value">
            {{ opt.label }}
          </option>
        </select>
      </label>

      <div class="filters__actions">
        <button
          type="button"
          class="btn btn--ghost"
          :disabled="props.disabled"
          @click="emit('clear')"
        >
          Clear filters
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
.filters {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  margin-bottom: 1.25rem;
}

.filters__grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
  @media (min-width: 900px) {
    grid-template-columns: 1.2fr 1fr 1fr 1fr auto;
    align-items: end;
  }
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.field__label {
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-muted);
}

.field__input {
  width: 100%;
  padding: 0.55rem 0.65rem;
  border-radius: 6px;
  border: 1px solid var(--color-border);
  background: var(--color-surface-elevated);
  color: var(--color-text);
  font: inherit;

  &::placeholder {
    color: var(--color-text-muted);
    opacity: 0.8;
  }
}

.filters__actions {
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
}

.btn {
  font: inherit;
  cursor: pointer;
  border-radius: 6px;
  padding: 0.55rem 0.85rem;
  border: 1px solid transparent;
}

.btn--ghost {
  background: transparent;
  border-color: var(--color-border);
  color: var(--color-text-muted);

  &:hover:not(:disabled) {
    color: var(--color-text);
    border-color: var(--color-text-muted);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
</style>
