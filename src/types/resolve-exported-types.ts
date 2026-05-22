import path from 'node:path';
import type {RouteTypes} from './extract-route-types.js';

import * as ts from 'typescript';

import {extractNamedRouteTypes, extractRouteTypes} from './extract-route-types.js';

type ReExportRequest = {
  exportedName: 'Search' | 'Hash';
  importedName: string;
  moduleName: string;
};

export async function resolveRouteTypes(filePath: string): Promise<RouteTypes> {
  const directTypes = await extractRouteTypes(filePath);
  const reExportedTypes = await resolveReExportedTypes(filePath);

  return {...reExportedTypes, ...directTypes};
}

async function resolveReExportedTypes(filePath: string): Promise<RouteTypes> {
  const sourceText = ts.sys.readFile(filePath);

  if (sourceText === undefined) {
    throw new Error(`Unable to read route file: ${filePath}`);
  }

  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.Latest, true);
  const compilerOptions = readNearestCompilerOptions(filePath);
  const routeTypes: RouteTypes = {};

  for (const request of getReExportRequests(sourceFile)) {
    const resolvedFilePath = resolveModuleFile(filePath, request.moduleName, compilerOptions);

    if (resolvedFilePath === undefined) {
      throw new Error(
        `Unable to resolve re-exported type '${request.exportedName}' from '${request.moduleName}' in ${filePath}`,
      );
    }

    const resolvedTypes = await extractNamedRouteTypes(resolvedFilePath, {
      [request.exportedName === 'Search' ? 'search' : 'hash']: request.importedName,
    });
    const resolvedType = request.exportedName === 'Search' ? resolvedTypes.search : resolvedTypes.hash;

    if (resolvedType === undefined) {
      throw new Error(
        `Unable to resolve re-exported type '${request.exportedName}' from '${request.moduleName}' in ${filePath}`,
      );
    }

    if (request.exportedName === 'Search') {
      routeTypes.search = resolvedType;
    } else {
      routeTypes.hash = resolvedType;
    }
  }

  return routeTypes;
}

function getReExportRequests(sourceFile: ts.SourceFile): ReExportRequest[] {
  const requests: ReExportRequest[] = [];

  for (const statement of sourceFile.statements) {
    if (
      !ts.isExportDeclaration(statement) ||
      statement.moduleSpecifier === undefined ||
      !ts.isStringLiteral(statement.moduleSpecifier) ||
      statement.exportClause === undefined ||
      !ts.isNamedExports(statement.exportClause)
    ) {
      continue;
    }

    for (const element of statement.exportClause.elements) {
      if (element.name.text !== 'Search' && element.name.text !== 'Hash') {
        continue;
      }

      requests.push({
        exportedName: element.name.text,
        importedName: element.propertyName?.text ?? element.name.text,
        moduleName: statement.moduleSpecifier.text,
      });
    }
  }

  return requests;
}

function readNearestCompilerOptions(filePath: string): ts.CompilerOptions {
  const configPath = ts.findConfigFile(path.dirname(filePath), ts.sys.fileExists);

  if (configPath === undefined) {
    return {};
  }

  const config = ts.readConfigFile(configPath, ts.sys.readFile);

  if (config.error !== undefined) {
    return {};
  }

  return ts.parseJsonConfigFileContent(config.config, ts.sys, path.dirname(configPath)).options;
}

function resolveModuleFile(
  containingFile: string,
  moduleName: string,
  compilerOptions: ts.CompilerOptions,
): string | undefined {
  const resolved = ts.resolveModuleName(moduleName, containingFile, compilerOptions, ts.sys).resolvedModule
    ?.resolvedFileName;

  return resolved === undefined ? undefined : path.normalize(resolved);
}
