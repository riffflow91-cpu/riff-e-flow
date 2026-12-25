(() => {
  const STORAGE_KEY = 'riff_flow_saved_v1';
  const HISTORY_KEY = 'riff_flow_history_v1';
  const MAX_HISTORY_ITEMS = 30;
  const BR_SUBGENRES = new Set([
    'BRock (Rock Nacional anos 80)',
    'Samba Rock',
    'Manguebeat',
    'Tropicália / Rock Psicodélico Brasileiro',
    'Rock Gaúcho',
    'Rock Rural',
    'Rap Nacional (Old School / Clássico)',
    'Trap BR',
    'Drill BR',
    'Boom Bap BR / Rap Underground',
    'Rap Acústico / Poesia Acústica',
    'Rap Gospel',
    'Mangue Rap / Regional',
    'Geek Rap / Nerd Rap'
  ]);
  const BR_ARTISTS = new Set([
    'charlie brown jr.',
    "racionais mc's",
    'sabotage',
    'djonga',
    'emicida',
    'legião urbana',
    'jorge ben jor',
    'chico science & nação zumbi',
    'os mutantes',
    'engenheiros do hawaii',
    'sá, rodrix & guarabyra',
    'matuê',
    'major rd',
    "bk'",
    'pineapple stormtv',
    'pregador luo',
    'faces do subúrbio',
    '7 minutoz'
  ]);

  const YT_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
  const HEX_COLOR_RE = /^#[0-9a-fA-F]{3,8}$/;
  const MAX_SAVED_ITEMS = 200;

  function safeYoutubeId(id) {
    const s = String(id || '').trim();
    return YT_ID_RE.test(s) ? s : '';
  }

  function safeHttpUrl(url) {
    if (!url) return '';
    try {
      const u = new URL(String(url).replace(/^http:\/\//i, 'https://'));
      return u.protocol === 'https:' ? u.href : '';
    } catch {
      return '';
    }
  }

  function safeCssColor(color, fallback) {
    const s = String(color || '').trim();
    return HEX_COLOR_RE.test(s) ? s : fallback;
  }

  function safePalette(palette) {
    if (Array.isArray(palette) && palette.length >= 2) {
      return [safeCssColor(palette[0], '#20182e'), safeCssColor(palette[1], '#ff4438')];
    }
    return ['#20182e', '#ff4438'];
  }

  const curatedAliases = window.CURATED_SUBGENRE_ALIASES || {};
  const baseCurated = (window.CURATED_TRACKS || []).map((t) => {
    const ytId = safeYoutubeId(t.youtubeId);
    return {
      ...t,
      youtubeId: ytId,
      subgenre: curatedAliases[t.id] || t.subgenre,
      artwork: safeHttpUrl(t.artwork) || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : ''),
      palette: safePalette(t.palette)
    };
  });
  const extraSurprise = (window.SURPRISE_TRACKS || []).map((t) => {
    const ytId = safeYoutubeId(t.youtubeId);
    return {
      ...t,
      youtubeId: ytId,
      artwork: safeHttpUrl(t.artwork) || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : ''),
      palette: safePalette(t.palette)
    };
  });
  const allDiscoveryTracks = [...baseCurated, ...extraSurprise];
  const subgenreGroups = window.SUBGENRE_GROUPS || [];
  const totalSubgenres = subgenreGroups.reduce((acc, g) => acc + g.items.length, 0);

  const state = {
    view: 'explore', // 'explore' | 'saved'
    genre: 'all',    // 'all' | 'rock' | 'rap' | 'fusion'
    subgenre: '',    // '' = todos do genero ativo, ou nome exato de um dos 108 subgeneros
    subgenreSearch: '',
    vibe: 'Todas',
    tracks: baseCurated,
    surprisePool: allDiscoveryTracks,
    liveResults: [],
    liveQuery: '',
    savedMap: loadSaved(),
    history: loadHistory(),
    customQueue: [],
    customQueueLabel: '',
    shuffle: false,
    repeatMode: 'off', // 'off' | 'all' | 'one'
    queueOpen: false,
    queueTab: 'upnext', // 'upnext' | 'history'
    quizOpen: false,
    quizStep: 0,
    quizAnswers: { universe: 'all', vibe: 'Todas', origin: 'any' },
    spotlightId: null,
    currentTrack: null,
    playbackEngine: 'none', // 'youtube' | 'audio' | 'none'
    isPlaying: false,
    loadingId: null,
    lyricsOpen: false,
    lyricsFontSize: 0.96,
    currentLyricsText: '',
    syncedLines: [],
    lyricsSyncOffset: 0,
    activeLyricIndex: -1
  };

  const lyricsCache = new Map();
  const ytLookupCache = new Map();
  let lyricsReqSeq = 0;
  let ytApiConfigured = false;
  let ytPlayer = null;
  let ytReady = false;
  let pendingYtVideoId = null;
  let ytTickTimer = null;

  // Elemento <audio playsinline> no DOM (essencial para reproducao no iOS/WebKit)
  const audio = document.getElementById('audioPlayer') || new Audio();
  audio.playsInline = true;
  audio.setAttribute('playsinline', '');
  audio.setAttribute('webkit-playsinline', '');
  try {
    audio.volume = 0.8;
  } catch {
    // volume e somente leitura no iOS
  }

  // WAV silencioso minimo para desbloquear sessao de audio no iOS de forma sincrona dentro do toque
  const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
  let audioUnlocked = false;
  let playReqSeq = 0;

  function isSilentUnlockSrc() {
    return Boolean(audio.currentSrc && audio.currentSrc.startsWith('data:')) ||
      Boolean(audio.src && audio.src.startsWith('data:'));
  }

  function unlockAudioSync() {
    if (audioUnlocked) return;
    try {
      audio.src = SILENT_WAV;
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          audioUnlocked = true;
          if (isSilentUnlockSrc()) {
            audio.pause();
          }
        }).catch(() => {});
      } else {
        audioUnlocked = true;
      }
    } catch {
      // segue normalmente
    }
  }

  // DOM refs
  const els = {
    brandHome: document.getElementById('brandHome'),
    searchForm: document.getElementById('searchForm'),
    searchInput: document.getElementById('searchInput'),
    navExplore: document.getElementById('navExplore'),
    navQuiz: document.getElementById('navQuiz'),
    navSaved: document.getElementById('navSaved'),
    installAppBtn: document.getElementById('installAppBtn'),
    savedCount: document.getElementById('savedCount'),
    heroSection: document.getElementById('heroSection'),
    heroSurpriseBtn: document.getElementById('heroSurpriseBtn'),
    heroSurpriseLabel: document.getElementById('heroSurpriseLabel'),
    heroOnlyRock: document.getElementById('heroOnlyRock'),
    heroOnlyRap: document.getElementById('heroOnlyRap'),
    heroOnlyFusion: document.getElementById('heroOnlyFusion'),
    toggleSubgenresBtn: document.getElementById('toggleSubgenresBtn'),
    subgenreCountBadge: document.getElementById('subgenreCountBadge'),
    activeSubgenreBar: document.getElementById('activeSubgenreBar'),
    activeSubgenreName: document.getElementById('activeSubgenreName'),
    clearSubgenreBtn: document.getElementById('clearSubgenreBtn'),
    subgenrePanel: document.getElementById('subgenrePanel'),
    subgenreSearchInput: document.getElementById('subgenreSearchInput'),
    closeSubgenresBtn: document.getElementById('closeSubgenresBtn'),
    subgenreGroups: document.getElementById('subgenreGroups'),
    quickChips: document.getElementById('quickChips'),
    spotlightCard: document.getElementById('spotlightCard'),
    liveSection: document.getElementById('liveSection'),
    liveHeading: document.getElementById('liveHeading'),
    liveSubtitle: document.getElementById('liveSubtitle'),
    liveGrid: document.getElementById('liveGrid'),
    clearLiveBtn: document.getElementById('clearLiveBtn'),
    controlsBar: document.getElementById('controlsBar'),
    vibeFilters: document.getElementById('vibeFilters'),
    catalogTitle: document.getElementById('catalogTitle'),
    catalogSubtitle: document.getElementById('catalogSubtitle'),
    trackGrid: document.getElementById('trackGrid'),
    playerThumb: document.getElementById('playerThumb'),
    playerTitle: document.getElementById('playerTitle'),
    playerModeBadge: document.getElementById('playerModeBadge'),
    playerArtist: document.getElementById('playerArtist'),
    playerShuffleBtn: document.getElementById('playerShuffleBtn'),
    playerPrevBtn: document.getElementById('playerPrevBtn'),
    playerPlayBtn: document.getElementById('playerPlayBtn'),
    playerNextBtn: document.getElementById('playerNextBtn'),
    playerRepeatBtn: document.getElementById('playerRepeatBtn'),
    progressTrack: document.getElementById('progressTrack'),
    progressFill: document.getElementById('progressFill'),
    timeCurrent: document.getElementById('timeCurrent'),
    timeDuration: document.getElementById('timeDuration'),
    volumeSlider: document.getElementById('volumeSlider'),
    eqBars: document.getElementById('eqBars'),
    playerVideoJumpBtn: document.getElementById('playerVideoJumpBtn'),
    playerQueueBtn: document.getElementById('playerQueueBtn'),
    playerLyricsBtn: document.getElementById('playerLyricsBtn'),
    playerShareBtn: document.getElementById('playerShareBtn'),
    playerYtLink: document.getElementById('playerYtLink'),
    queueDrawer: document.getElementById('queueDrawer'),
    queueDrawerTitle: document.getElementById('queueDrawerTitle'),
    queueDrawerSubtitle: document.getElementById('queueDrawerSubtitle'),
    queueRadioBtn: document.getElementById('queueRadioBtn'),
    queueCloseBtn: document.getElementById('queueCloseBtn'),
    queueTabUpNext: document.getElementById('queueTabUpNext'),
    queueTabHistory: document.getElementById('queueTabHistory'),
    queueUpNextCount: document.getElementById('queueUpNextCount'),
    queueHistoryCount: document.getElementById('queueHistoryCount'),
    queueContent: document.getElementById('queueContent'),
    queueClearBtn: document.getElementById('queueClearBtn'),
    queueModeLabel: document.getElementById('queueModeLabel'),
    quizModal: document.getElementById('quizModal'),
    quizCloseBtn: document.getElementById('quizCloseBtn'),
    quizProgressFill: document.getElementById('quizProgressFill'),
    quizBody: document.getElementById('quizBody'),
    stageHeader: document.getElementById('stageHeader'),
    videoStageViewport: document.getElementById('videoStageViewport'),
    stagePoster: document.getElementById('stagePoster'),
    stagePosterImg: document.getElementById('stagePosterImg'),
    stagePosterLabel: document.getElementById('stagePosterLabel'),
    stageFooter: document.getElementById('stageFooter'),
    lyricsDrawer: document.getElementById('lyricsDrawer'),
    lyricsTitle: document.getElementById('lyricsTitle'),
    lyricsArtist: document.getElementById('lyricsArtist'),
    lyricsSource: document.getElementById('lyricsSource'),
    lyricsContent: document.getElementById('lyricsContent'),
    lyricsSyncControls: document.getElementById('lyricsSyncControls'),
    lyricsSyncHint: document.getElementById('lyricsSyncHint'),
    syncMinusBtn: document.getElementById('syncMinusBtn'),
    syncResetBtn: document.getElementById('syncResetBtn'),
    syncPlusBtn: document.getElementById('syncPlusBtn'),
    lyricsCloseBtn: document.getElementById('lyricsCloseBtn'),
    lyricsFontDown: document.getElementById('lyricsFontDown'),
    lyricsFontUp: document.getElementById('lyricsFontUp'),
    lyricsCopyBtn: document.getElementById('lyricsCopyBtn'),
    lyricsLetrasLink: document.getElementById('lyricsLetrasLink'),
    lyricsGeniusLink: document.getElementById('lyricsGeniusLink'),
    toast: document.getElementById('toast')
  };

  // Utils
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function ytSearchUrl(track) {
    if (track && track.youtubeId) {
      return `https://www.youtube.com/watch?v=${encodeURIComponent(track.youtubeId)}`;
    }
    return 'https://www.youtube.com/results?search_query=' +
      encodeURIComponent(`${track.artist} ${track.title}`);
  }

  function formatTime(secs) {
    if (!Number.isFinite(secs) || secs < 0) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function initialsOf(artist) {
    return String(artist || '?')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase();
  }

  let toastTimer = null;
  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 3200);
  }

  function sanitizeSavedTrack(raw) {
    if (!raw || typeof raw !== 'object' || !raw.id || !raw.title) return null;
    const ytId = safeYoutubeId(raw.youtubeId);
    const genre = ['rock', 'rap', 'fusion', 'live'].includes(raw.genre) ? raw.genre : 'live';
    return {
      id: String(raw.id).slice(0, 80),
      title: String(raw.title).slice(0, 160),
      artist: String(raw.artist || 'Artista').slice(0, 120),
      album: String(raw.album || '').slice(0, 120),
      year: raw.year ? String(raw.year).slice(0, 10) : '',
      genre,
      subgenre: String(raw.subgenre || 'Descoberta').slice(0, 80),
      vibe: String(raw.vibe || '').slice(0, 40),
      whyListen: String(raw.whyListen || '').slice(0, 320),
      youtubeId: ytId,
      artwork: safeHttpUrl(raw.artwork) || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : ''),
      previewUrl: safeHttpUrl(raw.previewUrl),
      palette: safePalette(raw.palette)
    };
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const clean = {};
      for (const [k, v] of Object.entries(parsed).slice(0, MAX_SAVED_ITEMS)) {
        const item = sanitizeSavedTrack(v);
        if (item) clean[k] = item;
      }
      return clean;
    } catch {
      return {};
    }
  }

  function persistSaved() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.savedMap));
    } catch {
      // ignora quota/modo privado
    }
    els.savedCount.textContent = Object.keys(state.savedMap).length;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.slice(0, MAX_HISTORY_ITEMS).map(sanitizeSavedTrack).filter(Boolean);
    } catch {
      return [];
    }
  }

  function persistHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, MAX_HISTORY_ITEMS)));
    } catch {
      // ignora quota/modo privado
    }
  }

  function recordHistory(track) {
    const clean = sanitizeSavedTrack(track);
    if (!clean) return;
    state.history = [clean, ...state.history.filter((t) => t.id !== clean.id)].slice(0, MAX_HISTORY_ITEMS);
    persistHistory();
    renderQueueDrawer();
  }

  // Busca musical segura via /api/search (sem injecao JSONP; fallback para iTunes direto apenas em file://)
  async function itunesSearch(term, limit = 10) {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 8000);
      try {
        const params = new URLSearchParams({ q: term, limit: String(limit) });
        const res = await fetch(`/api/search?${params.toString()}`, { signal: ctrl.signal });
        if (!res.ok) throw new Error('Falha na busca ao vivo');
        const data = await res.json();
        return data && Array.isArray(data.results) ? data.results : [];
      } finally {
        clearTimeout(timer);
      }
    }

    // Fallback para visualizacao local via file://
    const params = new URLSearchParams({
      term,
      media: 'music',
      entity: 'song',
      country: 'BR',
      limit: String(limit)
    });
    const res = await fetch(`https://itunes.apple.com/search?${params.toString()}`);
    if (!res.ok) throw new Error('Sem conexão com a busca ao vivo');
    const data = await res.json();
    return data && Array.isArray(data.results) ? data.results : [];
  }

  function toHttps(url) {
    if (!url) return '';
    return String(url).replace(/^http:\/\//i, 'https://');
  }

  function upgradeArtwork(url) {
    if (!url) return '';
    return toHttps(url).replace(/100x100bb/i, '600x600bb');
  }

  function mapItunesItem(item) {
    const genreName = String(item.primaryGenreName || '').toLowerCase();
    const isRap = /hip|rap|trap/.test(genreName);
    const isRock = /rock|metal|punk|grunge|alternative|indie/.test(genreName);
    const genre = isRap ? 'rap' : isRock ? 'rock' : 'live';
    return {
      id: `itunes-${item.trackId}`,
      title: item.trackName || 'Sem título',
      artist: item.artistName || 'Artista desconhecido',
      album: item.collectionName || '',
      year: item.releaseDate ? new Date(item.releaseDate).getFullYear() : '',
      genre,
      subgenre: item.primaryGenreName || 'Descoberta',
      vibe: 'Ao vivo',
      whyListen: item.collectionName ? `Álbum: ${item.collectionName}` : 'Resultado da busca ao vivo com prévia de 30s.',
      artwork: upgradeArtwork(item.artworkUrl100),
      previewUrl: toHttps(item.previewUrl || ''),
      palette: genre === 'rap' ? ['#2e1065', '#a855f7'] : ['#3d0c02', '#ff4438']
    };
  }

  const hydratePromises = new Map();
  async function hydrateTrack(track) {
    if (track.previewUrl && track.artwork) return track;
    if (hydratePromises.has(track.id)) return hydratePromises.get(track.id);

    const p = (async () => {
      try {
        const results = await itunesSearch(`${track.artist} ${track.title}`, 3);
        const best = results.find((r) => r.previewUrl) || results[0];
        if (best) {
          if (best.artworkUrl100) track.artwork = upgradeArtwork(best.artworkUrl100);
          if (best.previewUrl) track.previewUrl = toHttps(best.previewUrl);
        }
      } catch {
        // segue com fallback visual e link do YouTube
      }
      hydratePromises.delete(track.id);
      return track;
    })();

    hydratePromises.set(track.id, p);
    return p;
  }

  // Atualiza apenas a capa no DOM sem destruir os botoes (evita perder toques no iOS)
  function patchCardArtwork(track) {
    if (!track || !track.artwork) return;
    const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(track.id) : String(track.id).replace(/"/g, '\\"');
    document.querySelectorAll(`[data-card-id="${escapedId}"] .card-art-wrap`).forEach((wrap) => {
      const fallback = wrap.querySelector('.art-fallback');
      if (fallback) {
        const img = document.createElement('img');
        img.src = track.artwork;
        img.alt = track.title;
        img.loading = 'lazy';
        img.decoding = 'async';
        fallback.replaceWith(img);
      }
    });
  }

  // Hidrata apenas faixas que ainda nao possuem video no YouTube nem capa (zero trafego desnecessario no carregamento inicial)
  let hydrationRunning = false;
  async function hydrateVisibleCovers() {
    if (hydrationRunning) return;
    const pending = getFilteredTracks().filter((t) => !t.youtubeId && (!t.previewUrl || !t.artwork));
    if (!pending.length) return;
    hydrationRunning = true;
    try {
      for (const track of pending) {
        await hydrateTrack(track);
        patchCardArtwork(track);
        await new Promise((r) => setTimeout(r, 180));
      }
    } finally {
      hydrationRunning = false;
    }
  }

  const PLAY_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"></polygon></svg>';
  const PAUSE_SVG = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>';

  // Atualizacao cirurgica do estado visual de reproducao sem reconstruir todos os cards no DOM
  function syncPlayingIndicators() {
    const curId = state.currentTrack ? state.currentTrack.id : null;
    document.querySelectorAll('.track-card[data-card-id]').forEach((card) => {
      const id = card.dataset.cardId;
      const isPlayingThis = Boolean(curId && id === curId && state.isPlaying);
      const isLoading = state.loadingId === id;
      card.classList.toggle('is-playing', isPlayingThis);
      const btn = card.querySelector('.play-overlay');
      if (btn) {
        btn.innerHTML = isLoading
          ? '<span style="font-size:0.78rem;font-weight:700;">...</span>'
          : isPlayingThis
            ? PAUSE_SVG
            : PLAY_SVG;
      }
    });
    renderSpotlight();
  }
  function findTrackById(id) {
    return (
      state.surprisePool.find((t) => t.id === id) ||
      state.tracks.find((t) => t.id === id) ||
      state.liveResults.find((t) => t.id === id) ||
      state.customQueue.find((t) => t.id === id) ||
      state.history.find((t) => t.id === id) ||
      state.savedMap[id] ||
      null
    );
  }

  function trackMatchesGenre(track, genre) {
    if (!track) return false;
    if (genre === 'all') return true;
    if (genre === 'fusion') {
      return track.genre === 'fusion' ||
        track.subgenre === 'Rap Metal' ||
        track.subgenre === 'Skate Rap / Crossover';
    }
    return track.genre === genre;
  }

  // ===== Motor YouTube IFrame API (musica completa) =====
  function stopYtTicker() {
    if (ytTickTimer) {
      clearInterval(ytTickTimer);
      ytTickTimer = null;
    }
  }

  function startYtTicker() {
    stopYtTicker();
    ytTickTimer = setInterval(() => {
      if (state.playbackEngine !== 'youtube' || !ytPlayer || !ytReady) return;
      try {
        const cur = ytPlayer.getCurrentTime ? ytPlayer.getCurrentTime() : 0;
        const dur = ytPlayer.getDuration ? ytPlayer.getDuration() : 0;
        if (dur > 0) {
          const pct = Math.min(100, (cur / dur) * 100);
          els.progressFill.style.width = `${pct}%`;
          els.timeCurrent.textContent = formatTime(cur);
          els.timeDuration.textContent = formatTime(dur);
        }
        updateActiveLyricLine(false);
      } catch {
        // ignora enquanto iframe troca de video
      }
    }, 250);
  }

  function setYtDockVisible(visible) {
    if (els.videoStageViewport) {
      els.videoStageViewport.classList.toggle('is-youtube-live', Boolean(visible));
    }
    if (els.playerVideoJumpBtn) {
      els.playerVideoJumpBtn.hidden = !visible;
    }
  }

  function getCurrentPlaybackTime() {
    if (state.playbackEngine === 'youtube' && ytPlayer && ytReady && ytPlayer.getCurrentTime) {
      try {
        return ytPlayer.getCurrentTime() || 0;
      } catch {
        return 0;
      }
    }
    return isSilentUnlockSrc() ? 0 : (audio.currentTime || 0);
  }

  function createOrLoadYtPlayer(videoId) {
    if (!videoId) return;
    if (ytPlayer && ytReady) {
      try {
        ytPlayer.loadVideoById(videoId);
        ytPlayer.playVideo();
      } catch {
        pendingYtVideoId = videoId;
      }
      return;
    }

    pendingYtVideoId = videoId;
    if (window.YT && window.YT.Player && !ytPlayer) {
      initYtPlayerInstance(videoId);
    }
  }

  function initYtPlayerInstance(videoId) {
    if (ytPlayer || !window.YT || !window.YT.Player) return;
    const playerVars = {
      autoplay: 1,
      playsinline: 1,
      rel: 0,
      modestbranding: 1,
      enablejsapi: 1
    };
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      playerVars.origin = location.origin;
    }

    ytPlayer = new window.YT.Player('ytPlayerMount', {
      width: '100%',
      height: '100%',
      videoId,
      playerVars,
      events: {
        onReady: () => {
          ytReady = true;
          try {
            ytPlayer.setVolume(Math.round(Number(els.volumeSlider.value) * 100));
          } catch {}
          if (pendingYtVideoId && pendingYtVideoId !== videoId) {
            ytPlayer.loadVideoById(pendingYtVideoId);
          } else {
            ytPlayer.playVideo();
          }
          pendingYtVideoId = null;
        },
        onStateChange: (ev) => {
          if (state.playbackEngine !== 'youtube') return;
          const YTState = window.YT ? window.YT.PlayerState : {};
          if (ev.data === YTState.PLAYING) {
            state.isPlaying = true;
            startYtTicker();
            updatePlayerUI();
            syncPlayingIndicators();
          } else if (ev.data === YTState.PAUSED) {
            state.isPlaying = false;
            stopYtTicker();
            updatePlayerUI();
            syncPlayingIndicators();
          } else if (ev.data === YTState.ENDED) {
            stopYtTicker();
            playAdjacentTrack(1, true);
          }
        },
        onError: () => {
          if (state.playbackEngine !== 'youtube' || !state.currentTrack) return;
          const failedTrack = state.currentTrack;
          failedTrack.youtubeBlocked = true;
          stopYtTicker();
          setYtDockVisible(false);
          if (failedTrack.previewUrl) {
            showToast('Vídeo indisponível para incorporação — tocando prévia de 30s.');
            startTrackAudioSync(failedTrack);
          } else {
            hydrateTrack(failedTrack).then(() => {
              if (failedTrack.previewUrl) {
                showToast('Vídeo indisponível para incorporação — tocando prévia de 30s.');
                startTrackAudioSync(failedTrack);
              } else {
                state.isPlaying = false;
                updatePlayerUI();
                syncPlayingIndicators();
                showToast('Vídeo bloqueado para incorporação — use o botão YouTube ↗.');
              }
            });
          }
        }
      }
    });
  }

  window.onYouTubeIframeAPIReady = () => {
    if (pendingYtVideoId && !ytPlayer) {
      initYtPlayerInstance(pendingYtVideoId);
    }
  };

  async function checkYoutubeApiStatus() {
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    try {
      const res = await fetch('/api/youtube?status=1');
      if (res.ok) {
        const data = await res.json();
        ytApiConfigured = Boolean(data && data.configured);
      }
    } catch {
      ytApiConfigured = false;
    }
  }

  async function lookupYoutubeVideoId(track) {
    if (track.youtubeId) return track.youtubeId;
    if (!ytApiConfigured) return null;
    const key = `${normalizeText(track.artist)}::${normalizeText(track.title)}`;
    if (ytLookupCache.has(key)) return ytLookupCache.get(key);
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3500);
      const res = await fetch(`/api/youtube?q=${encodeURIComponent(`${track.artist} ${track.title} official`)}`, {
        signal: ctrl.signal
      });
      clearTimeout(timer);
      if (!res.ok) return null;
      const data = await res.json();
      const vid = data && data.videoId ? data.videoId : null;
      ytLookupCache.set(key, vid);
      if (vid) track.youtubeId = vid;
      return vid;
    } catch {
      return null;
    }
  }

  function startYoutubeTrack(track) {
    if (!audio.paused) {
      try {
        audio.pause();
      } catch {}
    }
    state.playbackEngine = 'youtube';
    state.currentTrack = track;
    state.lyricsSyncOffset = 0;
    state.activeLyricIndex = -1;
    state.isPlaying = true;
    els.progressFill.style.width = '0%';
    els.timeCurrent.textContent = '0:00';
    els.timeDuration.textContent = '--:--';

    setYtDockVisible(true);
    recordHistory(track);
    updatePlayerUI();
    renderAll();
    loadLyricsForTrack(track);
    createOrLoadYtPlayer(track.youtubeId);
  }

  // Inicia reproducao de previa 30s de forma sincrona dentro do gesto do usuario (fallback iTunes / iOS)
  function startTrackAudioSync(track) {
    stopYtTicker();
    setYtDockVisible(false);
    if (ytPlayer && ytReady && ytPlayer.pauseVideo) {
      try {
        ytPlayer.pauseVideo();
      } catch {}
    }

    state.playbackEngine = 'audio';
    state.currentTrack = track;
    state.lyricsSyncOffset = 0;
    state.activeLyricIndex = -1;
    audio.src = track.previewUrl;
    audio.load();
    const playPromise = audio.play();

    recordHistory(track);
    updatePlayerUI();
    // Carrega a letra em segundo plano sem abrir automaticamente (so abre se o usuario clicar em "Letra")
    loadLyricsForTrack(track);

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          audioUnlocked = true;
          state.isPlaying = true;
          updatePlayerUI();
          renderAll();
        })
        .catch(() => {
          state.isPlaying = false;
          updatePlayerUI();
          renderAll();
          showToast('Toque no botão ▶ do player abaixo para iniciar o som no iOS.');
        });
    } else {
      audioUnlocked = true;
      state.isPlaying = true;
      updatePlayerUI();
      renderAll();
    }
  }

  function getPlaybackQueue() {
    const curId = state.currentTrack ? state.currentTrack.id : null;
    if (curId && state.liveResults.some((t) => t.id === curId)) {
      return state.liveResults;
    }
    if (curId && !state.tracks.some((t) => t.id === curId) && state.surprisePool.some((t) => t.id === curId)) {
      const pool = state.surprisePool.filter((t) => trackMatchesGenre(t, state.genre));
      if (pool.length > 1) return pool;
    }
    const filtered = getFilteredTracks();
    if (filtered.length > 1) return filtered;
    const genrePool = state.surprisePool.filter((t) => trackMatchesGenre(t, state.genre));
    return genrePool.length ? genrePool : state.surprisePool;
  }

  function getUpcomingTracks() {
    const curId = state.currentTrack ? state.currentTrack.id : null;
    const baseQueue = getPlaybackQueue();
    const seen = new Set(curId ? [curId] : []);
    const result = [];

    for (const t of state.customQueue) {
      if (t && !seen.has(t.id)) {
        seen.add(t.id);
        result.push({ track: t, isCustom: true });
      }
    }

    const curIdx = curId ? baseQueue.findIndex((t) => t.id === curId) : -1;
    const orderedBase = curIdx >= 0
      ? [...baseQueue.slice(curIdx + 1), ...baseQueue.slice(0, curIdx)]
      : baseQueue;

    for (const t of orderedBase) {
      if (t && !seen.has(t.id) && result.length < 25) {
        seen.add(t.id);
        result.push({ track: t, isCustom: false });
      }
    }
    return result;
  }

  function enqueueTrack(trackId) {
    const track = findTrackById(trackId);
    if (!track) return;
    if (state.customQueue.some((t) => t.id === track.id)) {
      showToast(`"${track.title}" já está na fila.`);
      return;
    }
    state.customQueue.push(track);
    if (!state.customQueueLabel) state.customQueueLabel = 'Fila personalizada';
    renderQueueDrawer();
    showToast(`Adicionada à fila: ${track.artist} — ${track.title}`);
  }

  function replayCurrentTrack() {
    if (!state.currentTrack) return;
    state.lyricsSyncOffset = 0;
    state.activeLyricIndex = -1;
    if (state.playbackEngine === 'youtube' && ytPlayer && ytReady) {
      try {
        ytPlayer.seekTo(0, true);
        ytPlayer.playVideo();
      } catch {}
      return;
    }
    if (state.playbackEngine === 'audio') {
      try {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } catch {}
    }
  }

  function playAdjacentTrack(step = 1, isAutoAdvance = false) {
    if (isAutoAdvance && state.repeatMode === 'one' && state.currentTrack) {
      replayCurrentTrack();
      return;
    }

    // Avancar pela fila personalizada / Quiz / Radio Parecida primeiro
    if (step > 0 && state.customQueue.length > 0) {
      const idx = state.shuffle
        ? Math.floor(Math.random() * state.customQueue.length)
        : 0;
      const [nextCustom] = state.customQueue.splice(idx, 1);
      if (!state.customQueue.length) state.customQueueLabel = '';
      renderQueueDrawer();
      if (nextCustom) {
        if (isAutoAdvance) showToast(`Próxima da fila: ${nextCustom.artist} — ${nextCustom.title}`);
        playOrToggleTrack(nextCustom.id);
        return;
      }
    }

    // Voltar para o historico quando clicar em Anterior
    if (step < 0 && state.history.length > 1 && state.currentTrack && state.history[0].id === state.currentTrack.id) {
      const prevHist = state.history[1];
      if (prevHist) {
        playOrToggleTrack(prevHist.id);
        return;
      }
    }

    const queue = getPlaybackQueue();
    if (!queue.length) return;

    const curId = state.currentTrack ? state.currentTrack.id : null;
    let nextTrack = null;

    if (state.shuffle && queue.length > 1) {
      const others = queue.filter((t) => t.id !== curId);
      nextTrack = others[Math.floor(Math.random() * others.length)];
    } else {
      const curIdx = curId ? queue.findIndex((t) => t.id === curId) : -1;
      const nextIdx = curIdx === -1
        ? 0
        : (curIdx + step + queue.length) % queue.length;
      nextTrack = queue[nextIdx];
    }

    if (!nextTrack || (queue.length === 1 && nextTrack.id === curId)) {
      state.isPlaying = false;
      els.progressFill.style.width = '0%';
      els.timeCurrent.textContent = '0:00';
      updatePlayerUI();
      renderAll();
      return;
    }

    if (isAutoAdvance) {
      showToast(`Próxima: ${nextTrack.artist} — ${nextTrack.title}`);
    }
    playOrToggleTrack(nextTrack.id);
  }

  function toggleCurrentPlayback() {
    if (!state.currentTrack) return;

    if (state.playbackEngine === 'youtube') {
      if (!ytPlayer || !ytReady) {
        if (state.currentTrack.youtubeId) createOrLoadYtPlayer(state.currentTrack.youtubeId);
        return;
      }
      if (state.isPlaying) {
        ytPlayer.pauseVideo();
      } else {
        ytPlayer.playVideo();
      }
      return;
    }

    if (!audio.src || isSilentUnlockSrc()) {
      playOrToggleTrack(state.currentTrack.id);
      return;
    }
    if (audio.paused) {
      const p = audio.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => showToast('Toque novamente no ▶ para iniciar o som.'));
      }
    } else {
      audio.pause();
    }
  }

  // Audio / YouTube playback unificado
  function playOrToggleTrack(trackId) {
    const track = findTrackById(trackId);
    if (!track) return;

    if (state.currentTrack && state.currentTrack.id === track.id && state.playbackEngine !== 'none') {
      toggleCurrentPlayback();
      return;
    }

    const myReq = ++playReqSeq;

    // 1. Prioridade: Faixa completa via YouTube IFrame Player (100% sincrono no toque!)
    if (track.youtubeId && !track.youtubeBlocked) {
      state.loadingId = null;
      startYoutubeTrack(track);
      return;
    }

    // 2. Se YOUTUBE_API_KEY estiver ativa na Vercel, busca o video completo para faixas da busca ao vivo
    if (ytApiConfigured && !track.youtubeBlocked) {
      unlockAudioSync();
      state.loadingId = track.id;
      renderAll();
      lookupYoutubeVideoId(track).then((vid) => {
        if (myReq !== playReqSeq) return;
        state.loadingId = null;
        if (vid) {
          startYoutubeTrack(track);
        } else if (track.previewUrl) {
          startTrackAudioSync(track);
        } else {
          renderAll();
          showToast('Faixa indisponível aqui — use o botão YouTube ↗.');
        }
      });
      return;
    }

    // 3. Fallback: previa de 30s do iTunes (100% sincrono se ja hidratada)
    if (track.previewUrl) {
      state.loadingId = null;
      startTrackAudioSync(track);
      return;
    }

    unlockAudioSync();
    state.loadingId = track.id;
    renderAll();

    hydrateTrack(track).then(() => {
      if (myReq !== playReqSeq) return;
      state.loadingId = null;

      if (!track.previewUrl) {
        renderAll();
        showToast('Prévia de 30s indisponível para esta faixa — use o botão YouTube ↗');
        return;
      }

      startTrackAudioSync(track);
    });
  }

  // ===== Sistema de Letras (com destaque sincronizado) =====
  function cleanTitleForLyrics(title) {
    return String(title || '')
      .replace(/\s*[\(\[](?:[^)\]]*(?:remaster|live|acoustic|explicit|version|edit|mix|feat|ft\.|bonus|deluxe|radio|mono|stereo)[^)\]]*)[\)\]]/gi, '')
      .replace(/\s*-\s*(?:remaster|live|single|radio edit|acoustic).*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function cleanArtistForLyrics(artist) {
    return String(artist || '')
      .replace(/\s*(?:feat\.?|ft\.?|&|,)\s+.*$/i, '')
      .trim();
  }

  function parseLrc(synced) {
    if (!synced) return [];
    const lines = [];
    const regex = /^\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]\s*(.*)$/;
    for (const raw of String(synced).split(/\r?\n/)) {
      const m = raw.trim().match(regex);
      if (!m) continue;
      const mins = Number(m[1]);
      const secs = Number(m[2]);
      const fracStr = m[3] || '0';
      const frac = Number(fracStr) / Math.pow(10, fracStr.length);
      const text = (m[4] || '').trim();
      if (!text) continue;
      lines.push({ time: mins * 60 + secs + frac, text });
    }
    return lines.sort((a, b) => a.time - b.time);
  }

  function stripLrcTimestamps(synced) {
    return String(synced || '')
      .replace(/^\[\d{1,2}:\d{2}(?:\.\d{1,3})?\]\s*/gm, '')
      .trim();
  }

  function setLyricsOpen(open) {
    state.lyricsOpen = Boolean(open);
    if (state.lyricsOpen && state.queueOpen) setQueueOpen(false);
    els.lyricsDrawer.classList.toggle('open', state.lyricsOpen);
    els.lyricsDrawer.setAttribute('aria-hidden', state.lyricsOpen ? 'false' : 'true');
    els.playerLyricsBtn.classList.toggle('active-pill', state.lyricsOpen);
    els.playerLyricsBtn.setAttribute('aria-expanded', state.lyricsOpen ? 'true' : 'false');
    if (state.lyricsOpen) {
      updateActiveLyricLine(true);
    }
  }

  function updateLyricsExternalLinks(track) {
    const q = encodeURIComponent(`${track.artist} ${track.title}`);
    els.lyricsLetrasLink.href = `https://www.letras.mus.br/?q=${q}`;
    els.lyricsGeniusLink.href = `https://genius.com/search?q=${q}`;
  }

  async function fetchJsonWithTimeout(url, ms = 6500) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  function buildLyricsResult(item, source) {
    const syncedLines = parseLrc(item.syncedLyrics);
    const plain = (item.plainLyrics || stripLrcTimestamps(item.syncedLyrics) || '').trim();
    if (!plain && !syncedLines.length) return null;
    return {
      text: plain || syncedLines.map((l) => l.text).join('\n'),
      syncedLines,
      source
    };
  }

  async function fetchLyricsFromApis(track) {
    const rawArtist = String(track.artist || '').trim();
    const rawTitle = String(track.title || '').trim();
    const cleanArtist = cleanArtistForLyrics(rawArtist) || rawArtist;
    const cleanTitle = cleanTitleForLyrics(rawTitle) || rawTitle;

    // 1. LRCLIB exact get (prioriza resultado com syncedLyrics)
    const getParams = new URLSearchParams({
      artist_name: cleanArtist,
      track_name: cleanTitle
    });
    const exact = await fetchJsonWithTimeout(`https://lrclib.net/api/get?${getParams.toString()}`);
    const exactResult = exact ? buildLyricsResult(exact, 'LRCLIB') : null;
    if (exactResult && exactResult.syncedLines.length) {
      return exactResult;
    }

    // 2. LRCLIB search (prioriza quem tem letra sincronizada)
    const searchParams = new URLSearchParams({ q: `${cleanArtist} ${cleanTitle}` });
    const list = await fetchJsonWithTimeout(`https://lrclib.net/api/search?${searchParams.toString()}`);
    if (Array.isArray(list) && list.length) {
      const artistNorm = normalizeText(cleanArtist);
      const titleNorm = normalizeText(cleanTitle);
      const best = list
        .filter((item) => item && (item.syncedLyrics || item.plainLyrics))
        .sort((a, b) => {
          const score = (it) => {
            let s = 0;
            const aN = normalizeText(it.artistName);
            const tN = normalizeText(it.trackName);
            if (aN === artistNorm) s += 60;
            else if (aN.includes(artistNorm) || artistNorm.includes(aN)) s += 30;
            if (tN === titleNorm) s += 60;
            else if (tN.includes(titleNorm) || titleNorm.includes(tN)) s += 30;
            if (it.syncedLyrics) s += 35;
            else if (it.plainLyrics) s += 10;
            return s;
          };
          return score(b) - score(a);
        })[0];

      if (best) {
        const res = buildLyricsResult(best, 'LRCLIB');
        if (res && (res.syncedLines.length || !exactResult)) return res;
      }
    }

    if (exactResult) return exactResult;

    // 3. Fallback: lyrics.ovh
    const ovhUrl = `https://api.lyrics.ovh/v1/${encodeURIComponent(cleanArtist)}/${encodeURIComponent(cleanTitle)}`;
    const ovh = await fetchJsonWithTimeout(ovhUrl, 6000);
    if (ovh && ovh.lyrics && String(ovh.lyrics).trim()) {
      return { text: String(ovh.lyrics).trim(), syncedLines: [], source: 'Lyrics.ovh' };
    }

    return null;
  }

  async function loadLyricsForTrack(track) {
    if (!track) return;
    const reqId = ++lyricsReqSeq;

    els.lyricsTitle.textContent = track.title;
    els.lyricsArtist.textContent = `${track.artist}${track.year ? ' • ' + track.year : ''}`;
    updateLyricsExternalLinks(track);
    els.playerLyricsBtn.disabled = false;

    const cacheKey = `${normalizeText(track.artist)}::${normalizeText(track.title)}`;
    if (lyricsCache.has(cacheKey)) {
      renderLyricsResult(lyricsCache.get(cacheKey), track);
      return;
    }

    state.currentLyricsText = '';
    state.syncedLines = [];
    state.activeLyricIndex = -1;
    els.lyricsCopyBtn.disabled = true;
    els.lyricsSyncControls.hidden = true;
    els.lyricsSyncHint.hidden = true;
    els.lyricsSource.textContent = 'Buscando letra...';
    els.lyricsContent.innerHTML = '<p class="lyrics-status">Buscando a letra de <strong>' + escapeHtml(track.title) + '</strong>...</p>';

    const result = await fetchLyricsFromApis(track);
    if (reqId !== lyricsReqSeq) return;

    lyricsCache.set(cacheKey, result);
    renderLyricsResult(result, track);
  }

  function renderLyricsResult(result, track) {
    state.activeLyricIndex = -1;

    if (result && result.text) {
      state.currentLyricsText = result.text;
      state.syncedLines = Array.isArray(result.syncedLines) ? result.syncedLines : [];
      els.lyricsCopyBtn.disabled = false;
      els.lyricsSource.textContent = `Fonte: ${result.source}`;

      if (state.syncedLines.length) {
        els.lyricsSyncControls.hidden = false;
        els.lyricsSyncHint.hidden = false;
        els.lyricsSyncHint.textContent = state.playbackEngine === 'youtube'
          ? 'Sincronizada com a música inteira — clique em qualquer verso para pular direto para ele.'
          : 'Dica: se a prévia de 30s começar no meio da música, clique no verso que está tocando para alinhar.';
        const genreClass = track && track.genre === 'rap' ? 'rap' : 'rock';
        els.lyricsContent.innerHTML =
          '<div class="lyrics-lines">' +
          state.syncedLines
            .map(
              (line, idx) =>
                `<button type="button" class="lyric-line ${genreClass}" data-lyric-idx="${idx}">${escapeHtml(line.text)}</button>`
            )
            .join('') +
          '</div>';
        updateActiveLyricLine(true);
      } else {
        els.lyricsSyncControls.hidden = true;
        els.lyricsSyncHint.hidden = true;
        els.lyricsContent.innerHTML = `<div class="lyric-line-plain">${escapeHtml(result.text)}</div>`;
        els.lyricsContent.scrollTop = 0;
      }
    } else {
      state.currentLyricsText = '';
      state.syncedLines = [];
      els.lyricsCopyBtn.disabled = true;
      els.lyricsSyncControls.hidden = true;
      els.lyricsSyncHint.hidden = true;
      els.lyricsSource.textContent = 'Não encontrada';
      els.lyricsContent.innerHTML =
        '<p class="lyrics-status">Não encontramos a letra automaticamente para <strong>' +
        escapeHtml(track.title) +
        '</strong>.<br/><br/>Use os botões <strong>Letras.mus.br ↗</strong> ou <strong>Genius ↗</strong> abaixo para abrir direto.</p>';
    }
  }

  function updateActiveLyricLine(forceScroll = false) {
    if (!state.syncedLines.length) return;
    const effectiveTime = getCurrentPlaybackTime() + state.lyricsSyncOffset;

    let activeIdx = 0;
    for (let i = 0; i < state.syncedLines.length; i++) {
      if (state.syncedLines[i].time <= effectiveTime + 0.15) {
        activeIdx = i;
      } else {
        break;
      }
    }

    if (activeIdx === state.activeLyricIndex && !forceScroll) return;
    state.activeLyricIndex = activeIdx;

    const nodes = els.lyricsContent.querySelectorAll('.lyric-line');
    nodes.forEach((node, idx) => {
      node.classList.toggle('active', idx === activeIdx);
      node.classList.toggle('past', idx < activeIdx);
    });

    if (state.lyricsOpen && nodes[activeIdx]) {
      nodes[activeIdx].scrollIntoView({ behavior: forceScroll ? 'auto' : 'smooth', block: 'center' });
    }
  }

  audio.addEventListener('play', () => {
    if (isSilentUnlockSrc() || state.playbackEngine !== 'audio') return;
    audioUnlocked = true;
    state.isPlaying = true;
    updatePlayerUI();
    syncPlayingIndicators();
  });

  audio.addEventListener('pause', () => {
    if (isSilentUnlockSrc() || state.playbackEngine !== 'audio') return;
    state.isPlaying = false;
    updatePlayerUI();
    syncPlayingIndicators();
  });

  audio.addEventListener('ended', () => {
    if (isSilentUnlockSrc() || state.playbackEngine !== 'audio') return;
    playAdjacentTrack(1, true);
  });

  audio.addEventListener('error', () => {
    if (isSilentUnlockSrc() || state.playbackEngine !== 'audio') return;
    state.isPlaying = false;
    updatePlayerUI();
    renderAll();
    showToast('Não foi possível carregar o áudio agora — tente outra faixa ou abra no YouTube.');
  });

  audio.addEventListener('timeupdate', () => {
    if (isSilentUnlockSrc() || state.playbackEngine !== 'audio') return;
    const dur = audio.duration || 30;
    const pct = Math.min(100, (audio.currentTime / dur) * 100);
    els.progressFill.style.width = `${pct}%`;
    els.timeCurrent.textContent = formatTime(audio.currentTime);
    els.timeDuration.textContent = formatTime(dur);
    updateActiveLyricLine(false);
  });

  function updatePlayerUI() {
    const t = state.currentTrack;
    if (!t) return;

    els.playerTitle.textContent = t.title;
    els.playerArtist.textContent = `${t.artist}${t.subgenre ? ' • ' + t.subgenre : ''}`;
    els.playerPlayBtn.disabled = false;
    if (els.playerPrevBtn) els.playerPrevBtn.disabled = false;
    if (els.playerNextBtn) els.playerNextBtn.disabled = false;

    if (els.playerModeBadge) {
      els.playerModeBadge.hidden = false;
      const isFull = state.playbackEngine === 'youtube';
      els.playerModeBadge.textContent = isFull ? 'Completa' : 'Prévia 30s';
      els.playerModeBadge.classList.toggle('preview', !isFull);
    }

    const safeArt = safeHttpUrl(t.artwork);
    if (safeArt) {
      els.playerThumb.innerHTML = `<img src="${escapeHtml(safeArt)}" alt="${escapeHtml(t.title)}" decoding="async" />`;
    } else {
      const [c1, c2] = safePalette(t.palette);
      els.playerThumb.innerHTML = `<div style="width:100%;height:100%;background:linear-gradient(135deg,${c1},${c2});display:grid;place-items:center;font-weight:800;font-size:0.85rem;">${escapeHtml(initialsOf(t.artist))}</div>`;
    }

    els.playerPlayBtn.innerHTML = state.isPlaying
      ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>'
      : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>';

    els.eqBars.style.visibility = state.isPlaying ? 'visible' : 'hidden';
    els.playerLyricsBtn.disabled = false;
    if (els.playerShareBtn) els.playerShareBtn.disabled = false;
    if (els.queueRadioBtn) els.queueRadioBtn.disabled = false;
    els.playerYtLink.href = ytSearchUrl(t);
    els.playerYtLink.style.pointerEvents = 'auto';
    els.playerYtLink.style.opacity = '1';
  }

  // Salvar / Favoritar
  function toggleSave(trackId) {
    const track = findTrackById(trackId);
    if (!track) return;

    if (state.savedMap[trackId]) {
      delete state.savedMap[trackId];
      showToast(`"${track.title}" removida das salvas.`);
    } else {
      if (Object.keys(state.savedMap).length >= MAX_SAVED_ITEMS) {
        showToast(`Limite de ${MAX_SAVED_ITEMS} faixas salvas atingido.`);
        return;
      }
      state.savedMap[trackId] = sanitizeSavedTrack(track) || { ...track };
      showToast(`"${track.title}" salva na sua lista de descobertas!`);
    }
    persistSaved();
    renderAll();
  }

  // Spotlight / Roleta — sorteia entre todos os 108 subgêneros (respeitando Rock, Rap, Fusões ou subgênero fixado)
  function pickSpotlight(autoPlay = false) {
    let pool = state.surprisePool.filter((t) => trackMatchesGenre(t, state.genre));
    if (state.subgenre) {
      const subPool = state.surprisePool.filter((t) => t.subgenre === state.subgenre);
      if (subPool.length) pool = subPool;
    }
    if (!pool.length) pool = state.surprisePool;

    const currentId = state.currentTrack ? state.currentTrack.id : null;

    // Se o usuario fixou um subgenero com 1 faixa e ela ja esta tocando, dispara busca ao vivo por aquele subgenero
    if (autoPlay && state.subgenre && pool.length === 1 && pool[0].id === currentId) {
      runLiveSearch(state.subgenre);
      showToast(`Buscando mais faixas de ${state.subgenre}...`);
      return;
    }

    let candidates = pool.filter((t) => t.id !== state.spotlightId && t.id !== currentId);
    if (!candidates.length) candidates = pool.filter((t) => t.id !== currentId);
    if (!candidates.length) candidates = pool;

    // Ao clicar em "Me Surpreenda", prioriza faixas prontas para tocar instantaneamente
    if (autoPlay) {
      const readyCandidates = candidates.filter((t) => Boolean(t.youtubeId || t.previewUrl));
      if (readyCandidates.length) candidates = readyCandidates;
    }

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    state.spotlightId = chosen.id;
    renderSpotlight();

    if (autoPlay) {
      showToast(`Me Surpreenda (${chosen.subgenre}): ${chosen.artist} — ${chosen.title}`);
      playOrToggleTrack(chosen.id);
    } else if (!chosen.previewUrl || !chosen.artwork) {
      hydrateTrack(chosen).then(() => {
        if (state.spotlightId === chosen.id) renderSpotlight();
      });
    }
  }

  function renderSpotlight() {
    const track = state.currentTrack || state.surprisePool.find((t) => t.id === state.spotlightId) || state.tracks[0];
    if (!track) return;

    const isSaved = Boolean(state.savedMap[track.id]);
    const isYoutubeLive = state.playbackEngine === 'youtube' && state.currentTrack && state.currentTrack.id === track.id;
    const isAudioLive = state.playbackEngine === 'audio' && state.currentTrack && state.currentTrack.id === track.id;
    const genreLabel = track.genre === 'rock'
      ? 'Rock'
      : track.genre === 'rap'
        ? 'Rap'
        : track.genre === 'fusion'
          ? 'Fusão Rock + Rap'
          : (track.subgenre || 'Ao vivo');

    // Atualiza o poster sem destruir #ytPlayerMount (preserva o iframe do YouTube)
    if (els.videoStageViewport) {
      els.videoStageViewport.classList.toggle('is-youtube-live', Boolean(isYoutubeLive));
    }
    if (els.stagePoster) {
      els.stagePoster.dataset.play = track.id;
    }
    if (els.stagePosterImg) {
      const posterSrc = track.youtubeId
        ? `https://i.ytimg.com/vi/${encodeURIComponent(track.youtubeId)}/hqdefault.jpg`
        : (track.artwork || '');
      if (posterSrc) {
        els.stagePosterImg.src = posterSrc;
        els.stagePosterImg.alt = `${track.artist} - ${track.title}`;
        els.stagePosterImg.style.display = 'block';
      } else {
        els.stagePosterImg.style.display = 'none';
      }
    }
    if (els.stagePosterLabel) {
      els.stagePosterLabel.textContent = isAudioLive
        ? (state.isPlaying ? 'Tocando prévia de 30s • Pause ou abra no YouTube' : 'Continuar prévia de 30s')
        : (track.youtubeId ? 'Assistir videoclipe completo' : 'Ouvir prévia (30s)');
    }

    if (els.stageHeader) {
      els.stageHeader.innerHTML = `
        <span class="spotlight-tag">${isYoutubeLive ? '● Videoclipe no Ar' : isAudioLive ? '● Tocando Prévia' : '★ Palco de Clipes'} • ${escapeHtml(genreLabel)}${track.subgenre ? ' — ' + escapeHtml(track.subgenre) : ''}</span>
        <button type="button" class="icon-btn" id="rerollSpotlightBtn">↻ Outro clipe</button>
      `;
    }

    if (els.stageFooter) {
      els.stageFooter.innerHTML = `
        <div class="stage-meta-row">
          <div class="stage-meta-text">
            <h2>${escapeHtml(track.title)}</h2>
            <div class="spotlight-artist">${escapeHtml(track.artist)}${track.year ? ' • ' + escapeHtml(track.year) : ''}</div>
            <div class="card-tags" style="margin-top: 8px;">
              <span class="meta-tag">${escapeHtml(track.subgenre)}</span>
              ${track.vibe ? `<span class="meta-tag">${escapeHtml(track.vibe)}</span>` : ''}
            </div>
          </div>
          <div class="stage-footer-actions">
            <button type="button" class="icon-btn" data-radio="${escapeHtml(track.id)}" title="Montar fila com faixas parecidas">
              ◉ Rádio
            </button>
            <button type="button" class="icon-btn" data-share="${escapeHtml(track.id)}" title="Compartilhar link direto">
              Compartilhar
            </button>
            <button type="button" class="icon-btn ${isSaved ? 'saved' : ''}" data-save="${escapeHtml(track.id)}">
              ${isSaved ? '★ Salva' : '☆ Salvar'}
            </button>
            <a href="${ytSearchUrl(track)}" target="_blank" rel="noopener noreferrer" class="icon-btn">
              YouTube ↗
            </a>
          </div>
        </div>
        ${track.whyListen ? `<p class="spotlight-why ${track.genre}">${escapeHtml(track.whyListen)}</p>` : ''}
      `;
    }

    const rerollBtn = document.getElementById('rerollSpotlightBtn');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', () => {
        pickSpotlight(Boolean(state.currentTrack));
      });
    }
  }

  // Filtragem
  function getFilteredTracks() {
    if (state.view === 'saved') {
      return Object.values(state.savedMap);
    }
    if (state.subgenre) {
      return state.surprisePool.filter((t) => t.subgenre === state.subgenre);
    }
    const source = state.genre === 'fusion' ? state.surprisePool : state.tracks;
    return source.filter((t) => {
      const okGenre = trackMatchesGenre(t, state.genre);
      const okVibe = state.vibe === 'Todas' || t.vibe === state.vibe;
      return okGenre && okVibe;
    });
  }

  function trackCardHTML(track) {
    const isSaved = Boolean(state.savedMap[track.id]);
    const isCurrent = state.currentTrack && state.currentTrack.id === track.id;
    const isPlayingThis = isCurrent && state.isPlaying;
    const isLoading = state.loadingId === track.id;
    const [c1, c2] = safePalette(track.palette);
    const safeArt = safeHttpUrl(track.artwork);

    const artHTML = safeArt
      ? `<img src="${escapeHtml(safeArt)}" alt="${escapeHtml(track.title)}" loading="lazy" decoding="async" />`
      : `<div class="art-fallback" style="background: linear-gradient(135deg, ${c1}, ${c2});"><span class="art-initials">${escapeHtml(initialsOf(track.artist))}</span></div>`;

    const pillLabel = track.genre === 'rock'
      ? 'Rock'
      : track.genre === 'rap'
        ? 'Rap'
        : track.genre === 'fusion'
          ? 'Fusão'
          : track.subgenre;
    const playIcon = isLoading
      ? '<span style="font-size:0.78rem;font-weight:700;">...</span>'
      : isPlayingThis
        ? '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"></rect><rect x="14" y="4" width="4" height="16" rx="1"></rect></svg>'
        : '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><polygon points="7 4 20 12 7 20 7 4"></polygon></svg>';

    return `
      <article class="track-card ${track.genre} ${isPlayingThis ? 'is-playing' : ''}" data-card-id="${escapeHtml(track.id)}">
        <div class="card-art-wrap">
          ${artHTML}
          <span class="genre-pill ${track.genre}">${escapeHtml(pillLabel)}</span>
          <button type="button" class="play-overlay" data-play="${escapeHtml(track.id)}" aria-label="Tocar prévia de ${escapeHtml(track.title)}">
            ${playIcon}
          </button>
        </div>
        <div class="card-body">
          <div>
            <div class="card-title">${escapeHtml(track.title)}</div>
            <div class="card-artist">${escapeHtml(track.artist)}${track.year ? ' • ' + escapeHtml(track.year) : ''}</div>
          </div>
          <div class="card-tags">
            <span class="meta-tag">${escapeHtml(track.subgenre)}</span>
            ${track.vibe ? `<span class="meta-tag">${escapeHtml(track.vibe)}</span>` : ''}
          </div>
          <p class="card-why">${escapeHtml(track.whyListen)}</p>
          <div class="card-footer">
            <div class="card-footer-left">
              <button type="button" class="icon-btn ${isSaved ? 'saved' : ''}" data-save="${escapeHtml(track.id)}">
                ${isSaved ? '★ Salva' : '☆ Salvar'}
              </button>
              <button type="button" class="icon-btn" data-enqueue="${escapeHtml(track.id)}" title="Tocar a seguir na fila">
                + Fila
              </button>
            </div>
            <div class="card-footer-right">
              <button type="button" class="icon-btn" data-share="${escapeHtml(track.id)}" title="Compartilhar link desta faixa" aria-label="Compartilhar ${escapeHtml(track.title)}">
                ↗
              </button>
              <a href="${ytSearchUrl(track)}" target="_blank" rel="noopener noreferrer" class="icon-btn">
                YT ↗
              </a>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const list = getFilteredTracks();

    if (state.view === 'saved') {
      els.heroSection.style.display = state.playbackEngine === 'youtube' ? '' : 'none';
      els.controlsBar.style.display = 'none';
      els.catalogTitle.textContent = 'Minhas Descobertas Salvas';
      els.catalogSubtitle.textContent = list.length
        ? `${list.length} ${list.length === 1 ? 'faixa salva' : 'faixas salvas'} no navegador`
        : 'Nenhuma faixa salva ainda';
    } else {
      els.heroSection.style.display = '';
      els.controlsBar.style.display = '';
      const genreName = state.subgenre
        ? state.subgenre
        : state.genre === 'rock'
          ? 'Rock'
          : state.genre === 'rap'
            ? 'Rap'
            : state.genre === 'fusion'
              ? 'Fusões Rock + Rap'
              : 'Rock & Rap';
      els.catalogTitle.textContent = `Radar de ${genreName}`;
      els.catalogSubtitle.textContent = `${list.length} ${list.length === 1 ? 'faixa encontrada' : 'faixas selecionadas'}${!state.subgenre && state.vibe !== 'Todas' ? ' • Vibe: ' + state.vibe : ''} • ${totalSubgenres} subgêneros no Me Surpreenda`;
    }

    if (!list.length) {
      els.trackGrid.innerHTML = `
        <div class="empty-state">
          <p style="font-size: 1rem; color: var(--text); font-weight: 600; margin-bottom: 8px;">
            ${state.view === 'saved' ? 'Sua lista de descobertas está vazia.' : 'Nenhuma faixa combinou com esse filtro.'}
          </p>
          <p>${state.view === 'saved' ? 'Clique em "☆ Salvar" em qualquer música para montar sua playlist.' : 'Tente trocar a vibe ou buscar um artista na barra superior.'}</p>
        </div>
      `;
      return;
    }

    els.trackGrid.innerHTML = list.map(trackCardHTML).join('');
  }

  function renderLiveResults() {
    if (!state.liveQuery) {
      els.liveSection.hidden = true;
      return;
    }

    els.liveSection.hidden = false;
    els.liveHeading.textContent = `Resultados ao vivo para "${state.liveQuery}"`;

    if (!state.liveResults.length) {
      els.liveSubtitle.textContent = 'Nenhuma faixa encontrada na busca ao vivo.';
      els.liveGrid.innerHTML = '<div class="empty-state">Tente outro nome de banda, rapper ou música.</div>';
      return;
    }

    els.liveSubtitle.textContent = `${state.liveResults.length} faixas encontradas — clique no play para ouvir a prévia de 30s`;
    els.liveGrid.innerHTML = state.liveResults.map(trackCardHTML).join('');
  }

  function renderVibeFilters() {
    els.vibeFilters.innerHTML = window.DISCOVERY_VIBES.map((vibe) => `
      <button type="button" class="vibe-chip ${state.vibe === vibe ? 'active' : ''}" data-vibe="${escapeHtml(vibe)}">
        ${escapeHtml(vibe)}
      </button>
    `).join('');
  }

  function renderQuickChips() {
    const html = '<span class="quick-label">Busca rápida:</span>' +
      window.QUICK_SEARCHES.map((q) => `
        <button type="button" class="chip-quick" data-quick="${escapeHtml(q.query)}">${escapeHtml(q.label)}</button>
      `).join('');
    els.quickChips.innerHTML = html;
  }

  function renderSubgenrePanel() {
    if (!els.subgenreGroups) return;
    const q = normalizeText(state.subgenreSearch);
    const filteredGroups = subgenreGroups
      .filter((g) => state.genre === 'all' || g.genre === state.genre || q.length > 0)
      .map((g) => ({
        ...g,
        items: q
          ? g.items.filter((name) => normalizeText(name).includes(q) || normalizeText(g.title).includes(q))
          : g.items
      }))
      .filter((g) => g.items.length > 0);

    if (!filteredGroups.length) {
      els.subgenreGroups.innerHTML = '<div class="empty-state">Nenhum subgênero encontrado para esse termo.</div>';
      return;
    }

    els.subgenreGroups.innerHTML = filteredGroups.map((g) => `
      <div class="subgenre-group">
        <div class="subgenre-group-title ${g.genre}">
          <span>${escapeHtml(g.title)}</span>
          <span class="badge-count">${g.items.length}</span>
        </div>
        <div class="subgenre-chip-list">
          ${g.items.map((name) => `
            <button
              type="button"
              class="subgenre-chip ${g.genre} ${state.subgenre === name ? 'active' : ''}"
              data-subgenre="${escapeHtml(name)}"
              data-subgenre-macro="${escapeHtml(g.genre)}"
            >${escapeHtml(name)}</button>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function syncGenreTabs() {
    document.querySelectorAll('.genre-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.genre === state.genre);
    });
    if (els.heroOnlyRock) {
      const isRock = state.genre === 'rock';
      els.heroOnlyRock.classList.toggle('active-rock', isRock);
      els.heroOnlyRock.setAttribute('aria-pressed', isRock ? 'true' : 'false');
    }
    if (els.heroOnlyRap) {
      const isRap = state.genre === 'rap';
      els.heroOnlyRap.classList.toggle('active-rap', isRap);
      els.heroOnlyRap.setAttribute('aria-pressed', isRap ? 'true' : 'false');
    }
    if (els.heroOnlyFusion) {
      const isFusion = state.genre === 'fusion';
      els.heroOnlyFusion.classList.toggle('active-fusion', isFusion);
      els.heroOnlyFusion.setAttribute('aria-pressed', isFusion ? 'true' : 'false');
    }
    if (els.activeSubgenreBar && els.activeSubgenreName) {
      els.activeSubgenreBar.hidden = !state.subgenre;
      els.activeSubgenreName.textContent = state.subgenre;
    }
    if (els.heroSurpriseLabel) {
      if (state.subgenre) {
        const shortSub = state.subgenre.length > 22 ? state.subgenre.slice(0, 21) + '…' : state.subgenre;
        els.heroSurpriseLabel.textContent = `Me Surpreenda • ${shortSub}`;
      } else {
        els.heroSurpriseLabel.textContent = state.genre === 'rock'
          ? 'Me Surpreenda • Rock'
          : state.genre === 'rap'
            ? 'Me Surpreenda • Rap'
            : state.genre === 'fusion'
              ? 'Me Surpreenda • Fusões'
              : 'Me Surpreenda';
      }
    }
    renderSubgenrePanel();
  }

  function renderAll() {
    renderSpotlight();
    renderLiveResults();
    renderCatalog();
  }

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function rankAndFilterLiveResults(rawItems, query) {
    const qNorm = normalizeText(query);
    const qTokens = qNorm.split(' ').filter(Boolean);
    const seen = new Set();

    const scored = [];
    for (const item of rawItems) {
      const mapped = mapItunesItem(item);
      const artistNorm = normalizeText(mapped.artist);
      const titleNorm = normalizeText(mapped.title);
      const dedupeKey = `${artistNorm}::${titleNorm}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      let score = 0;
      const exactArtist = artistNorm === qNorm;
      const artistHasQuery = qNorm.length > 0 && (
        artistNorm.startsWith(qNorm + ' ') ||
        artistNorm.includes(' ' + qNorm) ||
        artistNorm.includes(qNorm)
      );
      const titleHasQuery = qNorm.length > 0 && titleNorm.includes(qNorm);

      if (exactArtist) score += 120;
      else if (artistHasQuery) score += 75;
      else if (qTokens.length > 1 && qTokens.every((tok) => artistNorm.includes(tok))) score += 65;

      if (titleHasQuery) score += 25;
      if (mapped.genre === 'rock' || mapped.genre === 'rap') score += 35;
      else if (!exactArtist && !artistHasQuery) score -= 25;

      if (mapped.previewUrl) score += 15;

      scored.push({ track: mapped, score, exactArtist, artistHasQuery });
    }

    scored.sort((a, b) => b.score - a.score);

    // Se existem varios resultados fortes do artista exato, prioriza eles
    const strongArtistMatches = scored.filter((s) => s.exactArtist || s.artistHasQuery);
    const preferred = strongArtistMatches.length >= 4
      ? [
          ...strongArtistMatches,
          ...scored.filter((s) => !s.exactArtist && !s.artistHasQuery && (s.track.genre === 'rock' || s.track.genre === 'rap'))
        ]
      : scored;

    return preferred.slice(0, 12).map((s) => s.track);
  }

  // Busca ao vivo
  async function runLiveSearch(query) {
    const clean = query.trim();
    if (!clean) return;

    state.view = 'explore';
    els.navExplore.classList.add('active');
    els.navSaved.classList.remove('active');

    state.liveQuery = clean;
    els.liveSection.hidden = false;
    els.liveHeading.textContent = `Buscando "${clean}"...`;
    els.liveSubtitle.textContent = 'Consultando catálogo musical ao vivo...';
    els.liveGrid.innerHTML = '<div class="empty-state">Carregando faixas e prévias de áudio...</div>';
    els.liveSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    try {
      const raw = await itunesSearch(clean, 25);
      state.liveResults = rankAndFilterLiveResults(raw, clean);
      renderLiveResults();
    } catch (err) {
      state.liveResults = [];
      els.liveSubtitle.textContent = 'Não foi possível conectar à busca ao vivo agora.';
      els.liveGrid.innerHTML = '<div class="empty-state">Verifique sua internet ou continue explorando a curadoria abaixo.</div>';
      showToast(err.message || 'Erro na busca ao vivo');
    }
  }

  // Event listeners
  els.searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runLiveSearch(els.searchInput.value);
  });

  els.clearLiveBtn.addEventListener('click', () => {
    state.liveQuery = '';
    state.liveResults = [];
    els.searchInput.value = '';
    renderLiveResults();
  });

  els.brandHome.addEventListener('click', () => {
    state.view = 'explore';
    els.navExplore.classList.add('active');
    els.navSaved.classList.remove('active');
    renderAll();
  });

  els.navExplore.addEventListener('click', () => {
    state.view = 'explore';
    els.navExplore.classList.add('active');
    els.navSaved.classList.remove('active');
    renderAll();
  });

  els.navSaved.addEventListener('click', () => {
    state.view = 'saved';
    els.navSaved.classList.add('active');
    els.navExplore.classList.remove('active');
    renderAll();
  });

  els.heroSurpriseBtn.addEventListener('click', () => pickSpotlight(true));

  els.heroOnlyRock.addEventListener('click', () => {
    state.subgenre = '';
    state.genre = state.genre === 'rock' ? 'all' : 'rock';
    syncGenreTabs();
    if (!state.currentTrack) pickSpotlight(false);
    renderCatalog();
    showToast(state.genre === 'rock' ? 'Modo Só Rock ativado — 57 subgêneros no Me Surpreenda.' : `Modo Completo ativado (${totalSubgenres} subgêneros).`);
  });

  els.heroOnlyRap.addEventListener('click', () => {
    state.subgenre = '';
    state.genre = state.genre === 'rap' ? 'all' : 'rap';
    syncGenreTabs();
    if (!state.currentTrack) pickSpotlight(false);
    renderCatalog();
    showToast(state.genre === 'rap' ? 'Modo Só Rap ativado — 42 subgêneros no Me Surpreenda.' : `Modo Completo ativado (${totalSubgenres} subgêneros).`);
  });

  if (els.heroOnlyFusion) {
    els.heroOnlyFusion.addEventListener('click', () => {
      state.subgenre = '';
      state.genre = state.genre === 'fusion' ? 'all' : 'fusion';
      syncGenreTabs();
      if (!state.currentTrack) pickSpotlight(false);
      renderCatalog();
      showToast(state.genre === 'fusion' ? 'Modo Fusões ativado — 9 subgêneros Rock + Rap no Me Surpreenda.' : `Modo Completo ativado (${totalSubgenres} subgêneros).`);
    });
  }

  function setSubgenrePanelOpen(open) {
    if (!els.subgenrePanel || !els.toggleSubgenresBtn) return;
    els.subgenrePanel.hidden = !open;
    els.toggleSubgenresBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      renderSubgenrePanel();
    }
  }

  if (els.toggleSubgenresBtn) {
    els.toggleSubgenresBtn.addEventListener('click', () => {
      setSubgenrePanelOpen(els.subgenrePanel.hidden);
    });
  }

  if (els.closeSubgenresBtn) {
    els.closeSubgenresBtn.addEventListener('click', () => setSubgenrePanelOpen(false));
  }

  if (els.clearSubgenreBtn) {
    els.clearSubgenreBtn.addEventListener('click', () => {
      state.subgenre = '';
      syncGenreTabs();
      renderCatalog();
      showToast('Subgênero limpo — Me Surpreenda sorteando todos novamente.');
    });
  }

  if (els.subgenreSearchInput) {
    els.subgenreSearchInput.addEventListener('input', (e) => {
      state.subgenreSearch = e.target.value;
      renderSubgenrePanel();
    });
  }

  if (els.subgenreGroups) {
    els.subgenreGroups.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-subgenre]');
      if (!chip) return;
      const chosenSub = chip.dataset.subgenre;
      const macro = chip.dataset.subgenreMacro || 'all';
      if (state.subgenre === chosenSub) {
        state.subgenre = '';
        syncGenreTabs();
        renderCatalog();
        showToast('Subgênero desmarcado.');
        return;
      }
      state.subgenre = chosenSub;
      state.genre = macro;
      syncGenreTabs();
      renderCatalog();
      pickSpotlight(true);
    });
  }

  document.querySelectorAll('.genre-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.subgenre = '';
      state.genre = btn.dataset.genre;
      syncGenreTabs();
      renderCatalog();
      hydrateVisibleCovers();
    });
  });

  els.vibeFilters.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-vibe]');
    if (!btn) return;
    state.vibe = btn.dataset.vibe;
    renderVibeFilters();
    renderCatalog();
  });

  els.quickChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-quick]');
    if (!btn) return;
    els.searchInput.value = btn.dataset.quick;
    runLiveSearch(btn.dataset.quick);
  });

  // ===== 1. Compartilhar Link Direto (?track= / ?q=) =====
  function buildShareUrl(track) {
    const base = (location.protocol === 'http:' || location.protocol === 'https:')
      ? `${location.origin}${location.pathname}`
      : 'https://riff-e-flow.vercel.app/';
    const u = new URL(base);
    if (state.surprisePool.some((t) => t.id === track.id)) {
      u.searchParams.set('track', track.id);
    } else {
      u.searchParams.set('q', `${track.artist} ${track.title}`.slice(0, 100));
    }
    return u.toString();
  }

  async function shareTrack(trackId) {
    const track = findTrackById(trackId) || state.currentTrack;
    if (!track) return;
    const url = buildShareUrl(track);
    const shareText = `Ouve essa no RIFF & FLOW: ${track.artist} — ${track.title}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${track.artist} — ${track.title} | RIFF & FLOW`,
          text: shareText,
          url
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      showToast('Link da música copiado! Cole no WhatsApp ou Instagram.');
    } catch {
      showToast(url);
    }
  }

  function handleInitialUrlParams() {
    if (!location.search) return;
    const params = new URLSearchParams(location.search);
    const trackParam = String(params.get('track') || '').trim().slice(0, 80);
    const queryParam = String(params.get('q') || '').replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, 100);

    if (trackParam) {
      const found = state.surprisePool.find((t) => t.id === trackParam);
      if (found) {
        state.spotlightId = found.id;
        renderSpotlight();
        showToast(`Música compartilhada: ${found.artist} — ${found.title}. Clique no ▶ para ouvir!`);
        return true;
      }
    }

    if (queryParam) {
      els.searchInput.value = queryParam;
      runLiveSearch(queryParam);
      return true;
    }
    return false;
  }

  // ===== 2. Painel de Fila & Historico + Shuffle / Repeat =====
  function setQueueOpen(open) {
    state.queueOpen = Boolean(open);
    if (state.queueOpen && state.lyricsOpen) setLyricsOpen(false);
    if (els.queueDrawer) {
      els.queueDrawer.classList.toggle('open', state.queueOpen);
      els.queueDrawer.setAttribute('aria-hidden', state.queueOpen ? 'false' : 'true');
    }
    if (els.playerQueueBtn) {
      els.playerQueueBtn.classList.toggle('active-pill', state.queueOpen);
      els.playerQueueBtn.setAttribute('aria-expanded', state.queueOpen ? 'true' : 'false');
    }
    if (state.queueOpen) renderQueueDrawer();
  }

  function queueRowHTML(track, options = {}) {
    const safeArt = safeHttpUrl(track.artwork);
    const [c1, c2] = safePalette(track.palette);
    const thumb = safeArt
      ? `<img src="${escapeHtml(safeArt)}" alt="${escapeHtml(track.title)}" loading="lazy" decoding="async" />`
      : `<div style="width:100%;height:100%;background:linear-gradient(135deg,${c1},${c2});display:grid;place-items:center;font-weight:800;font-size:0.72rem;">${escapeHtml(initialsOf(track.artist))}</div>`;
    return `
      <div class="queue-item ${options.isNow ? 'now' : ''}">
        <button type="button" class="queue-item-play" data-queue-play="${escapeHtml(track.id)}">
          <div class="queue-item-thumb">${thumb}</div>
          <div class="queue-item-text">
            <div class="queue-item-title">${options.isNow ? '▶ ' : ''}${escapeHtml(track.title)}</div>
            <div class="queue-item-meta">${escapeHtml(track.artist)}${track.subgenre ? ' • ' + escapeHtml(track.subgenre) : ''}</div>
          </div>
        </button>
        ${options.customIndex != null ? `<button type="button" class="icon-btn" data-queue-remove="${options.customIndex}" title="Remover da fila" aria-label="Remover da fila">✕</button>` : ''}
      </div>
    `;
  }

  function renderQueueDrawer() {
    if (!els.queueContent) return;
    const upcoming = getUpcomingTracks();
    if (els.queueUpNextCount) els.queueUpNextCount.textContent = String(state.customQueue.length || upcoming.length);
    if (els.queueHistoryCount) els.queueHistoryCount.textContent = String(state.history.length);
    if (els.queueClearBtn) els.queueClearBtn.hidden = state.customQueue.length === 0;
    if (els.queueDrawerSubtitle) {
      els.queueDrawerSubtitle.textContent = state.customQueueLabel && state.customQueue.length
        ? `${state.customQueueLabel} (${state.customQueue.length} na fila)`
        : 'Veja o que toca a seguir ou o que você já ouviu';
    }
    if (els.queueModeLabel) {
      const repLabel = state.repeatMode === 'one' ? 'Repetir faixa' : state.repeatMode === 'all' ? 'Repetir fila' : 'Contínuo';
      els.queueModeLabel.textContent = `${state.shuffle ? 'Aleatório • ' : ''}${repLabel}`;
    }

    if (els.queueTabUpNext) els.queueTabUpNext.classList.toggle('active', state.queueTab === 'upnext');
    if (els.queueTabHistory) els.queueTabHistory.classList.toggle('active', state.queueTab === 'history');

    if (state.queueTab === 'history') {
      if (!state.history.length) {
        els.queueContent.innerHTML = '<p class="lyrics-status">Você ainda não ouviu nenhuma faixa nesta sessão.</p>';
        return;
      }
      els.queueContent.innerHTML = state.history.map((t) => queueRowHTML(t, { isNow: state.currentTrack && state.currentTrack.id === t.id })).join('');
      return;
    }

    const parts = [];
    if (state.currentTrack) {
      parts.push(queueRowHTML(state.currentTrack, { isNow: true }));
    }
    if (state.customQueue.length) {
      state.customQueue.forEach((t, idx) => {
        parts.push(queueRowHTML(t, { customIndex: idx }));
      });
    } else {
      upcoming.slice(0, 14).forEach((entry) => {
        parts.push(queueRowHTML(entry.track));
      });
    }

    els.queueContent.innerHTML = parts.length
      ? parts.join('')
      : '<p class="lyrics-status">Dê play ou use "+ Fila" em qualquer card para montar sua sequência.</p>';
  }

  function syncPlayerModeButtons() {
    if (els.playerShuffleBtn) {
      els.playerShuffleBtn.classList.toggle('is-on', state.shuffle);
      els.playerShuffleBtn.setAttribute('aria-pressed', state.shuffle ? 'true' : 'false');
    }
    if (els.playerRepeatBtn) {
      els.playerRepeatBtn.dataset.repeat = state.repeatMode;
      els.playerRepeatBtn.classList.toggle('is-on', state.repeatMode !== 'off');
      const label = state.repeatMode === 'one'
        ? 'Repetir esta música'
        : state.repeatMode === 'all'
          ? 'Repetir fila'
          : 'Repetir (desligado)';
      els.playerRepeatBtn.title = label;
      els.playerRepeatBtn.setAttribute('aria-label', label);
    }
    renderQueueDrawer();
  }

  // ===== 3. Modo "Radio Parecida" =====
  function findGroupIdForSubgenre(subgenre) {
    const g = subgenreGroups.find((grp) => grp.items.includes(subgenre));
    return g ? g.id : '';
  }

  async function startSimilarRadio(trackId) {
    const seed = findTrackById(trackId) || state.currentTrack;
    if (!seed) {
      showToast('Dê play em uma música primeiro para criar uma rádio parecida.');
      return;
    }

    showToast(`Montando rádio parecida com ${seed.artist}...`);
    const seedGroup = findGroupIdForSubgenre(seed.subgenre);
    const seedNormArtist = normalizeText(seed.artist);

    const localCandidates = state.surprisePool
      .filter((t) => t.id !== seed.id)
      .map((t) => {
        let score = Math.random() * 8;
        if (t.subgenre && t.subgenre === seed.subgenre) score += 85;
        if (seedGroup && findGroupIdForSubgenre(t.subgenre) === seedGroup) score += 55;
        if (t.genre === seed.genre) score += 25;
        if (t.vibe && t.vibe === seed.vibe) score += 20;
        return { track: t, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 7)
      .map((x) => x.track);

    let liveExtras = [];
    try {
      const raw = await itunesSearch(seed.artist, 10);
      const seenTitles = new Set([normalizeText(seed.title), ...localCandidates.map((t) => normalizeText(t.title))]);
      for (const item of raw) {
        const mapped = mapItunesItem(item);
        const tNorm = normalizeText(mapped.title);
        if (seenTitles.has(tNorm)) continue;
        if (normalizeText(mapped.artist).includes(seedNormArtist) || seedNormArtist.includes(normalizeText(mapped.artist))) {
          seenTitles.add(tNorm);
          liveExtras.push(mapped);
        }
        if (liveExtras.length >= 4) break;
      }
    } catch {
      // segue com as faixas locais curadas
    }

    // Intercala faixas locais (subgenero/vibe) e faixas do artista
    const combined = [];
    const maxLen = Math.max(localCandidates.length, liveExtras.length);
    for (let i = 0; i < maxLen; i++) {
      if (localCandidates[i]) combined.push(localCandidates[i]);
      if (liveExtras[i]) combined.push(liveExtras[i]);
    }

    state.customQueue = combined.slice(0, 12);
    state.customQueueLabel = `Rádio parecida com ${seed.artist}`;
    state.queueTab = 'upnext';
    renderQueueDrawer();
    setQueueOpen(true);

    if (!state.currentTrack || state.currentTrack.id !== seed.id) {
      playOrToggleTrack(seed.id);
    }
    showToast(`Rádio parecida pronta! ${state.customQueue.length} faixas adicionadas à fila.`);
  }

  // ===== 4. Quiz Rapido: Qual e a sua vibe hoje? =====
  const QUIZ_STEPS = [
    {
      key: 'universe',
      question: '1/3 — Qual universo sonoro combina com hoje?',
      options: [
        { value: 'rock', title: 'Rock', desc: 'Guitarras, clássico, metal, indie ou grunge' },
        { value: 'rap', title: 'Rap / Hip-Hop', desc: 'Boom bap, trap, drill, rap nacional ou jazz rap' },
        { value: 'fusion', title: 'Fusões (Rock + Rap)', desc: 'Nu metal, rap rock, funk rock e crossover' },
        { value: 'all', title: 'Mistura Tudo', desc: 'Deixa o radar cruzar todos os 108 subgêneros' }
      ]
    },
    {
      key: 'vibe',
      question: '2/3 — Qual energia você quer agora?',
      options: [
        { value: 'Pesado', title: 'Pesado & Intenso', desc: 'Riffs esmagadores, 808 grave e adrenalina' },
        { value: 'Energético', title: 'Energético & Pra Cima', desc: 'Ritmo acelerado para levantar o astral' },
        { value: 'Noturno', title: 'Noturno & Atmosférico', desc: 'Clima denso, psicodélico ou de madrugada' },
        { value: 'Clássico', title: 'Clássico & Essencial', desc: 'Hinos históricos que todo mundo precisa ouvir' },
        { value: 'Introspectivo', title: 'Introspectivo & Profundo', desc: 'Letras marcantes e climas emocionais' }
      ]
    },
    {
      key: 'origin',
      question: '3/3 — Prefere som nacional ou internacional?',
      options: [
        { value: 'any', title: 'Tanto faz (Global + BR)', desc: 'Mistura o melhor do Brasil e do mundo' },
        { value: 'br', title: 'Foco Brasil (Nacional)', desc: 'BRock, Manguebeat, Samba Rock, Rap BR e Trap BR' },
        { value: 'intl', title: 'Internacional (Gringo)', desc: 'EUA, Reino Unido, Japão, Europa e mais' }
      ]
    }
  ];

  function isBrazilianTrack(track) {
    if (!track) return false;
    return BR_SUBGENRES.has(track.subgenre) || BR_ARTISTS.has(String(track.artist || '').toLowerCase());
  }

  function openQuiz() {
    state.quizOpen = true;
    state.quizStep = 0;
    state.quizAnswers = { universe: 'all', vibe: 'Todas', origin: 'any' };
    if (els.quizModal) els.quizModal.hidden = false;
    renderQuizStep();
  }

  function closeQuiz() {
    state.quizOpen = false;
    if (els.quizModal) els.quizModal.hidden = true;
  }

  function renderQuizStep() {
    if (!els.quizBody) return;
    const step = QUIZ_STEPS[state.quizStep];
    if (!step) return;
    if (els.quizProgressFill) {
      els.quizProgressFill.style.width = `${((state.quizStep + 1) / QUIZ_STEPS.length) * 100}%`;
    }
    els.quizBody.innerHTML = `
      <p class="quiz-question">${escapeHtml(step.question)}</p>
      <div class="quiz-options">
        ${step.options.map((opt) => `
          <button type="button" class="quiz-option" data-quiz-choice="${escapeHtml(opt.value)}">
            <strong>${escapeHtml(opt.title)}</strong>
            <span>${escapeHtml(opt.desc)}</span>
          </button>
        `).join('')}
      </div>
      <div class="quiz-footer-nav">
        ${state.quizStep > 0 ? '<button type="button" class="icon-btn" id="quizBackBtn">← Voltar</button>' : '<span></span>'}
        <span class="lyrics-source">Passo ${state.quizStep + 1} de ${QUIZ_STEPS.length}</span>
      </div>
    `;
    const backBtn = document.getElementById('quizBackBtn');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        state.quizStep = Math.max(0, state.quizStep - 1);
        renderQuizStep();
      });
    }
  }

  function finishQuiz() {
    const { universe, vibe, origin } = state.quizAnswers;
    const scored = state.surprisePool.map((t) => {
      let score = Math.random() * 10;
      if (universe === 'all' || trackMatchesGenre(t, universe)) score += 60;
      if (vibe === 'Todas' || t.vibe === vibe) score += 35;
      const isBr = isBrazilianTrack(t);
      if (origin === 'br') score += isBr ? 50 : -20;
      else if (origin === 'intl') score += !isBr ? 30 : -15;
      return { track: t, score };
    }).sort((a, b) => b.score - a.score);

    const mix = scored.slice(0, 8).map((x) => x.track);
    closeQuiz();
    if (!mix.length) return;

    const [first, ...rest] = mix;
    state.customQueue = rest;
    state.customQueueLabel = `Quiz: ${vibe}${origin === 'br' ? ' • Brasil' : origin === 'intl' ? ' • Gringo' : ''}`;
    state.queueTab = 'upnext';
    renderQueueDrawer();
    playOrToggleTrack(first.id);
    showToast(`Mix do Quiz pronto! Tocando ${first.artist} + ${rest.length} na fila.`);
  }

  // ===== 5. PWA (Service Worker + Instalar como App) =====
  let deferredInstallPrompt = null;
  function initPwa() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

    if (isIos && !isStandalone && els.installAppBtn) {
      els.installAppBtn.hidden = false;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (els.installAppBtn) els.installAppBtn.hidden = false;
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (els.installAppBtn) els.installAppBtn.hidden = true;
      showToast('RIFF & FLOW instalado como app!');
    });

    if (els.installAppBtn) {
      els.installAppBtn.addEventListener('click', async () => {
        if (deferredInstallPrompt) {
          deferredInstallPrompt.prompt();
          try {
            await deferredInstallPrompt.userChoice;
          } catch {}
          deferredInstallPrompt = null;
          els.installAppBtn.hidden = true;
          return;
        }
        if (isIos) {
          showToast('No iPhone: toque em Compartilhar ↑ no Safari → "Adicionar à Tela de Início".');
        } else {
          showToast('No menu do navegador, escolha "Instalar aplicativo" para fixar na tela inicial.');
        }
      });
    }
  }

  // Delegação para Play, Salvar, Enfileirar, Compartilhar e Rádio em qualquer card / spotlight
  document.addEventListener('click', (e) => {
    const playBtn = e.target.closest('[data-play]');
    if (playBtn) {
      playOrToggleTrack(playBtn.dataset.play);
      return;
    }
    const saveBtn = e.target.closest('[data-save]');
    if (saveBtn) {
      toggleSave(saveBtn.dataset.save);
      return;
    }
    const enqueueBtn = e.target.closest('[data-enqueue]');
    if (enqueueBtn) {
      enqueueTrack(enqueueBtn.dataset.enqueue);
      return;
    }
    const shareBtn = e.target.closest('[data-share]');
    if (shareBtn) {
      shareTrack(shareBtn.dataset.share);
      return;
    }
    const radioBtn = e.target.closest('[data-radio]');
    if (radioBtn) {
      startSimilarRadio(radioBtn.dataset.radio);
      return;
    }
    const qRemove = e.target.closest('[data-queue-remove]');
    if (qRemove) {
      const idx = Number(qRemove.dataset.queueRemove);
      if (Number.isInteger(idx) && idx >= 0 && idx < state.customQueue.length) {
        state.customQueue.splice(idx, 1);
        if (!state.customQueue.length) state.customQueueLabel = '';
        renderQueueDrawer();
      }
      return;
    }
    const qPlay = e.target.closest('[data-queue-play]');
    if (qPlay) {
      playOrToggleTrack(qPlay.dataset.queuePlay);
    }
  });

  // Controles do player
  els.playerPrevBtn.addEventListener('click', () => {
    playAdjacentTrack(-1, false);
  });

  els.playerPlayBtn.addEventListener('click', () => {
    toggleCurrentPlayback();
  });

  els.playerNextBtn.addEventListener('click', () => {
    playAdjacentTrack(1, false);
  });

  if (els.playerVideoJumpBtn) {
    els.playerVideoJumpBtn.addEventListener('click', () => {
      els.heroSection.style.display = '';
      els.spotlightCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  // No celular, tocar na miniatura/titulo no rodape tambem sobe direto para o palco do videoclipe
  const playerNowEl = document.querySelector('.player-now');
  if (playerNowEl) {
    playerNowEl.addEventListener('click', () => {
      if (!state.currentTrack) return;
      els.heroSection.style.display = '';
      els.spotlightCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }

  els.volumeSlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    try {
      audio.volume = val;
    } catch {
      // volume controlado pelos botoes fisicos no iOS
    }
    if (ytPlayer && ytReady && ytPlayer.setVolume) {
      try {
        ytPlayer.setVolume(Math.round(val * 100));
      } catch {}
    }
  });

  function seekFromClientX(clientX) {
    const rect = els.progressTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));

    if (state.playbackEngine === 'youtube' && ytPlayer && ytReady && ytPlayer.getDuration) {
      const dur = ytPlayer.getDuration();
      if (dur > 0) {
        const target = ratio * dur;
        ytPlayer.seekTo(target, true);
        els.progressFill.style.width = `${ratio * 100}%`;
        els.timeCurrent.textContent = formatTime(target);
        updateActiveLyricLine(true);
      }
      return;
    }

    if (!audio.duration || isSilentUnlockSrc()) return;
    audio.currentTime = ratio * audio.duration;
  }

  els.progressTrack.addEventListener('click', (e) => seekFromClientX(e.clientX));
  els.progressTrack.addEventListener('touchend', (e) => {
    const touch = e.changedTouches && e.changedTouches[0];
    if (touch) seekFromClientX(touch.clientX);
  }, { passive: true });

  // Controles do painel de letras
  els.playerLyricsBtn.addEventListener('click', () => {
    if (!state.currentTrack) return;
    setLyricsOpen(!state.lyricsOpen);
  });

  els.lyricsCloseBtn.addEventListener('click', () => setLyricsOpen(false));

  // No YouTube completo: clicar num verso pula a musica direto para ele; na previa 30s: alinha o offset
  els.lyricsContent.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-lyric-idx]');
    if (!btn || !state.syncedLines.length) return;
    const idx = Number(btn.dataset.lyricIdx);
    const line = state.syncedLines[idx];
    if (!line) return;

    if (state.playbackEngine === 'youtube' && ytPlayer && ytReady && ytPlayer.seekTo) {
      const target = Math.max(0, line.time - state.lyricsSyncOffset);
      ytPlayer.seekTo(target, true);
      updateActiveLyricLine(true);
      return;
    }

    state.lyricsSyncOffset = line.time - (audio.currentTime || 0);
    updateActiveLyricLine(true);
    showToast('Letra alinhada neste verso!');
  });

  els.syncMinusBtn.addEventListener('click', () => {
    state.lyricsSyncOffset -= 5;
    updateActiveLyricLine(true);
  });

  els.syncResetBtn.addEventListener('click', () => {
    state.lyricsSyncOffset = 0;
    updateActiveLyricLine(true);
  });

  els.syncPlusBtn.addEventListener('click', () => {
    state.lyricsSyncOffset += 5;
    updateActiveLyricLine(true);
  });

  els.lyricsFontUp.addEventListener('click', () => {
    state.lyricsFontSize = Math.min(1.3, +(state.lyricsFontSize + 0.08).toFixed(2));
    els.lyricsContent.style.fontSize = `${state.lyricsFontSize}rem`;
  });

  els.lyricsFontDown.addEventListener('click', () => {
    state.lyricsFontSize = Math.max(0.76, +(state.lyricsFontSize - 0.08).toFixed(2));
    els.lyricsContent.style.fontSize = `${state.lyricsFontSize}rem`;
  });

  els.lyricsCopyBtn.addEventListener('click', async () => {
    if (!state.currentLyricsText) return;
    try {
      await navigator.clipboard.writeText(state.currentLyricsText);
      showToast('Letra copiada para a área de transferência!');
    } catch {
      showToast('Não foi possível copiar automaticamente.');
    }
  });

  if (els.navQuiz) {
    els.navQuiz.addEventListener('click', () => openQuiz());
  }

  if (els.quizCloseBtn) {
    els.quizCloseBtn.addEventListener('click', () => closeQuiz());
  }

  if (els.quizModal) {
    els.quizModal.addEventListener('click', (e) => {
      if (e.target === els.quizModal) closeQuiz();
    });
  }

  if (els.quizBody) {
    els.quizBody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-quiz-choice]');
      if (!btn) return;
      const step = QUIZ_STEPS[state.quizStep];
      if (!step) return;
      state.quizAnswers[step.key] = btn.dataset.quizChoice;
      if (state.quizStep < QUIZ_STEPS.length - 1) {
        state.quizStep += 1;
        renderQuizStep();
      } else {
        finishQuiz();
      }
    });
  }

  if (els.playerShuffleBtn) {
    els.playerShuffleBtn.addEventListener('click', () => {
      state.shuffle = !state.shuffle;
      syncPlayerModeButtons();
      showToast(state.shuffle ? 'Modo aleatório ativado.' : 'Modo aleatório desativado.');
    });
  }

  if (els.playerRepeatBtn) {
    els.playerRepeatBtn.addEventListener('click', () => {
      state.repeatMode = state.repeatMode === 'off' ? 'all' : state.repeatMode === 'all' ? 'one' : 'off';
      syncPlayerModeButtons();
      showToast(
        state.repeatMode === 'one'
          ? 'Repetir esta música ativado.'
          : state.repeatMode === 'all'
            ? 'Repetir fila ativado.'
            : 'Repetição desligada.'
      );
    });
  }

  if (els.playerQueueBtn) {
    els.playerQueueBtn.addEventListener('click', () => setQueueOpen(!state.queueOpen));
  }

  if (els.queueCloseBtn) {
    els.queueCloseBtn.addEventListener('click', () => setQueueOpen(false));
  }

  if (els.queueTabUpNext) {
    els.queueTabUpNext.addEventListener('click', () => {
      state.queueTab = 'upnext';
      renderQueueDrawer();
    });
  }

  if (els.queueTabHistory) {
    els.queueTabHistory.addEventListener('click', () => {
      state.queueTab = 'history';
      renderQueueDrawer();
    });
  }

  if (els.queueClearBtn) {
    els.queueClearBtn.addEventListener('click', () => {
      state.customQueue = [];
      state.customQueueLabel = '';
      renderQueueDrawer();
      showToast('Fila personalizada limpa.');
    });
  }

  if (els.queueRadioBtn) {
    els.queueRadioBtn.addEventListener('click', () => {
      if (state.currentTrack) startSimilarRadio(state.currentTrack.id);
    });
  }

  if (els.playerShareBtn) {
    els.playerShareBtn.addEventListener('click', () => {
      if (state.currentTrack) shareTrack(state.currentTrack.id);
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (state.quizOpen) closeQuiz();
    else if (state.queueOpen) setQueueOpen(false);
    else if (state.lyricsOpen) setLyricsOpen(false);
  });

  // Inicialização
  if (els.subgenreCountBadge) els.subgenreCountBadge.textContent = String(totalSubgenres);
  persistSaved();
  renderQuickChips();
  renderVibeFilters();
  syncGenreTabs();
  syncPlayerModeButtons();
  const hasDeepLink = handleInitialUrlParams();
  if (!hasDeepLink) pickSpotlight(false);
  renderCatalog();
  renderQueueDrawer();
  hydrateVisibleCovers();
  checkYoutubeApiStatus();
  initPwa();
})();
