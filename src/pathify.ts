import fs from 'node:fs/promises';
import path from 'node:path';
import type {PathifyOptions} from './options.js';
import type {RouteTypes} from './types/extract-route-types.js';

import {generatePaths} from './generate/generate-paths.js';
import {normalizeOptions} from './options.js';
import {discoverRoutes} from './routes/discover-routes.js';
import {resolveRouteTypes} from './types/resolve-exported-types.js';

export async function pathify(options: PathifyOptions): Promise<void> {
  const normalizedOptions = normalizeOptions(options, process.cwd());
  const routes = await discoverRoutes(normalizedOptions.source, normalizedOptions.ignore);
  const routeTypes = await extractTypesByFilePath(routes);
  const output = generatePaths(routes, normalizedOptions.mode, routeTypes);

  await fs.mkdir(path.dirname(normalizedOptions.output), {recursive: true});
  await fs.writeFile(normalizedOptions.output, output);
}

async function extractTypesByFilePath(
  routes: Awaited<ReturnType<typeof discoverRoutes>>,
): Promise<Map<string, RouteTypes>> {
  const routeTypes = await Promise.all(
    routes.map(async (route) => [route.filePath, await resolveRouteTypes(route.filePath)] as const),
  );

  return new Map(routeTypes);
}
