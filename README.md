# Pathify

<p align="center">
  <img src="./assets/pathify-logo.png" alt="Pathify logo" width="180" />
</p>

Pathify generates a `PATHS` object from a file-system route tree. It ships as a TypeScript library, a CLI, and a runtime
`buildPath` helper used by generated files.

## Install

```sh
npm install pathify
```

## Library Usage

Use `pathify()` during a build step, setup script, or local code generation command. It scans your route source
directory and writes a generated `PATHS` module to the output file you choose.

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

### Generate Paths From A Route Tree

Given this route tree:

```text
/pages
  /index.ts
  /auth
    /index.tsx
  /orders
    /index.js
    /:orderId
      /index.ts
      /details
        /index.ts
```

Run Pathify:

```ts
import {pathify} from 'pathify';

await pathify({
  source: './pages',
  output: './src/consts/paths.ts',
});
```

The generated file exports `PATHS`:

```ts
import {buildPath} from 'pathify/build-path';

type QueryValue = string | number;

export const PATHS = {
  root: () => buildPath('/'),
  auth: () => buildPath('/auth'),
  orders: () => buildPath('/orders'),
  orders_orderId: (orderId: QueryValue) => buildPath('/orders/:orderId', {query: {orderId}}),
  orders_orderId_details: (orderId: QueryValue) => buildPath('/orders/:orderId/details', {query: {orderId}}),
};
```

### Use Generated Paths

Import `PATHS` from your generated file and call route methods where you build links, redirects, or navigation targets.

```ts
import {PATHS} from './consts/paths';

const orderPath = PATHS.orders_orderId(42);

console.log(orderPath);
// {
//   pathname: '/orders/:orderId',
//   query: {orderId: 42},
//   path: '/orders/42'
// }
```

Each method returns the object produced by `buildPath()`:

- `pathname`: the original route pathname.
- `query`: path parameters passed to the method, when present.
- `search`: serialized query string, when present.
- `hash`: hash value without a leading `#`, when present.
- `path`: the final path string.

### Search And Hash Types

Route files can export `Search` and `Hash` types. Pathify includes them in generated TypeScript method signatures and
passes the runtime values to `buildPath()`.

```ts
// pages/orders/:orderId/index.ts
export type Search = {tab: 'summary' | 'details'};
export type Hash = 'items' | 'history';
```

Generated usage:

```ts
PATHS.orders_orderId(42, {tab: 'details'}, 'history').path;
// '/orders/42?tab=details#history'
```

Pathify also resolves type re-exports through the nearest `tsconfig.json` path aliases:

```ts
export type {Search, Hash} from '@template/pages/main';
```

### JavaScript Output

Set `mode: 'js'` to emit JavaScript without TypeScript-only declarations or parameter annotations.

```ts
await pathify({
  source: './pages',
  output: './src/consts/paths.js',
  mode: 'js',
});
```

### Ignore Routes

Use `ignore` to skip folders or files. String values are compiled with `new RegExp(value)`.

```ts
await pathify({
  source: './pages',
  output: './src/consts/paths.ts',
  ignore: '(^|/)drafts(/|$)',
});
```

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
