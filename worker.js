export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return cors(new Response(null, { status: 204 }));
    if (url.pathname === '/' || url.pathname === '/health') return cors(new Response('OK'));
    if (url.pathname !== '/download') return cors(new Response('Not found', { status: 404 }));

    try {
      const input = url.searchParams.get('url') || '';
      const format = (url.searchParams.get('format') || 'pdf').toLowerCase();
      if (!['pdf', 'txt'].includes(format)) return cors(new Response('Unsupported format', { status: 400 }));
      const source = new URL(input);
      if (!source.hostname.toLowerCase().includes('archive.org')) return cors(new Response('Only archive.org URLs are supported', { status: 400 }));

      const fileUrl = await resolveArchiveFileUrl(source, format);
      if (!fileUrl) return cors(new Response(`No ${format.toUpperCase()} file found`, { status: 404 }));

      const upstream = await fetch(fileUrl, { redirect: 'follow' });
      if (!upstream.ok || !upstream.body) return cors(new Response(`Archive file request failed: ${upstream.status}`, { status: 502 }));

      const filename = safeFilename(decodeURIComponent(new URL(fileUrl).pathname.split('/').pop() || `download.${format}`));
      const headers = new Headers();
      headers.set('Content-Type', upstream.headers.get('Content-Type') || (format === 'pdf' ? 'application/pdf' : 'text/plain; charset=utf-8'));
      headers.set('Content-Disposition', `attachment; filename="${filename}"`);
      const len = upstream.headers.get('Content-Length');
      if (len) headers.set('Content-Length', len);
      headers.set('Cache-Control', 'no-store');
      headers.set('Access-Control-Allow-Origin', '*');
      return new Response(upstream.body, { status: 200, headers });
    } catch (err) {
      return cors(new Response('Error: ' + err.message, { status: 500 }));
    }
  }
};

async function resolveArchiveFileUrl(source, format) {
  const path = source.pathname.toLowerCase();
  if (path.includes('/download/') && path.endsWith('.' + format)) return source.toString();
  const identifier = getArchiveIdentifier(source);
  if (!identifier) throw new Error('Could not detect Archive.org identifier');
  const metadataUrl = `https://archive.org/metadata/${encodeURIComponent(identifier)}`;
  const metaRes = await fetch(metadataUrl, { redirect: 'follow' });
  if (!metaRes.ok) throw new Error(`Metadata request failed: ${metaRes.status}`);
  const meta = await metaRes.json();
  const files = Array.isArray(meta.files) ? meta.files : [];
  let file;
  if (format === 'pdf') {
    file = files.find(f => /_text\.pdf$/i.test(f.name)) || files.find(f => /\.pdf$/i.test(f.name) && /text pdf/i.test(f.format || '')) || files.find(f => /\.pdf$/i.test(f.name)) || files.find(f => /pdf/i.test(f.format || ''));
  } else {
    file = files.find(f => /_djvu\.txt$/i.test(f.name)) || files.find(f => /\.txt$/i.test(f.name)) || files.find(f => /plain text/i.test(f.format || ''));
  }
  if (!file) return null;
  return `https://archive.org/download/${encodeURIComponent(identifier)}/${encodeURIComponent(file.name)}`;
}

function getArchiveIdentifier(url) {
  const parts = url.pathname.split('/').filter(Boolean);
  const details = parts.indexOf('details');
  if (details !== -1 && parts[details + 1]) return parts[details + 1];
  const download = parts.indexOf('download');
  if (download !== -1 && parts[download + 1]) return parts[download + 1];
  return '';
}

function safeFilename(name) { return name.replace(/[\\/:*?"<>|]/g, '_'); }
function cors(response) { response.headers.set('Access-Control-Allow-Origin', '*'); response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS'); response.headers.set('Access-Control-Allow-Headers', 'Content-Type'); return response; }
