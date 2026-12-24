// Vercel Serverless Function: GET /api/youtube?q=Artista+Musica
// Requer a variavel de ambiente YOUTUBE_API_KEY configurada na Vercel (YouTube Data API v3)
module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 's-maxage=86400, stale-while-revalidate=604800');

  const apiKey = process.env.YOUTUBE_API_KEY;
  if (req.query && req.query.status === '1') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ configured: Boolean(apiKey) });
  }

  const query = String((req.query && req.query.q) || '').trim();
  if (!query) {
    return res.status(400).json({ error: 'Parametro q obrigatorio', videoId: null });
  }

  if (!apiKey) {
    return res.status(200).json({
      videoId: null,
      configured: false,
      message: 'YOUTUBE_API_KEY nao configurada na Vercel; usando previa de 30s como fallback.'
    });
  }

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

    const ytRes = await fetch(`https://www.googleapis.com/youtube/v3/search?${params.toString()}`);
    if (!ytRes.ok) {
      return res.status(200).json({
        videoId: null,
        configured: true,
        error: `YouTube API HTTP ${ytRes.status}`
      });
    }

    const data = await ytRes.json();
    const items = Array.isArray(data.items) ? data.items : [];
    const pick = items.find((it) => it && it.id && it.id.videoId);

    if (!pick) {
      return res.status(200).json({ videoId: null, configured: true });
    }

    return res.status(200).json({
      videoId: pick.id.videoId,
      title: pick.snippet ? pick.snippet.title : '',
      channel: pick.snippet ? pick.snippet.channelTitle : '',
      configured: true
    });
  } catch (err) {
    return res.status(200).json({
      videoId: null,
      configured: true,
      error: err && err.message ? err.message : 'Falha ao consultar YouTube API'
    });
  }
};
