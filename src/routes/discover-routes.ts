import fs from 'node:fs/promises';
import path from 'node:path';
import type {RouteModel} from './route-model.js';

import {createRouteModel, isSupportedRouteFile} from './route-model.js';

export async function discoverRoutes(source: string, ignore?: RegExp): Promise<RouteModel[]> {
  const routes = await discoverRoutesInDirectory(source, source, ignore);

  return [...routes].sort(compareRoutes);
}

async function discoverRoutesInDirectory(source: string, directory: string, ignore?: RegExp): Promise<RouteModel[]> {
  if (isIgnored(source, directory, ignore)) {
    return [];
  }

  const dirents = await fs.readdir(directory, {withFileTypes: true});
  const routes: RouteModel[] = [];

  for (const dirent of [...dirents].sort((left, right) => left.name.localeCompare(right.name))) {
    const entryPath = path.join(directory, dirent.name);

    if (isIgnored(source, entryPath, ignore)) {
      continue;
    }

    if (dirent.isDirectory()) {
      routes.push(...(await discoverRoutesInDirectory(source, entryPath, ignore)));
      continue;
    }

    if (dirent.isFile() && isSupportedRouteFile(entryPath)) {
      routes.push(createRouteModel(source, entryPath));
    }
  }

  return routes;
}

function compareRoutes(left: RouteModel, right: RouteModel): number {
  if (left.pathname === '/') {
    return right.pathname === '/' ? 0 : -1;
  }

  if (right.pathname === '/') {
    return 1;
  }

  return left.pathname.localeCompare(right.pathname);
}

function isIgnored(source: string, entryPath: string, ignore?: RegExp): boolean {
  if (ignore === undefined) {
    return false;
  }

  const relativePath = path.relative(source, entryPath).split(path.sep).join('/');

  return ignore.test(entryPath) || ignore.test(relativePath);
}
