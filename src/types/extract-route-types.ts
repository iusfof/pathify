import fs from 'node:fs/promises';

import * as ts from 'typescript';

export type RouteTypes = {
  search?: string;
  hash?: string;
};

export async function extractRouteTypes(filePath: string): Promise<RouteTypes> {
  return extractNamedRouteTypes(filePath, {search: 'Search', hash: 'Hash'});
}

export async function extractNamedRouteTypes(
  filePath: string,
  names: {search?: string; hash?: string},
): Promise<RouteTypes> {
  const source = await fs.readFile(filePath, 'utf8');
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true);
  const routeTypes: RouteTypes = {};

  for (const statement of sourceFile.statements) {
    if (!hasExportModifier(statement)) {
      continue;
    }

    if (ts.isTypeAliasDeclaration(statement)) {
      if (statement.name.text === names.search) {
        routeTypes.search = statement.type.getText(sourceFile);
      }

      if (statement.name.text === names.hash) {
        routeTypes.hash = statement.type.getText(sourceFile);
      }
    }

    if (ts.isInterfaceDeclaration(statement) && statement.name.text === names.search) {
      routeTypes.search = interfaceToTypeLiteral(statement, sourceFile);
    }
  }

  return routeTypes;
}

function hasExportModifier(node: ts.Node): boolean {
  return ts.canHaveModifiers(node)
    ? (ts.getModifiers(node) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    : false;
}

function interfaceToTypeLiteral(
  declaration: ts.InterfaceDeclaration,
  sourceFile: ts.SourceFile,
): string {
  const members = declaration.members.map((member) => member.getText(sourceFile));

  return `{\n  ${members.join('\n  ')}\n}`;
}
