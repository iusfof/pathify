import fs from 'node:fs/promises';
import path from 'node:path';

import {generatePaths} from './generate/generate-paths.js';
import {normalizeOptions, type PathifyOptions} from './options.js';
import {discoverRoutes} from './routes/discover-routes.js';
import {extractRouteTypes} from './types/extract-route-types.js';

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
): Promise<Map<string, Awaited<ReturnType<typeof extractRouteTypes>>>> {
  const routeTypes = await Promise.all(
    routes.map(async (route) => [route.filePath, await extractRouteTypes(route.filePath)] as const),
  );

  return new Map(routeTypes);
}
