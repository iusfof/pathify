# Open Questions

These questions should be answered before or during implementation. They are intentionally documented instead of
blocking the current requirements and planning pass.

1. Should the npm package name be the unscoped `pathify`, or should publication use a scoped package if `pathify` is not
   available on npm?
2. Should `output: './consts/paths'` automatically append `.ts` or `.js` based on `mode`, or must users pass the full
   filename including extension?
3. Should non-index files beyond `.ts`, `.tsx`, `.js`, and `.jsx` be treated as routes?
4. Should files with route-adjacent names such as `_app.tsx`, `_document.tsx`, `layout.tsx`, `loading.tsx`, or
   `error.tsx` be ignored by default?
5. How should conflicting route keys be handled, for example `foo-bar.ts` and `foo_bar.ts` both normalizing to
   `foo_bar`?
6. Should generated route keys preserve camelCase from folder and file names, or normalize everything to a single casing
   convention?
7. Should dynamic folder names support only `:param`, or also framework conventions such as `[param]` and `$param`?
8. Should `ignore` match absolute paths, source-relative paths, POSIX-normalized paths, or all of them?
9. Should `buildPath` throw when `query` contains extra keys that are not used by the pathname?
10. Should `search` values support arrays, nested objects, booleans, null, and undefined, or only values accepted
    directly by `URLSearchParams` after string conversion?
11. Should hashes be URL-encoded by `buildPath`, or passed through unchanged?
12. Should `Search` and `Hash` route method parameters be optional when their type permits optional values?
13. Should generated JavaScript include JSDoc for editor hints?
14. Should the CLI accept a config file in a later version, or stay flag-only for the first release?
15. Should generated output include a header warning users not to edit the file manually?
