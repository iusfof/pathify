import path from 'node:path';

export type PathifyMode = 'ts' | 'js';

export type PathifyOptions = {
  source: string;
  output: string;
  mode?: PathifyMode;
  ignore?: RegExp | string;
};

export type NormalizedPathifyOptions = {
  source: string;
  output: string;
  mode: PathifyMode;
  ignore?: RegExp;
};

export function normalizeOptions(
  options: PathifyOptions,
  cwd: string,
): NormalizedPathifyOptions {
  if (!options.source) {
    throw new Error('source is required');
  }

  if (!options.output) {
    throw new Error('output is required');
  }

  const mode = options.mode ?? 'ts';

  if (mode !== 'ts' && mode !== 'js') {
    throw new Error("mode must be either 'ts' or 'js'");
  }

  const normalized: NormalizedPathifyOptions = {
    source: path.resolve(cwd, options.source),
    output: path.resolve(cwd, options.output),
    mode,
  };

  if (options.ignore !== undefined) {
    normalized.ignore =
      typeof options.ignore === 'string' ? new RegExp(options.ignore) : options.ignore;
  }

  return normalized;
}
