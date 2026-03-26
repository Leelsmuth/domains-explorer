# Domain Records Explorer

Internal-facing Vue 3 app to search, filter, and inspect domain records for support investigations.

## Setup

```bash
npm install
npm run dev
```

Run the test suite:

```bash
npm run test:run
```

Production build:

```bash
npm run build
```

## Approach

The app is a **read-only inspection tool**: users load a list of domains, narrow it with filters, and open a **side panel** for full detail without losing table context.

- **Mock API** ([`src/api/domains.ts`](src/api/domains.ts)) simulates latency and occasional failures so loading and error paths are realistic.
- **Client-side filtering** ([`src/utils/filterDomains.ts`](src/utils/filterDomains.ts)) keeps the first iteration simple; the README section below describes how a backend would take over at scale.
- **State** lives in composables ([`src/composables/useDomainExplorer.ts`](src/composables/useDomainExplorer.ts)) using Vue’s `ref` / `computed` / `watch` only—no global store, to keep dependencies minimal.
- **Two dimensions** ([`src/utils/derivedStatus.ts`](src/utils/derivedStatus.ts), [`src/utils/statusLabels.ts`](src/utils/statusLabels.ts)): the mock API only exposes the three simplified **operational** statuses. **Past expiry date** (registration term / `expires_at` before “now”) is a separate boolean (`isExpired`) so a row can show e.g. **Client hold** and **Past expiry date** at once—mirroring how real systems keep registry/EPP workflow separate from registration-term dates.
- **Filters** treat **API status** and **expiry date** independently (see [`filterDomains.ts`](src/utils/filterDomains.ts)).

## Component structure

| Area | Responsibility |
|------|----------------|
| [`App.vue`](src/App.vue) | Page layout, error banner with retry, results summary, wires composable to child components |
| [`DomainFilters.vue`](src/components/DomainFilters.vue) | Domain search (debounced), registrar, **API status**, and **expiry date** (past / not past) filters |
| [`DomainTable.vue`](src/components/DomainTable.vue) | Accessible table, loading overlay, empty states, row selection |
| [`DomainDetailsPanel.vue`](src/components/DomainDetailsPanel.vue) | Full record detail, registrar vs calendar lines, nameservers |
| [`DomainStatusBadge.vue`](src/components/DomainStatusBadge.vue) | Primary chip from **API status**; secondary **Past expiry date** chip when `expires_at` is in the past (tooltips clarify the two axes) |
| [`useDomainExplorer`](src/composables/useDomainExplorer.ts) | Fetch lifecycle, filters, debounced domain query, selected row + auto-clear when filtered out |
| [`api/domains.ts`](src/api/domains.ts) | Mock `fetchDomains` (replace with HTTP client later) |
| [`utils/filterDomains.ts`](src/utils/filterDomains.ts) | Pure filter helpers (unit-tested); `status` + `expiration` axes |
| [`utils/derivedStatus.ts`](src/utils/derivedStatus.ts) | `isExpired`, `getDomainState` — calendar condition independent of `status` |

## Assumptions

- **Dataset size** is small enough that loading all rows once and filtering in the browser is acceptable for this exercise.
- **Dates** in mock data are ISO 8601 strings; the UI formats them in the **user’s local timezone** via `Intl.DateTimeFormat`. **`isExpired`** compares `expires_at` to “now” as UTC instants via `Date`.
- **No authentication** or role-based UI; the brief focuses on data exploration.
- **Incomplete records** (null nameservers, missing `updated_at`) are possible; the UI shows placeholders instead of breaking.
- **Operational status vs expiration**: In production, registry **EPP-style** states and **registration term / lifecycle** are separate concerns. This app keeps the brief’s **three API statuses** and derives **`isExpired` only from `expires_at`** on the client. A domain can show **both** `clientHold` (or `pendingTransfer`) **and** **past expiry date**; neither replaces the other. Copy avoids the word “Expired” alone next to “Active” so it is not read as a single contradictory status. **Grace, redemption, and pending-delete** phases are **not** modeled—naive calendar comparison is a deliberate simplification for the exercise.

In a production system, I would model expiration and lifecycle with **explicit backend fields** (registry statuses, phase, phase end dates) rather than inferring everything from a single date—see **Future improvements**.

## Tradeoffs

| Decision | Tradeoff |
|----------|----------|
| Client-side filtering | Fast to ship and test; not suitable for very large datasets without server-side filters and pagination. |
| Side panel vs dedicated route | Keeps list context for internal triage; deep-linking to a specific domain would need a route + ID (see Future improvements). |
| Plain CSS/SCSS, no UI framework | Full control and small bundle; more manual layout and accessibility work. |
| Composables instead of Pinia | Fewer dependencies; a shared cache or cross-route state would justify a store. |

## Backend API proposal

Ideal contract for a real backend (REST, JSON).

### Endpoint

`GET /api/v1/domains`

### Query parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `q` | string | Substring or prefix match on FQDN (implementation-defined; document whether it is `contains` vs `starts with`). |
| `registrar` | string | Exact match on registrar name (or stable registrar ID if the system uses IDs). |
| `status` | enum | One of `active`, `clientHold`, `pendingTransfer` (operational / simplified). |
| `calendar_expired` | boolean | Optional: precomputed “past `expires_at`” if the API prefers not to leave it to clients. |
| `sort` | string | e.g. `expires_at:asc`, `domain:asc`. |
| `page` | integer | 1-based page index when using offset pagination. |
| `page_size` | integer | Max page size capped (e.g. 100). |

**Alternative:** cursor-based pagination with `cursor` + `limit` for large, frequently changing datasets.

### Response shape

```json
{
  "data": [
    {
      "domain": "example.com",
      "registrar": "Example Registrar",
      "status": "active",
      "created_at": "2018-03-12T10:00:00.000Z",
      "expires_at": "2026-09-01T00:00:00.000Z",
      "nameservers": ["ns1.example.com", "ns2.example.com"],
      "updated_at": "2025-02-01T14:22:00.000Z"
    }
  ],
  "meta": {
    "total": 12450,
    "page": 1,
    "page_size": 50
  }
}
```

### Filtering strategy at scale

- Index **registrar** and **status** for equality filters.
- For **domain** search, use a dedicated search strategy (prefix btree, trigram/GIN for `contains`, or external search) depending on product requirements; avoid leading-wildcard scans on huge tables.
- Apply **server-side filtering and sorting** before pagination so pages stay stable.

### Error responses

Consistent JSON error object, for example:

```json
{
  "error": {
    "code": "RATE_LIMITED",
    "message": "Too many requests",
    "details": { "retry_after_seconds": 30 }
  }
}
```

Use HTTP status codes appropriately: `400` validation, `401`/`403` authz, `429` throttling, `500` unexpected failures.

## Future improvements

- **Richer domain model from the backend**: multiple **registry / EPP statuses**, a **lifecycle phase** enum (`expired_grace`, `redemption`, `pending_delete`, …), booleans such as **`is_delegated`**, **`transfer_pending`**, and **explicit phase end timestamps**—instead of a single flat `status` and client-only calendar logic.
- **Server-side filtering, sorting, and pagination** with the API above; virtualized table for huge result sets.
- **Deep links** (`/domains/:domain` or query param) for sharing and support tickets.
- **Stronger accessibility**: focus management when opening/closing the panel, more `aria-*` on the table and filters.
- **E2E smoke tests** (Playwright/Cypress) for the main happy path.
- **Response caching** for repeated queries if the backend is slow or rate-limited.

## AI usage

See [`AI_USAGE.md`](AI_USAGE.md).
