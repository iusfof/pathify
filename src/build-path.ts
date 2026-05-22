export type QueryValueObject = Record<string, string | number>;
export type SearchValueObject = Record<string | number, unknown>;

export type BuiltPath = {
  pathname: string;
  query?: QueryValueObject;
  search?: string;
  hash?: string;
  path: string;
};

export type BuildPathParams = {
  query?: QueryValueObject;
  search?: SearchValueObject;
  hash?: string;
};

export function buildPath(pathname: string, params: BuildPathParams = {}): BuiltPath {
  const query = params.query;
  const resolvedPathname = pathname.replace(/:([A-Za-z0-9_]+)/g, (_match, paramName: string) => {
    const value = query?.[paramName];

    if (value === undefined) {
      throw new Error(`Missing query value for path parameter '${paramName}'`);
    }

    return encodeURIComponent(String(value));
  });

  const search = params.search === undefined ? undefined : stringifySearch(params.search);
  const hash = params.hash === undefined ? undefined : params.hash.replace(/^#/, '');
  const path = `${resolvedPathname}${search ? `?${search}` : ''}${hash ? `#${hash}` : ''}`;

  return {
    pathname,
    ...(query === undefined ? {} : {query}),
    ...(search === undefined ? {} : {search}),
    ...(hash === undefined ? {} : {hash}),
    path,
  };
}

function stringifySearch(search: SearchValueObject): string {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(search)) {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  }

  return params.toString();
}
