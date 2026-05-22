#!/usr/bin/env node
import type {PathifyMode, PathifyOptions} from './options.js';

import {pathify} from './pathify.js';

type CliIo = {
  writeStdout: (value: string) => void;
  writeStderr: (value: string) => void;
};

const defaultIo: CliIo = {
  writeStdout(value) {
    process.stdout.write(value);
  },
  writeStderr(value) {
    process.stderr.write(value);
  },
};

export async function runCli(argv: string[], io: CliIo = defaultIo): Promise<number> {
  try {
    const parsed = parseArgs(argv);

    if (parsed.help) {
      io.writeStdout(getHelpText());
      return 0;
    }

    await pathify(parsed.options);
    return 0;
  } catch (error) {
    io.writeStderr(`${error instanceof Error ? error.message : String(error)}\n`);
    return 1;
  }
}

function parseArgs(argv: string[]): {help: boolean; options: PathifyOptions} {
  const options: Partial<PathifyOptions> = {};

  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];

    if (flag === '--help' || flag === '-h') {
      return {help: true, options: {} as PathifyOptions};
    }

    if (flag === '--source' || flag === '-s') {
      options.source = readFlagValue(argv, index, flag);
      index += 1;
      continue;
    }

    if (flag === '--output' || flag === '-o') {
      options.output = readFlagValue(argv, index, flag);
      index += 1;
      continue;
    }

    if (flag === '--mode' || flag === '-m') {
      options.mode = readFlagValue(argv, index, flag) as PathifyMode;
      index += 1;
      continue;
    }

    if (flag === '--ignore' || flag === '-i') {
      options.ignore = readFlagValue(argv, index, flag);
      index += 1;
      continue;
    }

    throw new Error(`Unknown flag: ${flag}`);
  }

  return {help: false, options: options as PathifyOptions};
}

function readFlagValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];

  if (value === undefined || value.startsWith('-')) {
    throw new Error(`${flag} requires a value`);
  }

  return value;
}

function getHelpText(): string {
  return `Usage: pathify --source <dir> --output <file>

Options:
  -s, --source <dir>    Source route directory.
  -o, --output <file>   Generated output file.
  -m, --mode <ts|js>    Output mode. Defaults to ts.
  -i, --ignore <regex>  Ignore paths matching this pattern.
  -h, --help            Show this help.

Examples:
  pathify --source ./pages --output ./consts/paths.ts
  pathify -s ./pages -o ./consts/paths.js -m js
`;
}

if (isCliEntrypoint(process.argv[1])) {
  void runCli(process.argv.slice(2)).then((exitCode) => {
    process.exitCode = exitCode;
  });
}

function isCliEntrypoint(entrypoint: string | undefined): boolean {
  return entrypoint === undefined ? false : /(?:^|[/\\])cli\.(?:cjs|js|ts)$/.test(entrypoint);
}
