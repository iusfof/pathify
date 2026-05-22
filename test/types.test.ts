import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {describe, expect, it} from 'vitest';

import {extractRouteTypes} from '../src/types/extract-route-types.js';

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const fixturesRoot = path.join(testRoot, 'fixtures', 'typed-pages');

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
