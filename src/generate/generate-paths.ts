import type {PathifyMode} from '../options.js';
import type {RouteModel} from '../routes/route-model.js';
import type {RouteTypes} from '../types/extract-route-types.js';

export function generatePaths(
  routes: RouteModel[],
  mode: PathifyMode,
  routeTypesByFilePath: ReadonlyMap<string, RouteTypes> = new Map(),
): string {
  const lines = [
    "import {buildPath} from 'pathify/build-path';",
    '',
    ...(mode === 'ts' ? ['type QueryValue = string | number;', ''] : []),
    'export const PATHS = {',
    ...routes.map((route) =>
      generateRouteLine(route, mode, routeTypesByFilePath.get(route.filePath) ?? {}),
    ),
    '};',
    '',
  ];

  return lines.join('\n');
}

function generateRouteLine(route: RouteModel, mode: PathifyMode, routeTypes: RouteTypes): string {
  const pathParams = route.params.map((param) =>
    mode === 'ts' ? `${param}: QueryValue` : param,
  );
  const extraParams = getExtraParams(mode, routeTypes);
  const params = [...pathParams, ...extraParams];
  const queryObject = route.params.length === 0 ? undefined : `{${route.params.join(', ')}}`;
  const buildPathArgs = createBuildPathArgs(route.pathname, queryObject, routeTypes);

  if (route.params.length > 1) {
    return `  ${route.key}: (${params.join(', ')}) =>\n    buildPath(${buildPathArgs}),`;
  }

  return `  ${route.key}: (${params.join(', ')}) => buildPath(${buildPathArgs}),`;
}

function getExtraParams(mode: PathifyMode, routeTypes: RouteTypes): string[] {
  const params: string[] = [];

  if (routeTypes.search !== undefined) {
    params.push(mode === 'ts' ? `search: ${routeTypes.search}` : 'search');
  }

  if (routeTypes.hash !== undefined) {
    params.push(mode === 'ts' ? `hash: ${routeTypes.hash}` : 'hash');
  }

  return params;
}

function createBuildPathArgs(
  pathname: string,
  queryObject: string | undefined,
  routeTypes: RouteTypes,
): string {
  const buildParams = [
    queryObject === undefined ? undefined : `query: ${queryObject}`,
    routeTypes.search === undefined ? undefined : 'search',
    routeTypes.hash === undefined ? undefined : 'hash',
  ].filter((param): param is string => param !== undefined);

  return buildParams.length === 0 ? `'${pathname}'` : `'${pathname}', {${buildParams.join(', ')}}`;
}
