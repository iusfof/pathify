# Architecture

## Package Shape

Pathify is a TypeScript library and CLI package that builds from `src/` into `dist/`.

The published package supports both ESM and CommonJS consumers:

- ESM entry: `dist/index.js`
- CommonJS entry: `dist/index.cjs`
- Type declarations: `dist/index.d.ts`

The package `exports` map points consumers to the correct entry for each module system. The implementation plan also
adds a `pathify/build-path` subpath for generated files.

## Planned Runtime Units

- Public API: validates options and coordinates route discovery, type extraction, code generation, and writing output.
- CLI: parses command-line flags and forwards normalized options to the public API.
- Route discovery: scans the user-provided source directory and derives route keys, pathnames, and path params.
- Code generation: emits TypeScript or JavaScript output for the generated `PATHS` object.
- `buildPath`: builds `{pathname, query, search, hash, path}` objects for generated route methods.
- Type extraction: detects local `Search` and `Hash` exports first, then adds aliased import and re-export support in
  the final implementation phase.

## Build Tool

`tsup` compiles the source, emits source maps, and generates declaration files. The TypeScript compiler is still used
for strict type checking through `npm run typecheck`.

## Runtime Dependencies

Pathify currently has no runtime dependencies. Add runtime dependencies only after explicit user approval.
