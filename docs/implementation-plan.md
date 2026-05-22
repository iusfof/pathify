# Pathify Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Pathify as a TypeScript library and CLI that generates `PATHS` helpers from a route file tree.

**Architecture:** Keep the implementation split into focused units: option validation, route discovery, route model
creation, code generation, output writing, CLI parsing, and `buildPath`. Add type extraction incrementally and leave
aliased `Search` and `Hash` re-export support for the final phase.

**Tech Stack:** TypeScript, Node.js `fs` and `path`, `tsup`, Vitest, ESLint, Prettier. Do not add dependencies without
explicit user approval.

---

## File Structure

- `src/index.ts`: public exports for `pathify` and shared public types.
- `src/pathify.ts`: validates options, coordinates scanning, generation, and writing output.
- `src/build-path.ts`: runtime helper exported as `pathify/build-path`.
- `src/cli.ts`: CLI entrypoint and process exit handling.
- `src/options.ts`: option normalization and validation.
- `src/routes/discover-routes.ts`: recursive source scanning and ignore handling.
- `src/routes/route-model.ts`: route key, pathname, and path parameter derivation.
- `src/generate/generate-paths.ts`: TypeScript and JavaScript output generation.
- `src/types/extract-route-types.ts`: direct `Search` and `Hash` extraction.
- `src/types/resolve-exported-types.ts`: aliased import and re-export resolution; implement last.
- `test/build-path.test.ts`: `buildPath` behavior.
- `test/fixtures/`: route trees used by generator tests.
- `test/pathify.test.ts`: public API integration tests.
- `test/cli.test.ts`: CLI behavior.
- `test/types.test.ts`: `Search` and `Hash` type extraction tests.
- `package.json`: add `bin`, build entries, and export subpaths.
- `tsup.config.ts`: include public, CLI, and `build-path` entries.
- `docs/requirements.md`: keep requirements current when decisions change.
- `docs/open-questions.md`: remove or resolve questions as decisions are made.

## Phase 1: Replace Boilerplate With Public API Skeleton

- [ ] Update `src/index.ts` to export `pathify`, `PathifyOptions`, `PathifyMode`, and `buildPath`.
- [ ] Create `src/pathify.ts` with a minimal async `pathify(options: PathifyOptions): Promise<void>` that validates
      required fields and throws clear errors.
- [ ] Create `src/options.ts` with `normalizeOptions(options, cwd)` that resolves `source` and `output`, defaults `mode`
      to `'ts'`, and compiles string `ignore` values into `RegExp`.
- [ ] Replace `test/index.test.ts` with option validation tests.
- [ ] Run `npm run test` and confirm the old greeting tests are gone.
- [ ] Commit: `feat: add pathify public api skeleton`.

## Phase 2: Implement `buildPath`

- [ ] Write failing tests in `test/build-path.test.ts` for root paths, static paths, one param, multiple params, search,
      hash, missing params, encoding, and extra query values.
- [ ] Implement `src/build-path.ts`.
- [ ] Add the `./build-path` export to `package.json`.
- [ ] Add `src/build-path.ts` to `tsup.config.ts` entries.
- [ ] Run `npm run typecheck` and `npm run test`.
- [ ] Commit: `feat: add buildPath helper`.

## Phase 3: Discover Routes From The Source Tree

- [ ] Create fixtures under `test/fixtures/basic-pages/` that match the basic example in `docs/requirements.md`.
- [ ] Write route discovery tests for supported extensions, index files, non-index files, nested folders, dynamic
      `:param` folders, ignore patterns, and deterministic ordering.
- [ ] Implement `src/routes/discover-routes.ts`.
- [ ] Implement `src/routes/route-model.ts`.
- [ ] Run `npm run test`.
- [ ] Commit: `feat: discover routes from source tree`.

## Phase 4: Generate TypeScript And JavaScript Output

- [ ] Write tests in `test/pathify.test.ts` that call `pathify({source, output})` against fixtures and compare generated
      TypeScript output.
- [ ] Write tests for `mode: 'js'` that confirm type declarations and annotations are omitted.
- [ ] Implement `src/generate/generate-paths.ts`.
- [ ] Update `src/pathify.ts` to create the output directory and write generated code.
- [ ] Keep generated output deterministic and formatted by the generator itself without adding a formatter dependency.
- [ ] Run `npm run typecheck`, `npm run test`, and `npm run build`.
- [ ] Commit: `feat: generate paths output`.

## Phase 5: Add CLI

- [ ] Add a `bin` field in `package.json` for `pathify`.
- [ ] Add `src/cli.ts` with long flags, short flags, validation errors, and `--help`.
- [ ] Update `tsup.config.ts` to build the CLI entry.
- [ ] Write `test/cli.test.ts` for help output, required flags, invalid mode, short flags, long flags, and ignore
      forwarding.
- [ ] Ensure the CLI calls the same `pathify` function as library usage.
- [ ] Run `npm run typecheck`, `npm run test`, and `npm run build`.
- [ ] Commit: `feat: add pathify cli`.

## Phase 6: Extract Direct Local `Search` And `Hash` Types

- [ ] Add fixtures with direct `export type Search = ...` and `export type Hash = ...` declarations.
- [ ] Write tests proving generated TypeScript route methods include `search` and `hash` parameters.
- [ ] Implement `src/types/extract-route-types.ts` for direct exported type aliases and interfaces.
- [ ] Update `src/generate/generate-paths.ts` to include extracted types in method signatures and `buildPath` params.
- [ ] Ensure JavaScript output ignores TypeScript-only extracted type annotations.
- [ ] Run `npm run typecheck`, `npm run test`, and `npm run build`.
- [ ] Commit: `feat: use direct route Search and Hash types`.

## Phase 7: Resolve Aliased Imports And Re-Exports Last

- [ ] Add fixtures with `tsconfig.json` path aliases and route files that re-export `Search` and `Hash`.
- [ ] Write tests for `export type {Search, Hash} from '@template/pages/main'`.
- [ ] Implement `src/types/resolve-exported-types.ts` using TypeScript compiler APIs already available through the
      existing `typescript` dev dependency.
- [ ] Resolve aliases from the nearest project `tsconfig.json`.
- [ ] Preserve a clear error when a re-exported type cannot be resolved.
- [ ] Update generator tests for the advanced example in `docs/requirements.md`.
- [ ] Run `npm run typecheck`, `npm run test`, and `npm run build`.
- [ ] Commit: `feat: resolve re-exported Search and Hash types`.

## Phase 8: Documentation, Package Validation, And Cleanup

- [ ] Update `README.md` from planned usage to implemented usage.
- [ ] Update `docs/architecture.md`, `docs/testing.md`, and `docs/release.md` if implementation changes package shape.
- [ ] Resolve answered items in `docs/open-questions.md`.
- [ ] Ask the user for confirmation before deleting or archiving anything from `docs/removal-candidates.md`.
- [ ] Run `npm run check`.
- [ ] Commit: `docs: finalize pathify implementation docs`.

## Verification Before Release

- [ ] `npm run typecheck`
- [ ] `npm run lint`
- [ ] `npm run format:check`
- [ ] `npm run test`
- [ ] `npm run build`
- [ ] `npm run package:check`
- [ ] `npm run check`
