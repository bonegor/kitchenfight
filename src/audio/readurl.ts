/**
 * The bytes behind an asset URL: data: URLs (the single-file build inlines every MP3) are decoded in
 * place, others fetched. Decoding in place keeps the recorded instruments and sound effects working on
 * pages whose Content-Security-Policy does not list data: in connect-src (fetch(data:) is refused there).
 */
export async function readUrl(url: string, request?: typeof fetch): Promise<ArrayBuffer> {
  if (url.slice(0, 5).toLowerCase() === 'data:') {
    const comma = url.indexOf(',');
    if (comma < 0) throw new Error('malformed data: URL');
    const meta = url.slice(5, comma);
    const body = url.slice(comma + 1);
    let bin: string;
    if (/;base64$/i.test(meta)) bin = atob(body);
    else bin = body.replace(/%([0-9a-f]{2})/gi, (_, h: string) => String.fromCharCode(parseInt(h, 16)));
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i) & 255;
    return out.buffer;
  }
  if (!request && typeof fetch !== 'function') throw new Error('no fetch');
  // A dropped request otherwise removes an instrument for the entire session.
  // Limit both the connection and the body read. Leave missing files and
  // explicit rate limits to the synthesised fallback without retrying.
  for (let attempt = 0; ; attempt++) {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 15000);
    let transient = true;
    try {
      const res = await (request ?? fetch)(url, { signal: abort.signal });
      if (!res.ok && res.status !== 0) {
        transient = [408, 500, 502, 503, 504].includes(res.status) && !res.headers.has('Retry-After');
        throw new Error('http ' + res.status);
      }
      return await res.arrayBuffer();
    } catch (error) {
      if (attempt || !transient || (typeof navigator !== 'undefined' && navigator.onLine === false)) throw error;
    } finally {
      clearTimeout(timer);
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
}
