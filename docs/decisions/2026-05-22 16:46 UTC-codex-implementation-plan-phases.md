- Context: Pathify needed all implementation-plan phases completed from library API through CLI, generation, type
  extraction, and docs.
- Decision: Implement the package without new dependencies, keep output filename explicit, support `.ts`, `.tsx`, `.js`,
  and `.jsx` routes, use deterministic pathname ordering with root first, match ignore patterns against absolute and
  POSIX source-relative paths, and resolve re-exported route types through the nearest `tsconfig.json`.
- Consequences: Generated output is stable and test-covered, JavaScript mode omits TypeScript annotations, and
  unresolved re-exported types produce actionable errors. Conflict handling for duplicate route keys remains a
  documented follow-up decision.
- Status: accepted
