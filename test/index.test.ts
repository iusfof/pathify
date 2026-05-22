import type {PathifyOptions} from '../src/index.js';

import {describe, expect, it} from 'vitest';

import {pathify} from '../src/index.js';
import {normalizeOptions} from '../src/options.js';

describe('pathify option validation', () => {
  it('requires a source path', async () => {
    const options = {output: './paths.ts'} as PathifyOptions;

    await expect(pathify(options)).rejects.toThrow('source is required');
  });

  it('requires an output path', async () => {
    const options = {source: './pages'} as PathifyOptions;

    await expect(pathify(options)).rejects.toThrow('output is required');
  });

  it('rejects unsupported output modes', async () => {
    const options = {
      source: './pages',
      output: './paths.ts',
      mode: 'json',
    } as unknown as PathifyOptions;

    await expect(pathify(options)).rejects.toThrow("mode must be either 'ts' or 'js'");
  });
});

describe('normalizeOptions', () => {
  it('resolves paths relative to the current working directory', () => {
    const options = normalizeOptions({source: './pages', output: './consts/paths.ts'}, '/workspace/project');

    expect(options).toMatchObject({
      source: '/workspace/project/pages',
      output: '/workspace/project/consts/paths.ts',
      mode: 'ts',
    });
  });

  it('compiles string ignore patterns to regular expressions', () => {
    const options = normalizeOptions(
      {source: '/pages', output: '/paths.ts', ignore: '\\.draft\\.'},
      '/workspace/project',
    );

    expect(options.ignore).toBeInstanceOf(RegExp);
    expect(options.ignore?.test('home.draft.ts')).toBe(true);
  });
});
