import type { DomainRecord } from '../types/domain'
import { SEED_DOMAINS } from './seedDomains'

/** Simulated failure rate for the mock API (0–1). Tunable for demos. */
export const MOCK_FAILURE_RATE = 0.08

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Mock fetch of all domain records. Simulates latency and occasional failures.
 * Replace with real HTTP client when a backend is available.
 */
export async function fetchDomains(): Promise<DomainRecord[]> {
  const latencyMs = 450 + Math.random() * 550
  await delay(latencyMs)

  if (Math.random() < MOCK_FAILURE_RATE) {
    throw new Error('Unable to load domain records. Please try again.')
  }

  return SEED_DOMAINS.map((row) => ({ ...row }))
}
