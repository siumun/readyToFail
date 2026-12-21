export const backendUrl = () => (process.env.RAILS_URL || 'http://127.0.0.1:3001').replace(/\/$/, '');

export async function proxy(request, path) {
  try {
    const headers = {};
    for (const key of ['content-type', 'authorization']) {
      const value = request.headers.get(key);
      if (value) headers[key] = value;
    }
    const upstream = await fetch(backendUrl() + path, {
      method: request.method, headers, redirect: 'manual', cache: 'no-store',
      ...(!['GET', 'HEAD'].includes(request.method) ? {body: await request.arrayBuffer()} : {}),
      signal: AbortSignal.timeout(35000)
    });
    const out = new Headers({'Cache-Control':'no-store'});
    for (const key of ['content-type', 'x-statuslab-code']) {
      if (upstream.headers.has(key)) out.set(key, upstream.headers.get(key));
    }
    const body = request.method === 'HEAD' || [204, 205, 304].includes(upstream.status)
      ? null : await upstream.arrayBuffer();
    return new Response(body, {status: upstream.status, headers: out});
  } catch {
    return Response.json({error:'Rails backend unavailable'}, {status:503, headers:{'Cache-Control':'no-store'}});
  }
}
