# Testing

## Unit And Integration Tests

Run tests with:

```sh
npm run test
```

The Vitest suite covers:

- option validation and normalization
- `buildPath`
- route discovery and route models
- generated TypeScript and JavaScript output
- CLI parsing and error handling
- direct and aliased `Search` and `Hash` type resolution

Run coverage with:

```sh
npm run test:coverage
```

## Full Verification

Before finalizing a task or publishing a package, run:

```sh
npm run check
```

This command runs type checking, linting, formatting checks, tests, the build, and package validation.

## Package Validation

`npm run package:check` verifies package contents with `npm pack --dry-run` and checks the published package shape with
`publint`.
