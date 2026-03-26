<script setup lang="ts">
import { computed } from 'vue'
import DomainDetailsPanel from './components/DomainDetailsPanel.vue'
import DomainFilters from './components/DomainFilters.vue'
import DomainTable from './components/DomainTable.vue'
import { useDomainExplorer } from './composables/useDomainExplorer'

const {
  domainInput,
  registrar,
  status,
  expiration,
  domains,
  filteredDomains,
  registrarOptions,
  loading,
  error,
  selectedDomain,
  load,
  selectDomain,
  clearFilters,
} = useDomainExplorer()

const emptyMessage = computed(() => {
  if (loading.value) return ''
  if (domains.value.length === 0) {
    return 'No domain records were returned. Try reloading.'
  }
  if (filteredDomains.value.length === 0) {
    return 'No domains match your filters. Try adjusting or clearing filters.'
  }
  return ''
})

const resultsSummary = computed(() => {
  if (loading.value || error.value) return ''
  const total = domains.value.length
  const shown = filteredDomains.value.length
  if (total === 0) return ''
  if (shown === total) return `${total} domain${total === 1 ? '' : 's'}`
  return `${shown} of ${total} domains`
})
</script>

<template>
  <div class="app">
    <header class="app__header">
      <div class="app__brand">
        <h1 class="app__title">Domain Records Explorer</h1>
        <p class="app__lede">
          Search and inspect domain records for support investigations.
        </p>
      </div>
    </header>

    <main class="app__main">
      <div
        v-if="error"
        class="banner banner--error"
        role="alert"
        aria-live="assertive"
      >
        <span>{{ error }}</span>
        <button type="button" class="btn btn--primary" @click="load">Retry</button>
      </div>

      <DomainFilters
        :domain-input="domainInput"
        :registrar="registrar"
        :status="status"
        :expiration="expiration"
        :registrar-options="registrarOptions"
        :disabled="loading"
        @update:domain-input="domainInput = $event"
        @update:registrar="registrar = $event"
        @update:status="status = $event"
        @update:expiration="expiration = $event"
        @clear="clearFilters"
      />

      <p v-if="resultsSummary" class="meta" aria-live="polite">{{ resultsSummary }}</p>

      <div class="layout" :class="{ 'layout--split': selectedDomain }">
        <div class="layout__main">
          <DomainTable
            :rows="filteredDomains"
            :loading="loading"
            :selected-domain="selectedDomain"
            :empty-message="emptyMessage"
            @select="selectDomain"
          />
        </div>
        <div v-if="selectedDomain" class="layout__panel">
          <DomainDetailsPanel :record="selectedDomain" @close="selectDomain(null)" />
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped lang="scss">
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.app__header {
  padding: 1.5rem 1.5rem 0.5rem;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(180deg, var(--color-surface) 0%, var(--color-bg) 100%);
}

.app__title {
  margin: 0;
  font-size: 1.35rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.app__lede {
  margin: 0.35rem 0 1rem;
  color: var(--color-text-muted);
  font-size: 0.95rem;
  max-width: 42rem;
}

.app__main {
  flex: 1;
  padding: 1.25rem 1.5rem 2rem;
  min-width: 0;
}

.banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.85rem 1rem;
  border-radius: var(--radius);
  margin-bottom: 1rem;
  font-size: 0.92rem;
}

.banner--error {
  background: rgba(240, 113, 120, 0.12);
  border: 1px solid rgba(240, 113, 120, 0.35);
  color: var(--color-text);
}

.btn {
  font: inherit;
  cursor: pointer;
  border-radius: 6px;
  padding: 0.45rem 0.85rem;
  border: 1px solid transparent;
}

.btn--primary {
  background: var(--color-accent);
  color: #0b0f14;
  font-weight: 600;

  &:hover {
    background: var(--color-accent-hover);
  }
}

.meta {
  margin: 0 0 0.65rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.layout {
  display: flex;
  gap: 0;
  align-items: stretch;
  min-height: 360px;
}

.layout--split .layout__main {
  min-width: 0;
}

.layout__main {
  flex: 1;
  min-width: 0;
}

.layout__panel {
  width: min(100%, 380px);
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

@media (max-width: 900px) {
  .layout {
    flex-direction: column;
  }

  .layout__panel {
    width: 100%;
    border-top: 1px solid var(--color-border);
  }
}
</style>
