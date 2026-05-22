import fs from 'node:fs/promises';
import path from 'node:path';

import {generatePaths} from './generate/generate-paths.js';
import {normalizeOptions, type PathifyOptions} from './options.js';
import {discoverRoutes} from './routes/discover-routes.js';

export async function pathify(options: PathifyOptions): Promise<void> {
  const normalizedOptions = normalizeOptions(options, process.cwd());
  const routes = await discoverRoutes(normalizedOptions.source, normalizedOptions.ignore);
  const output = generatePaths(routes, normalizedOptions.mode);

  await fs.mkdir(path.dirname(normalizedOptions.output), {recursive: true});
  await fs.writeFile(normalizedOptions.output, output);
}
