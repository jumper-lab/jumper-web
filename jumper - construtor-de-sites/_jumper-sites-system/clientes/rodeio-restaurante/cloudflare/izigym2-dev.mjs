const prefix = '/izigym2';
const canonicalPath = /^\/(?:[a-z0-9-]+\/)*$/;

function redirectFor(url, path, manifest) {
  let target = Object.hasOwn(manifest.paths, path) ? manifest.paths[path] : undefined;
  let queryRedirect = false;

  if (path === '/' || path === '/index.html') {
    const page = url.searchParams.get('pagina');
    const slug = url.searchParams.get('slug');
    const key = slug ? `${page}:${slug}` : page;
    if (page && Object.hasOwn(manifest.queries, key)) {
      target = manifest.queries[key];
      queryRedirect = true;
      url.searchParams.delete('pagina');
      url.searchParams.delete('slug');
    }
  }

  if (target && canonicalPath.test(target) && (queryRedirect || target !== path)) {
    url.pathname = prefix + target;
    return Response.redirect(url, 301);
  }
}

export async function fetchIzigym2(request, assets) {
  const url = new URL(request.url);
  const path = url.pathname.slice(prefix.length);

  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
  }

  const queryAlias = path === '/' && url.searchParams.has('pagina');
  const pathAlias = !path.endsWith('/') && (!/\.[^/]+$/.test(path) || path.endsWith('.html'));
  let redirect;
  if (queryAlias || pathAlias) {
    const manifest = await assets.fetch(new Request(new URL(`${prefix}/redirects.json`, url)));
    if (manifest.ok) {
      redirect = redirectFor(url, path, await manifest.json());
    }
  }

  // Cloudflare serves the nearest 404.html with HTTP 404 for missing assets.
  const response = redirect ?? await assets.fetch(request);
  const headers = new Headers(response.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  if (headers.get('Content-Type')?.includes('text/html')) {
    // Prevent the zone from attaching automatic measurement to preview HTML.
    headers.set('Cache-Control', 'no-store, max-age=0, no-transform');
  }
  return new Response(response.body, {
    status: response.status, statusText: response.statusText, headers,
  });
}
