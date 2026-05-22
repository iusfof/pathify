import type {PathifyMode} from '../options.js';
import type {RouteModel} from '../routes/route-model.js';

export function generatePaths(routes: RouteModel[], mode: PathifyMode): string {
  const lines = [
    "import {buildPath} from 'pathify/build-path';",
    '',
    ...(mode === 'ts' ? ['type QueryValue = string | number;', ''] : []),
    'export const PATHS = {',
    ...routes.map((route) => generateRouteLine(route, mode)),
    '};',
    '',
  ];

  return lines.join('\n');
}

function generateRouteLine(route: RouteModel, mode: PathifyMode): string {
  const params = route.params.map((param) =>
    mode === 'ts' ? `${param}: QueryValue` : param,
  );
  const queryObject = route.params.length === 0 ? undefined : `{${route.params.join(', ')}}`;
  const buildPathArgs =
    queryObject === undefined
      ? `'${route.pathname}'`
      : `'${route.pathname}', {query: ${queryObject}}`;

  if (params.length > 1) {
    return `  ${route.key}: (${params.join(', ')}) =>\n    buildPath(${buildPathArgs}),`;
  }

  return `  ${route.key}: (${params.join(', ')}) => buildPath(${buildPathArgs}),`;
}
