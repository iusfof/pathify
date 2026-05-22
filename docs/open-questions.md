# Open Questions

## Resolved For The Initial Implementation

1. The package metadata uses the unscoped `pathify` name.
2. `output` must include the full filename and extension.
3. Route files are `.ts`, `.tsx`, `.js`, and `.jsx`.
4. Route-adjacent framework files are not ignored by default; users can pass `ignore`.
5. Route keys preserve alphanumeric casing and normalize non-alphanumeric separators to `_`.
6. Dynamic segments support the `:param` convention.
7. `ignore` matches absolute paths and POSIX-normalized source-relative paths.
8. `buildPath` ignores extra `query` keys.
9. `search` values are stringified through `URLSearchParams`; `undefined` values are omitted.
10. Hashes are stored without a leading `#` and otherwise passed through unchanged.
11. Generated `Search` and `Hash` route method parameters are required when the route exports those types.
12. JavaScript output does not include TypeScript annotations or JSDoc.
13. The CLI is flag-only for the first release.
14. Generated output does not include a header.

## Remaining

1. Confirm npm availability for the unscoped `pathify` package before first publication.
2. Decide whether conflicting route keys should throw during generation or follow another conflict policy.
