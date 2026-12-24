// Sirve los mp3 por trozos (HTTP 206). Pages devuelve siempre el archivo entero, y Safari en iPhone necesita los trozos.
export async function onRequestGet({request, env}) {
  const r = await env.ASSETS.fetch(new Request(request.url));
  if (r.status !== 200) return r;
  const h = new Headers({'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800'});
  if (r.headers.get('etag')) h.set('ETag', r.headers.get('etag'));
  const m = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return new Response(r.body, {headers: h});
  const b = await r.arrayBuffer(), n = b.byteLength;
  let a = m[1] ? +m[1] : Math.max(0, n - +m[2]);
  let z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1;
  if (a >= n || a > z) { h.set('Content-Range', `bytes */${n}`); return new Response(null, {status: 416, headers: h}); }
  h.set('Content-Range', `bytes ${a}-${z}/${n}`);
  return new Response(b.slice(a, z + 1), {status: 206, headers: h});
}
