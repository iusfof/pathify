import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

import {describe, expect, it} from 'vitest';

import {runCli} from '../src/cli.js';

const testRoot = path.dirname(fileURLToPath(import.meta.url));
const fixturesRoot = path.join(testRoot, 'fixtures', 'basic-pages');

describe('runCli', () => {
  it('prints help output', async () => {
    const io = createIo();

    await expect(runCli(['--help'], io)).resolves.toBe(0);
    expect(io.stdout).toContain('Usage: pathify --source <dir> --output <file>');
    expect(io.stdout).toContain('pathify -s ./pages -o ./consts/paths.js -m js');
    expect(io.stderr).toBe('');
  });

  it('reports missing required flags', async () => {
    const io = createIo();

    await expect(runCli(['--source', fixturesRoot], io)).resolves.toBe(1);
    expect(io.stderr).toContain('output is required');
  });

  it('reports invalid mode values', async () => {
    const io = createIo();
    const output = await createOutputPath('paths.ts');

    await expect(
      runCli(['--source', fixturesRoot, '--output', output, '--mode', 'json'], io),
    ).resolves.toBe(1);
    expect(io.stderr).toContain("mode must be either 'ts' or 'js'");
  });

  it('generates output from long flags', async () => {
    const io = createIo();
    const output = await createOutputPath('paths.ts');

    await expect(
      runCli(['--source', fixturesRoot, '--output', output, '--ignore', '(^|/)drafts(/|$)'], io),
    ).resolves.toBe(0);

    const generated = await fs.readFile(output, 'utf8');
    expect(generated).toContain('export const PATHS');
    expect(generated).not.toContain('drafts');
  });

  it('generates output from short flags', async () => {
    const io = createIo();
    const output = await createOutputPath('paths.js');

    await expect(runCli(['-s', fixturesRoot, '-o', output, '-m', 'js'], io)).resolves.toBe(0);

    const generated = await fs.readFile(output, 'utf8');
    expect(generated).toContain("orders_orderId: (orderId) =>");
  });
});

function createIo(): {
  stdout: string;
  stderr: string;
  writeStdout: (value: string) => void;
  writeStderr: (value: string) => void;
} {
  return {
    stdout: '',
    stderr: '',
    writeStdout(value: string) {
      this.stdout += value;
    },
    writeStderr(value: string) {
      this.stderr += value;
    },
  };
}

async function createOutputPath(fileName: string): Promise<string> {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'pathify-cli-'));

  return path.join(directory, fileName);
}
