class BackendError extends Error {
  constructor(message, reason) {
    super(message);
    this.reason = reason;
  }
}

export function backendUrl() {
  const raw = process.env.RAILS_URL?.trim() ||
    (process.env.NODE_ENV === 'production' ? '' : 'http://127.0.0.1:3001');
  if (!raw) throw new BackendError('Set RAILS_URL on the frontend to the Rails service address.', 'missing_url');
  try {
    const url = new URL(raw.includes('://') ? raw : 'http://' + raw);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password ||
        url.pathname !== '/' || url.search || url.hash) throw Error();
    if (process.env.RENDER_EXTERNAL_HOSTNAME && url.hostname === process.env.RENDER_EXTERNAL_HOSTNAME) {
      throw new BackendError('RAILS_URL points to the frontend. Use the Rails service address.', 'frontend_url');
    }
    return url.origin;
  } catch (error) {
    if (error instanceof BackendError) throw error;
    throw new BackendError('RAILS_URL must be an HTTP or HTTPS service address, including its port if required.', 'invalid_url');
  }
}

function connectionError(error) {
  if (error instanceof BackendError) return error;
  return new BackendError('Cannot reach Rails. Check that the backend is live and RAILS_URL uses its correct address and port.', 'connection_failed');
}

export async function getConfig() {
  try {
    const response = await fetch(backendUrl() + '/api/config', {
      cache:'no-store', redirect:'manual', signal:AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new BackendError('Rails returned an error. Check the backend service logs.', 'backend_response');
    const config = await response.json();
    if (!Number.isInteger(config.code) || config.code < 200 || config.code > 599 ||
        !Number.isInteger(config.delay_ms) || config.delay_ms < 0 || config.delay_ms > 30000) {
      throw new BackendError('Rails returned an invalid configuration.', 'invalid_config');
    }
    return config;
  } catch (error) {
    throw connectionError(error);
  }
}

export async function proxy(request, path) {
  try {
    const headers = {};
    for (const key of ['content-type', 'authorization']) {
      const value = request.headers.get(key);
      if (value) headers[key] = value;
    }
    const upstream = await fetch(backendUrl() + path, {
      method:request.method, headers, redirect:'manual', cache:'no-store',
      ...(!['GET', 'HEAD'].includes(request.method) ? {body:await request.arrayBuffer()} : {}),
      signal:AbortSignal.timeout(path === '/api/config' ? 8000 : 35000)
    });
    const out = new Headers({'Cache-Control':'no-store'});
    for (const key of ['content-type', 'x-statuslab-code']) {
      if (upstream.headers.has(key)) out.set(key, upstream.headers.get(key));
    }
    const body = request.method === 'HEAD' || [204, 205, 304].includes(upstream.status)
      ? null : await upstream.arrayBuffer();
    return new Response(body, {status:upstream.status, headers:out});
  } catch (error) {
    const failure = connectionError(error);
    console.error('StatusLab backend connection:', failure.reason);
    return Response.json({error:failure.message, reason:failure.reason}, {
      status:503, headers:{'Cache-Control':'no-store'}
    });
  }
}
