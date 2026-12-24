// Vercel Serverless Function: GET /api/youtube?q=Artista+Musica
// Requer a variavel de ambiente YOUTUBE_API_KEY configurada na Vercel (YouTube Data API v3)
const VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Metodo nao permitido', videoId: null });
  }

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (req.query && req.query.status === '1') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ configured: Boolean(apiKey) });
  }

  const rawQuery = Array.isArray(req.query && req.query.q) ? req.query.q[0] : (req.query && req.query.q);
  const query = String(rawQuery || '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, 120);

  if (!query) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).json({ error: 'Parametro q obrigatorio', videoId: null });
  }

  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({
      videoId: null,
      configured: false
    });
  }

  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    const params = new URLSearchParams({
      part: 'snippet',
      type: 'video',
      videoEmbeddable: 'true',
      videoCategoryId: '10',
      maxResults: '3',
      q: query,
      key: apiKey
    });

    const ytRes = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`, {
      signal: controller.signal
    });

    if (!ytRes.ok) {
      return res.status(200).json({ videoId: null, configured: true });
    }

    const data = await ytRes.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const pick = items.find((it) => it && it.id && VIDEO_ID_RE.test(String(it.id.videoId || '')));

    if (!pick) {
      return res.status(200).json({ videoId: null, configured: true });
    }

    return res.status(200).json({
      videoId: pick.id.videoId,
      title: pick.snippet ? String(pick.snippet.title || '').slice(0, 160) : '',
      channel: pick.snippet ? String(pick.snippet.channelTitle || '').slice(0, 100) : '',
      configured: true
    });
  } catch {
    return res.status(200).json({ videoId: null, configured: true });
  } finally {
    clearTimeout(timeoutId);
  }
};
