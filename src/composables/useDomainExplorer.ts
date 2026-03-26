import { computed, onMounted, ref, watch } from 'vue'
import { fetchDomains } from '../api/domains'
import type { DomainRecord } from '../types/domain'
import {
  filterDomains,
  type DomainFilters,
  type ExpirationFilterValue,
  type StatusFilterValue,
  uniqueRegistrars,
} from '../utils/filterDomains'

const DEBOUNCE_MS = 280

export function useDomainExplorer() {
  const domainInput = ref('')
  const domainQuery = ref('')
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  watch(domainInput, (value) => {
    if (debounceTimer) {
      clearTimeout(debounceTimer)
    }
    debounceTimer = setTimeout(() => {
      domainQuery.value = value
      debounceTimer = null
    }, DEBOUNCE_MS)
  })

  const registrar = ref('')
  const status = ref<StatusFilterValue>('')
  const expiration = ref<ExpirationFilterValue>('')

  const domains = ref<DomainRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const selectedDomain = ref<DomainRecord | null>(null)

  const filterState = computed<DomainFilters>(() => ({
    domainQuery: domainQuery.value,
    registrar: registrar.value,
    status: status.value,
    expiration: expiration.value,
  }))

  const filteredDomains = computed(() =>
    filterDomains(domains.value, filterState.value),
  )

  const registrarOptions = computed(() => uniqueRegistrars(domains.value))

  watch(filteredDomains, (list) => {
    const sel = selectedDomain.value
    if (!sel) return
    if (!list.some((d) => d.domain === sel.domain)) {
      selectedDomain.value = null
    }
  })

  async function load() {
    loading.value = true
    error.value = null
    try {
      domains.value = await fetchDomains()
    } catch (e) {
      const message =
        e instanceof Error ? e.message : 'Something went wrong while loading domains.'
      error.value = message
      domains.value = []
    } finally {
      loading.value = false
    }
  }

  function selectDomain(row: DomainRecord | null) {
    selectedDomain.value = row
  }

  function clearFilters() {
    domainInput.value = ''
    domainQuery.value = ''
    registrar.value = ''
    status.value = ''
    expiration.value = ''
  }

  onMounted(() => {
    void load()
  })

  return {
    domainInput,
    domainQuery,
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
  }
}
