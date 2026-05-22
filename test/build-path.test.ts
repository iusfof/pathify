import {describe, expect, it} from 'vitest';

import {buildPath} from '../src/build-path.js';

describe('buildPath', () => {
  it('builds root paths', () => {
    expect(buildPath('/')).toEqual({pathname: '/', path: '/'});
  });

  it('builds static paths', () => {
    expect(buildPath('/orders')).toEqual({pathname: '/orders', path: '/orders'});
  });

  it('replaces one path parameter', () => {
    expect(buildPath('/orders/:orderId', {query: {orderId: 42}})).toEqual({
      pathname: '/orders/:orderId',
      query: {orderId: 42},
      path: '/orders/42',
    });
  });

  it('replaces multiple path parameters', () => {
    expect(
      buildPath('/orders/:orderId/details/:detailId', {
        query: {orderId: 42, detailId: 'shipping'},
      }),
    ).toEqual({
      pathname: '/orders/:orderId/details/:detailId',
      query: {orderId: 42, detailId: 'shipping'},
      path: '/orders/42/details/shipping',
    });
  });

  it('adds search params', () => {
    expect(buildPath('/orders', {search: {page: 2, sort: 'created'}})).toEqual({
      pathname: '/orders',
      search: 'page=2&sort=created',
      path: '/orders?page=2&sort=created',
    });
  });

  it('adds hashes without a leading marker', () => {
    expect(buildPath('/faq', {hash: 'pricing'})).toEqual({
      pathname: '/faq',
      hash: 'pricing',
      path: '/faq#pricing',
    });
  });

  it('throws when a path parameter is missing', () => {
    expect(() => buildPath('/orders/:orderId')).toThrow(
      "Missing query value for path parameter 'orderId'",
    );
  });

  it('encodes path parameter values', () => {
    expect(buildPath('/files/:fileName', {query: {fileName: 'a/b c'}}).path).toBe(
      '/files/a%2Fb%20c',
    );
  });

  it('ignores extra query values when building the path', () => {
    expect(
      buildPath('/orders/:orderId', {
        query: {orderId: 42, unused: 'value'},
      }),
    ).toEqual({
      pathname: '/orders/:orderId',
      query: {orderId: 42, unused: 'value'},
      path: '/orders/42',
    });
  });
});
