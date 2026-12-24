// Vercel Serverless Function: GET /api/search?q=Nirvana&limit=25
// Proxy seguro com cache CDN (elimina JSONP no cliente) + fallback automatico Deezer se iTunes limitar taxa.
module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Metodo nao permitido', results: [] });
  }

  const rawQuery = Array.isArray(req.query && req.query.q) ? req.query.q[0] : (req.query && req.query.q);
  const query = String(rawQuery || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, 120);

  if (!query) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Parametro q obrigatorio', results: [] });
  }

  const rawLimit = Number(req.query && req.query.limit);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(25, Math.floor(rawLimit))) : 25;

  async function fetchWithTimeout(url, ms = 5000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      return await fetch(url, {
        signal: controller.signal,
        headers: { 'User-Agent': 'RiffAndFlow/1.0 (+https://riff-e-flow.vercel.app)' }
      });
    } finally {
      clearTimeout(timer);
    }
  }

  // 1. Tenta iTunes Search API
  try {
    const params = new URLSearchParams({
      term: query,
      media: 'music',
      entity: 'song',
      country: 'BR',
      limit: String(limit)
    });
    const itRes = await fetchWithTimeout(`https://itunes.apple.com/search?${params.toString()}`, 4500);
    if (itRes.ok) {
      const data = await itRes.json();
      if (data && Array.isArray(data.results) && data.results.length) {
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
        return res.status(200).json({ source: 'itunes', results: data.results });
      }
    }
  } catch {
    // segue para fallback Deezer
  }

  // 2. Fallback: Deezer Public Search API (gratuita, sem chave, com capa e previa MP3 de 30s)
  try {
    const dzParams = new URLSearchParams({ q: query, limit: String(limit) });
    const dzRes = await fetchWithTimeout(`https://api.deezer.com/search?${dzParams.toString()}`, 5000);
    if (dzRes.ok) {
      const dzData = await dzRes.json();
      const list = dzData && Array.isArray(dzData.data) ? dzData.data : [];
      const mapped = list.map((item) => ({
        trackId: `dz-${item.id}`,
        trackName: item.title_short || item.title || 'Sem titulo',
        artistName: item.artist ? item.artist.name : 'Artista desconhecido',
        collectionName: item.album ? item.album.title : '',
        releaseDate: '',
        primaryGenreName: 'Música',
        artworkUrl100: item.album ? (item.album.cover_big || item.album.cover_medium || '') : '',
        previewUrl: item.preview || ''
      }));
      if (mapped.length) {
        res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
        return res.status(200).json({ source: 'deezer', results: mapped });
      }
    }
  } catch {
    // retorna vazio abaixo
  }

  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ source: 'none', results: [] });
};
