import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {describe, expect, it} from 'vitest';

import {pathify} from '../src/index.js';

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const fixturesRoot = path.join(testRoot, 'fixtures', 'basic-pages');
const typedFixturesRoot = path.join(testRoot, 'fixtures', 'typed-pages');
const aliasedFixturesRoot = path.join(testRoot, 'fixtures', 'aliased-pages', 'routes');

describe('pathify', () => {
  it('writes generated TypeScript output', async () => {
    const output = await createOutputPath('paths.ts');

    await pathify({
      source: fixturesRoot,
      output,
      ignore: /(^|\/)drafts(\/|$)/,
    });

    await expect(fs.readFile(output, 'utf8')).resolves.toBe(`import {buildPath} from 'pathify/build-path';

type QueryValue = string | number;

export const PATHS = {
  root: () => buildPath('/'),
  auth: () => buildPath('/auth'),
  faq: () => buildPath('/faq'),
  faq_foo: () => buildPath('/faq/foo'),
  orders: () => buildPath('/orders'),
  orders_orderId: (orderId: QueryValue) => buildPath('/orders/:orderId', {query: {orderId}}),
  orders_orderId_details: (orderId: QueryValue) => buildPath('/orders/:orderId/details', {query: {orderId}}),
  orders_orderId_details_detailId: (orderId: QueryValue, detailId: QueryValue) =>
    buildPath('/orders/:orderId/details/:detailId', {query: {orderId, detailId}}),
};
`);
  });

  it('writes generated JavaScript output without TypeScript annotations', async () => {
    const output = await createOutputPath('paths.js');

    await pathify({
      source: fixturesRoot,
      output,
      mode: 'js',
      ignore: /(^|\/)drafts(\/|$)/,
    });

    const generated = await fs.readFile(output, 'utf8');

    expect(generated).not.toContain('type QueryValue');
    expect(generated).not.toContain(': QueryValue');
    expect(generated).toContain("orders_orderId: (orderId) =>");
  });

  it('includes direct local Search and Hash types in generated TypeScript methods', async () => {
    const output = await createOutputPath('typed-paths.ts');

    await pathify({
      source: typedFixturesRoot,
      output,
    });

    const generated = await fs.readFile(output, 'utf8');

    expect(generated).toContain(
      "root: (search: {a: number; b: string}, hash: 'intro' | 'pricing') => buildPath('/', {search, hash}),",
    );
    expect(generated).toContain(
      "orders_orderId: (orderId: QueryValue, search: {\n  tab: 'summary' | 'details';\n}) =>",
    );
  });

  it('omits extracted type annotations from generated JavaScript methods', async () => {
    const output = await createOutputPath('typed-paths.js');

    await pathify({
      source: typedFixturesRoot,
      output,
      mode: 'js',
    });

    const generated = await fs.readFile(output, 'utf8');

    expect(generated).toContain("root: (search, hash) => buildPath('/', {search, hash}),");
    expect(generated).not.toContain('{a: number; b: string}');
    expect(generated).not.toContain('type QueryValue');
  });

  it('includes aliased re-exported Search and Hash types in generated TypeScript methods', async () => {
    const output = await createOutputPath('aliased-paths.ts');

    await pathify({
      source: aliasedFixturesRoot,
      output,
    });

    const generated = await fs.readFile(output, 'utf8');

    expect(generated).toContain(
      "root: (search: {a: number; b: string}, hash: 'hello' | 'prices' | 'faq' | 'contacts') => buildPath('/', {search, hash}),",
    );
    expect(generated).toContain(
      "renamed: (search: {q: string}, hash: 'top') => buildPath('/renamed', {search, hash}),",
    );
  });
});

async function createOutputPath(fileName: string): Promise<string> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pathify-'));

  return path.join(directory, 'nested', fileName);
}
