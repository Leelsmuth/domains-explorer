# AI usage

## Tools

- **Cursor** (AI-assisted editing in the IDE) was used for this project.

## What the AI helped with

- **Scaffolding**: Vite + Vue 3 + TypeScript project layout, Vitest configuration, and test file structure.
- **Boilerplate**: Initial component structure, composable shape, and mock API pattern (delay + occasional failure).
- **Tests**: Suggestions for Vitest + Vue Test Utils patterns, including module mocking for `fetchDomains`.
- **Documentation**: Drafting README sections and API proposal outline (manually reviewed and adjusted).

## What was changed or verified manually

- **Mock wiring**: Integration tests required correcting the `vi.mock` / `vi.hoisted` pattern so the mocked `fetchDomains` matched the real export and resolved data correctly.
- **UX details**: Side panel behavior, clearing selection when the selected row disappears from filtered results, and empty vs error copy.
- **Styling**: SCSS variables, layout breakpoints, and table readability were tuned by hand.
- **Data**: Seed records and edge cases (null nameservers, missing `updated_at`) were chosen explicitly.

## How output was validated

- `npm run build` — TypeScript + Vite production build passes.
- `npm run test:run` — unit, component, and integration tests pass.
- Manual smoke check in the browser: load, filter, open/close details, retry after error.
