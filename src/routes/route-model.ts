import path from 'node:path';

const SUPPORTED_ROUTE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx']);

export type RouteModel = {
  key: string;
  pathname: string;
  params: string[];
  filePath: string;
};

export function isSupportedRouteFile(filePath: string): boolean {
  return SUPPORTED_ROUTE_EXTENSIONS.has(path.extname(filePath));
}

export function createRouteModel(source: string, filePath: string): RouteModel {
  const relativePath = path.relative(source, filePath);
  const parsed = path.parse(relativePath);
  const pathSegments = parsed.dir === '' ? [] : parsed.dir.split(path.sep);
  const routeSegments = parsed.name === 'index' ? pathSegments : [...pathSegments, parsed.name];
  const pathname = routeSegments.length === 0 ? '/' : `/${routeSegments.join('/')}`;
  const params = routeSegments.filter((segment) => segment.startsWith(':')).map((segment) => segment.slice(1));

  return {
    key: createRouteKey(routeSegments),
    pathname,
    params,
    filePath,
  };
}

function createRouteKey(routeSegments: string[]): string {
  if (routeSegments.length === 0) {
    return 'root';
  }

  return routeSegments.map(normalizeKeySegment).join('_');
}

function normalizeKeySegment(segment: string): string {
  return segment
    .replace(/^:/, '')
    .replaceAll(/[^A-Za-z0-9]+/g, '_')
    .replaceAll(/^_|_$/g, '');
}
