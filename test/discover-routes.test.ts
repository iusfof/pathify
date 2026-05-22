import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {describe, expect, it} from 'vitest';

import {discoverRoutes} from '../src/routes/discover-routes.js';
import {createRouteModel} from '../src/routes/route-model.js';

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const fixturesRoot = path.join(testRoot, 'fixtures', 'basic-pages');

describe('discoverRoutes', () => {
  it('discovers supported route files and ignores unsupported extensions', async () => {
    const routes = await discoverRoutes(fixturesRoot);

    expect(routes.map((route) => route.key)).toEqual([
      'root',
      'auth',
      'drafts',
      'faq',
      'faq_foo',
      'orders',
      'orders_orderId',
      'orders_orderId_details',
      'orders_orderId_details_detailId',
    ]);
  });

  it('derives pathnames and params for index, non-index, nested, and dynamic routes', async () => {
    const routes = await discoverRoutes(fixturesRoot);

    expect(
      routes.map(({key, pathname, params}) => ({
        key,
        pathname,
        params,
      })),
    ).toContainEqual({
      key: 'orders_orderId_details_detailId',
      pathname: '/orders/:orderId/details/:detailId',
      params: ['orderId', 'detailId'],
    });

    expect(
      routes.map(({key, pathname, params}) => ({
        key,
        pathname,
        params,
      })),
    ).toContainEqual({
      key: 'faq_foo',
      pathname: '/faq/foo',
      params: [],
    });
  });

  it('applies ignore patterns to source-relative paths', async () => {
    const routes = await discoverRoutes(fixturesRoot, /(^|\/)drafts(\/|$)/);

    expect(routes.map((route) => route.key)).not.toContain('drafts');
  });

  it('returns deterministic ordering', async () => {
    const first = await discoverRoutes(fixturesRoot);
    const second = await discoverRoutes(fixturesRoot);

    expect(second.map((route) => route.key)).toEqual(first.map((route) => route.key));
  });
});

describe('createRouteModel', () => {
  it('creates a route model from a source root and route file', () => {
    expect(
      createRouteModel(fixturesRoot, path.join(fixturesRoot, 'orders', ':orderId', 'index.ts')),
    ).toMatchObject({
      key: 'orders_orderId',
      pathname: '/orders/:orderId',
      params: ['orderId'],
    });
  });
});
