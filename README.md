# Pathify

Pathify generates a `PATHS` object from a file-system route tree. It ships as a TypeScript library, a CLI, and a runtime
`buildPath` helper used by generated files.

## Install

```sh
npm install pathify
```

## Library Usage

```ts
import {pathify} from 'pathify';

await pathify({
  source: './pages',
  output: './consts/paths.ts',
});
```

Options:

- `source`: route source directory. Relative paths resolve from the current working directory.
- `output`: generated file path. Pass the full filename, including `.ts` or `.js`.
- `mode`: `'ts'` or `'js'`. Defaults to `'ts'`.
- `ignore`: optional `RegExp` or string pattern for ignored absolute or source-relative paths.

## CLI Usage

```sh
pathify --source ./pages --output ./consts/paths.ts
pathify -s ./pages -o ./consts/paths.js -m js
```

Supported flags:

- `--source`, `-s`
- `--output`, `-o`
- `--mode`, `-m`
- `--ignore`, `-i`
- `--help`, `-h`

## Route Mapping

Pathify scans `.ts`, `.tsx`, `.js`, and `.jsx` files.

```text
/pages
  /index.ts
  /orders
    /:orderId
      /index.ts
```

Generates:

```ts
import {buildPath} from 'pathify/build-path';

type QueryValue = string | number;

export const PATHS = {
  root: () => buildPath('/'),
  orders_orderId: (orderId: QueryValue) => buildPath('/orders/:orderId', {query: {orderId}}),
};
```

Route files can export direct or re-exported `Search` and `Hash` types. Pathify resolves direct exports and aliased
re-exports through the nearest `tsconfig.json`.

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
