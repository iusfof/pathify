# Architecture

## Package Shape

Pathify builds from `src/` into `dist/` with `tsup`.

Published entry points:

- `pathify`: public API exports.
- `pathify/build-path`: runtime helper used by generated files.
- `pathify` CLI: exposed through the `bin.pathify` package field.

The package supports ESM and CommonJS consumers for public subpaths.

## Runtime Units

- Public API: validates options, discovers routes, resolves route types, generates code, and writes output.
- CLI: parses flags and forwards normalized options to the same public API.
- Route discovery: scans source directories recursively and produces deterministic route models.
- Route model: derives route keys, pathnames, and dynamic path parameter names.
- Code generation: emits TypeScript or JavaScript `PATHS` output without a formatter dependency.
- `buildPath`: replaces dynamic path parameters and composes search and hash values.
- Type extraction: reads direct `Search` and `Hash` exports, then resolves re-exported aliases through the nearest
  `tsconfig.json`.

## Build Tool

`tsup` compiles ESM, CommonJS, source maps, and type declarations. TypeScript remains the source of truth for strict
type checking through `npm run typecheck`.

## Runtime Dependencies

Pathify currently has no external runtime dependencies. The TypeScript compiler API is used from the existing
development dependency and bundled by the build.
