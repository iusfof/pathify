import {normalizeOptions, type PathifyOptions} from './options.js';

export async function pathify(options: PathifyOptions): Promise<void> {
  normalizeOptions(options, process.cwd());
}
