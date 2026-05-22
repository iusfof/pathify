# Pathify

Pathify is a planned TypeScript library that will generate type-safe navigation path helpers from a user-provided folder
and file structure.

## Planned Features

- Generate a `PATHS` object from a source route directory.
- Support TypeScript and JavaScript output modes.
- Provide a `buildPath` helper for path params, search params, and hashes.
- Expose both library and CLI usage.
- Support optional ignore patterns.
- Defer imported or re-exported `Search` and `Hash` type extraction to the final implementation phase.

## Commands

```sh
npm run typecheck
npm run lint
npm run format:check
npm run test
npm run build
npm run package:check
npm run check
```

## Planned Library Usage

```ts
import {pathify} from 'pathify';

pathify({
  source: './pages',
  output: './consts/paths',
});
```

## Current Status

The repository has been renamed and documented for Pathify, but the implementation still contains the initial
boilerplate example. See `docs/requirements.md`, `docs/implementation-plan.md`, and `docs/open-questions.md` before
starting implementation.

## Documentation

Project documentation lives in `docs/`.
