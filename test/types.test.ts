import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {describe, expect, it} from 'vitest';

import {extractRouteTypes} from '../src/types/extract-route-types.js';
import {resolveRouteTypes} from '../src/types/resolve-exported-types.js';

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const fixturesRoot = path.join(testRoot, 'fixtures', 'typed-pages');
const aliasedFixturesRoot = path.join(testRoot, 'fixtures', 'aliased-pages');

describe('extractRouteTypes', () => {
  it('extracts direct exported Search and Hash type aliases', async () => {
    await expect(extractRouteTypes(path.join(fixturesRoot, 'index.ts'))).resolves.toEqual({
      search: '{a: number; b: string}',
      hash: "'intro' | 'pricing'",
    });
  });

  it('extracts direct exported Search interfaces', async () => {
    await expect(
      extractRouteTypes(path.join(fixturesRoot, 'orders', ':orderId', 'index.ts')),
    ).resolves.toEqual({
      search: "{\n  tab: 'summary' | 'details';\n}",
    });
  });
});

describe('resolveRouteTypes', () => {
  it('resolves Search and Hash re-exports through tsconfig path aliases', async () => {
    await expect(
      resolveRouteTypes(path.join(aliasedFixturesRoot, 'routes', 'index.ts')),
    ).resolves.toEqual({
      search: '{a: number; b: string}',
      hash: "'hello' | 'prices' | 'faq' | 'contacts'",
    });
  });

  it('resolves aliased re-export names through tsconfig path aliases', async () => {
    await expect(
      resolveRouteTypes(path.join(aliasedFixturesRoot, 'routes', 'renamed.ts')),
    ).resolves.toEqual({
      search: '{q: string}',
      hash: "'top'",
    });
  });

  it('throws a clear error when a re-exported type cannot be resolved', async () => {
    await expect(
      resolveRouteTypes(path.join(aliasedFixturesRoot, 'broken', 'index.ts')),
    ).rejects.toThrow("Unable to resolve re-exported type 'Search'");
  });
});
