# Pathify Requirements

## Product Goal

Pathify must generate a type-safe `PATHS` variable whose methods build navigation paths from a user-selected folder and
file structure.

The first implementation should prioritize deterministic generation, clear output, testability, and a small dependency
surface. Imported or re-exported `Search` and `Hash` type resolution must be implemented in the final phase.

## Public API

Pathify must expose a library function:

```ts
import {pathify} from 'pathify';

pathify({
  source: './pages',
  output: './consts/paths',
});
```

Accepted options:

```ts
type PathifyMode = 'ts' | 'js';

type PathifyOptions = {
  source: string;
  output: string;
  mode?: PathifyMode;
  ignore?: RegExp | string;
};
```

Requirements:

- `source` accepts relative or absolute paths.
- `output` accepts relative or absolute paths.
- `mode` defaults to `'ts'`.
- `ignore` accepts either a `RegExp` or a string used to construct a `RegExp`.
- The public API writes generated output to the requested file path.
- The public API must create the output directory when it does not exist.
- The public API must report validation, filesystem, parse, and write errors with actionable messages.

## CLI

Pathify must expose a CLI command:

```sh
pathify --source './pages' --output './consts/paths'
```

Supported flags:

- `--source`, `-s`: source folder.
- `--output`, `-o`: output file.
- `--mode`, `-m`: `ts` or `js`; defaults to `ts`.
- `--ignore`, `-i`: ignore pattern string.
- `--help`, `-h`: print usage help and exit without generating files.

CLI requirements:

- Missing required flags must produce a non-zero exit code and a clear error.
- Invalid `mode` must produce a non-zero exit code and list allowed values.
- `--help` must print examples for both long and short flags.
- The CLI must use the same implementation path as the public API after option parsing.

## Generated Routes

Pathify must scan the source directory and create a route for supported files:

- `index.ts`
- `index.tsx`
- `index.js`
- `index.jsx`
- Other supported route files are open questions until confirmed.

Route mapping requirements:

- A root `index` file generates `root`.
- A nested `index` file generates a key from folder segments.
- A non-index file generates a key from folder segments plus the file basename.
- A dynamic segment such as `:orderId` remains `:orderId` in the pathname.
- Dynamic segment names become method parameters.
- Generated route keys join normalized segments with `_`.
- The output order must be deterministic.
- Ignored paths must not contribute routes.

Example:

```text
/pages
  /index.ts
  /auth
    /index.tsx
  /orders
    /:orderId
      /index.ts
      /details
        /index.ts
        /:detailId
          /index.ts
    /index.js
  /faq
    /index.jsx
    /foo.ts
```

Expected TypeScript output shape:

```ts
import {buildPath} from 'pathify/build-path';

type QueryValue = string | number;

export const PATHS = {
  root: () => buildPath('/'),
  auth: () => buildPath('/auth'),
  orders: () => buildPath('/orders'),
  orders_orderId: (orderId: QueryValue) => buildPath('/orders/:orderId', {query: {orderId}}),
  orders_orderId_details: (orderId: QueryValue) => buildPath('/orders/:orderId/details', {query: {orderId}}),
  orders_orderId_details_detailId: (orderId: QueryValue, detailId: QueryValue) =>
    buildPath('/orders/:orderId/details/:detailId', {query: {orderId, detailId}}),
  faq: () => buildPath('/faq'),
  faq_foo: () => buildPath('/faq/foo'),
};
```

## JavaScript Output Mode

When `mode` is `'js'`, generated output must omit TypeScript-only syntax.

Expected differences from TypeScript output:

- No `type QueryValue` declaration.
- No parameter type annotations.
- Runtime imports and route method bodies remain equivalent.

## `buildPath` Helper

Pathify must expose `buildPath` from `pathify/build-path`.

Types:

```ts
type QueryValueObject = Record<string, string | number>;
type SearchValueObject = Record<string | number, unknown>;

type BuildPath = (
  pathname: string,
  params?: {
    query?: QueryValueObject;
    search?: SearchValueObject;
    hash?: string;
  },
) => {
  pathname: string;
  query?: QueryValueObject;
  search?: string;
  hash?: string;
  path: string;
};
```

Runtime requirements:

- Replace every `:param` segment in `pathname` with the matching `query` value.
- Encode path parameter values for URL path safety.
- Preserve `pathname` in the returned object.
- Include `query` in the returned object only when it was provided.
- Convert `search` to a URL query string with `URLSearchParams`.
- Include `hash` without a leading `#` in the returned object.
- Build `path` as `resolvedPathname`, optional `?search`, and optional `#hash`.
- Throw a clear error if a pathname parameter is missing from `query`.
- Ignore extra query values that do not appear in the pathname unless a future requirement changes this behavior.

## `Search` And `Hash` Type Support

Generated TypeScript route methods must include optional advanced type parameters when route files export these types:

- `Search`: object type used as the route method `search` parameter.
- `Hash`: string-compatible type used as the route method `hash` parameter.

Direct export example:

```ts
export type Search = {a: number; b: string};
```

Expected generated route method:

```ts
root: (search: {a: number; b: string}) => buildPath('/', {search});
```

Re-export example:

```ts
export type {Search, Hash} from '@template/pages/main';
```

Expected generated route method:

```ts
root: (search: {a: number; b: string}, hash: 'hello' | 'prices' | 'faq' | 'contacts') => buildPath('/', {search, hash});
```

Implementation priority:

1. Implement route generation without `Search` and `Hash`.
2. Add direct local `Search` and `Hash` export extraction.
3. Add aliased import and type re-export resolution last.

## Current Repository Alignment

The repository has been renamed from the initial boilerplate metadata to Pathify. The initial `createGreeting` source
and test are still present and are candidates for replacement during implementation, not deletion without confirmation.

## Non-Goals For The First Implementation

- Framework-specific route conventions beyond the confirmed file and folder mapping.
- Runtime routing or navigation integration.
- Watching the filesystem for changes.
- Formatting with a new dependency unless the user explicitly approves it.
- Resolving imported `Search` and `Hash` types before the final implementation phase.
