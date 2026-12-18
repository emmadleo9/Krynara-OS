import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePerformanceTier } from '@/services/performanceTier';
import './youtube.css';

type Video = {
  videoId: string;
  title: string;
  channel: string;
  description: string;
  thumbnail: string;
  url: string;
};

type Library = {
  saved: Video[];
  recent: Video[];
};

type Summary = {
  summary: string;
  keyTakeaways: string[];
  transcriptBased: boolean;
};

const LIBRARY_KEY = 'krynara_youtube_library_v1';
const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;
const EMPTY_LIBRARY: Library = { saved: [], recent: [] };

function extractVideoId(value: string) {
  const input = value.trim();
  if (VIDEO_ID_PATTERN.test(input)) return input;
  try {
    const url = new URL(input);
    if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'www.youtube-nocookie.com', 'youtube-nocookie.com'].includes(url.hostname)) return '';
    const segments = url.pathname.split('/').filter(Boolean);
    const candidate = url.hostname.endsWith('youtu.be')
      ? segments[0]
      : url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(segments[0]) ? segments[1] : '');
    return VIDEO_ID_PATTERN.test(candidate || '') ? candidate : '';
  } catch {
    return '';
  }
}

function directVideo(input: string): Video | null {
  const videoId = extractVideoId(input);
  if (!videoId) return null;
  return {
    videoId,
    title: 'YouTube video',
    channel: 'Direct link',
    description: '',
    thumbnail: `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`,
    url: `https://www.youtube.com/watch?v=${videoId}`,
  };
}

function readLibrary(): Library {
  try {
    const value = localStorage.getItem(LIBRARY_KEY);
    if (!value) return EMPTY_LIBRARY;
    const parsed: unknown = JSON.parse(value);
    if (!parsed || typeof parsed !== 'object') return EMPTY_LIBRARY;
    const library = parsed as Partial<Library>;
    const validVideos = (items: unknown): Video[] => Array.isArray(items)
      ? items.slice(0, 20).flatMap((item) => {
        if (!item || typeof item !== 'object') return [];
        const video = item as Partial<Video>;
        if (typeof video.videoId !== 'string' || !VIDEO_ID_PATTERN.test(video.videoId)
          || typeof video.title !== 'string') return [];
        let thumbnail = '';
        try {
          const parsed = new URL(video.thumbnail || '');
          if (parsed.protocol === 'https:' && ['i.ytimg.com', 'yt3.ggpht.com'].includes(parsed.hostname)) thumbnail = parsed.href;
        } catch { }
        return [{
          videoId: video.videoId,
          title: video.title.slice(0, 300),
          channel: typeof video.channel === 'string' ? video.channel.slice(0, 160) : '',
          description: typeof video.description === 'string' ? video.description.slice(0, 1000) : '',
          thumbnail,
          url: `https://www.youtube.com/watch?v=${video.videoId}`,
        }];
      })
      : [];
    return { saved: validVideos(library.saved), recent: validVideos(library.recent) };
  } catch (error) {
    console.warn('Could not read the Krynara YouTube queue:', error);
    return EMPTY_LIBRARY;
  }
}

function KrynaraYouTubeLogo() {
  return (
    <svg className="youtube-logo" viewBox="0 0 48 48" role="img" aria-label="Krynara YouTube logo">
      <path d="M24 2 43 12v24L24 46 5 36V12L24 2Z" fill="rgba(5, 10, 14, .94)" stroke="currentColor" strokeWidth="1.5" />
      <path d="M24 8 37 15v18l-13 7-13-7V15l13-7Z" fill="rgba(138, 248, 255, .08)" stroke="currentColor" strokeOpacity=".55" />
      <path d="m21 17 12 7-12 7V17Z" fill="currentColor" />
      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeOpacity=".32" strokeDasharray="1 5" />
    </svg>
  );
}

function parseVideoList(value: unknown): Video[] {
  if (!Array.isArray(value)) return [];
  return value.filter((video): video is Video => Boolean(video && typeof video === 'object'
    && typeof (video as Video).videoId === 'string' && VIDEO_ID_PATTERN.test((video as Video).videoId)
    && typeof (video as Video).title === 'string' && typeof (video as Video).url === 'string'
    && typeof (video as Video).thumbnail === 'string'));
}

export function YouTubeApp() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { tier } = usePerformanceTier();
  const [search, setSearch] = useState('');
  const [results, setResults] = useState<Video[]>([]);
  const [library, setLibrary] = useState<Library>(readLibrary);
  const [selected, setSelected] = useState<Video | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [searching, setSearching] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 480px)').matches);
  const searchController = useRef<AbortController | null>(null);
  const summaryController = useRef<AbortController | null>(null);
  const simpleMode = tier === 'lite' || narrow;

  useEffect(() => {
    const media = window.matchMedia('(max-width: 480px)');
    const onChange = () => setNarrow(media.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_KEY, JSON.stringify(library));
    } catch (reason) {
      setError(reason instanceof Error ? `Could not save your queue: ${reason.message}` : 'Could not save your queue.');
    }
  }, [library]);

  useEffect(() => () => {
    searchController.current?.abort();
    summaryController.current?.abort();
    searchController.current = null;
    summaryController.current = null;
  }, []);

  const remember = useCallback((video: Video) => {
    setLibrary((current) => ({
      ...current,
      recent: [video, ...current.recent.filter((item) => item.videoId !== video.videoId)].slice(0, 20),
    }));
  }, []);

  const playVideo = useCallback((video: Video) => {
    setSelected(video);
    setMinimized(false);
    setSummary(null);
    setError('');
    remember(video);
  }, [remember]);

  const runSearch = useCallback(async (value: string) => {
    const query = value.trim();
    if (!query) return;
    setSearch(query);
    setError('');
    setSummary(null);
    setStatus('');
    setSelected(null);
    const direct = directVideo(query);
    if (direct) {
      setResults([direct]);
      setStatus('Direct video link ready. Select PLAY to mount the player.');
      return;
    }
    if (/^(?:https?:\/\/|www\.)/i.test(query)) {
      setResults([]);
      setError('That URL is not a supported YouTube video link or ID.');
      return;
    }

    searchController.current?.abort();
    const controller = new AbortController();
    searchController.current = controller;
    setSearching(true);
    try {
      const response = await fetch('/api/youtube/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null) as { results?: unknown; error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? `Search failed (HTTP ${response.status}).`);
      const videos = parseVideoList(data?.results);
      setResults(videos);
      setStatus(videos.length ? `${videos.length} lightweight results loaded.` : 'No videos found for that search.');
    } catch (reason) {
      if (!controller.signal.aborted) {
        setResults([]);
        setError(reason instanceof Error ? reason.message : String(reason));
      }
    } finally {
      if (searchController.current === controller) {
        searchController.current = null;
        setSearching(false);
      }
    }
  }, []);

  const summarize = useCallback(async (input: { videoId?: string; url?: string; topic?: string; title?: string }) => {
    summaryController.current?.abort();
    const controller = new AbortController();
    summaryController.current = controller;
    setSummarizing(true);
    setNotesOpen(true);
    setSummary(null);
    setError('');
    try {
      const response = await fetch('/api/youtube/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => null) as Partial<Summary> & { error?: string } | null;
      if (!response.ok) throw new Error(data?.error ?? `Summary failed (HTTP ${response.status}).`);
      if (typeof data?.summary !== 'string' || !Array.isArray(data.keyTakeaways)) {
        throw new Error('The gateway returned an invalid video summary.');
      }
      setSummary({
        summary: data.summary,
        keyTakeaways: data.keyTakeaways.filter((takeaway): takeaway is string => typeof takeaway === 'string').slice(0, 5),
        transcriptBased: Boolean(data.transcriptBased),
      });
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : String(reason));
    } finally {
      if (summaryController.current === controller) {
        summaryController.current = null;
        setSummarizing(false);
      }
    }
  }, []);

  useEffect(() => {
    const query = searchParams.get('query');
    const play = searchParams.get('play');
    const summarizeTarget = searchParams.get('summarize');
    if (query) {
      void runSearch(query);
    } else if (play) {
      const video = directVideo(play);
      if (video) playVideo(video);
      else setError('NEXUS supplied an invalid YouTube video link or ID.');
    } else if (summarizeTarget) {
      const video = directVideo(summarizeTarget);
      if (video) {
        setSelected(video);
        void summarize({ videoId: video.videoId, title: video.title });
      } else {
        void summarize({ topic: summarizeTarget });
      }
    }
    if (query || play || summarizeTarget) setSearchParams({}, { replace: true });
  }, [playVideo, runSearch, searchParams, setSearchParams, summarize]);

  const toggleSaved = (video: Video) => {
    setLibrary((current) => ({
      ...current,
      saved: current.saved.some((item) => item.videoId === video.videoId)
        ? current.saved.filter((item) => item.videoId !== video.videoId)
        : [video, ...current.saved].slice(0, 20),
    }));
  };

  const summaryTarget = selected
    ? { videoId: selected.videoId, title: selected.title }
    : search.trim()
      ? { topic: search.trim() }
      : null;

  return (
    <section className={`youtube-app${simpleMode ? ' youtube-app--minimal' : ''}${maximized ? ' youtube-app--maximized' : ''}`}>
      <header className="youtube-titlebar">
        <div className="youtube-brand">
          <KrynaraYouTubeLogo />
          <div><strong>KRYNARA YOUTUBE</strong><small>LIGHT VIDEO // PRIVATE QUEUE</small></div>
        </div>
        {simpleMode ? (
          <button type="button" className="youtube-minimal-close" onClick={() => navigate('/')} aria-label="Close Krynara YouTube">← BACK</button>
        ) : (
          <div className="youtube-window-controls" aria-label="Krynara YouTube window controls">
            <button type="button" aria-label={minimized ? 'Restore Krynara YouTube' : 'Minimize Krynara YouTube'} onClick={() => { setSelected(null); setMinimized((value) => !value); }}>{minimized ? '□' : '—'}</button>
            <button type="button" aria-label={maximized ? 'Restore Krynara YouTube' : 'Maximize Krynara YouTube'} onClick={() => setMaximized((value) => !value)}>{maximized ? '❐' : '□'}</button>
            <button type="button" aria-label="Close Krynara YouTube" onClick={() => navigate('/')}>×</button>
          </div>
        )}
      </header>

      {!minimized && (
        <div className="youtube-layout">
          <main className="youtube-main">
            <form className="youtube-search" onSubmit={(event) => { event.preventDefault(); void runSearch(search); }}>
              <label htmlFor="krynara-youtube-search">SEARCH OR PASTE A YOUTUBE LINK</label>
              <div>
                <input id="krynara-youtube-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search videos, paste URL, or enter video ID" maxLength={200} />
                <button className="hud-button" type="submit" disabled={searching}>{searching ? 'SEARCHING…' : 'SEARCH'}</button>
              </div>
            </form>

            {error && <p className="youtube-message youtube-error" role="alert">{error}</p>}
            {status && <p className="youtube-message" role="status">{status}</p>}

            {selected && !minimized ? (
              <section className="youtube-player-panel" aria-label="Video player">
                <div className="youtube-player-heading">
                  <strong>{selected.title}</strong>
                  <button type="button" className="youtube-close-player" onClick={() => setSelected(null)}>CLOSE PLAYER</button>
                </div>
                <div className="youtube-player-frame">
                  <iframe
                    key={selected.videoId}
                    src={`https://www.youtube-nocookie.com/embed/${selected.videoId}?autoplay=1&rel=0`}
                    title={selected.title}
                    loading="lazy"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              </section>
            ) : results.length > 0 ? (
              <section className="youtube-results" aria-label="YouTube search results">
                {results.map((video) => {
                  const saved = library.saved.some((item) => item.videoId === video.videoId);
                  return (
                    <article className="youtube-result" key={video.videoId}>
                      <button type="button" className="youtube-result-play" onClick={() => playVideo(video)} aria-label={`Play ${video.title}`}>
                        <img src={video.thumbnail} alt="" loading="lazy" decoding="async" />
                        <span>▶</span>
                      </button>
                      <div className="youtube-result-info">
                        <strong>{video.title}</strong>
                        <small>{video.channel || 'YouTube video'}</small>
                        <p>{video.description}</p>
                        <div className="youtube-result-actions">
                          <button type="button" className="hud-button" onClick={() => playVideo(video)}>PLAY</button>
                          <button type="button" className="youtube-queue-button" onClick={() => toggleSaved(video)} aria-pressed={saved}>{saved ? 'SAVED' : '＋ QUEUE'}</button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            ) : !status && (
              <div className="youtube-empty">
                <KrynaraYouTubeLogo />
                <p>Fast search. No feed. No player until you choose.</p>
                <small>Search for a topic or paste a YouTube URL / video ID.</small>
              </div>
            )}

            {simpleMode && (
              <QueueSection title="SAVED QUEUE" videos={library.saved} onPlay={playVideo} onRemove={toggleSaved} />
            )}
          </main>

          {!simpleMode && (
            <aside className="youtube-rail">
              <div className="youtube-rail-header">
                <strong>YOUR QUEUE</strong>
                <span>{library.saved.length} SAVED</span>
              </div>
              <QueueSection title="SAVED" videos={library.saved} onPlay={playVideo} onRemove={toggleSaved} />
              <QueueSection title="RECENT" videos={library.recent} onPlay={playVideo} />
              <button type="button" className="youtube-notes-toggle" aria-pressed={notesOpen} onClick={() => setNotesOpen((open) => !open)}>
                {notesOpen ? 'HIDE NEXUS NOTES' : 'NEXUS NOTES'}
              </button>
              {notesOpen && (
                <section className="youtube-notes" aria-label="NEXUS video notes">
                  <strong>NEXUS // NOTES</strong>
                  {summary ? (
                    <>
                      <p>{summary.summary}</p>
                      <small>{summary.transcriptBased ? 'TRANSCRIPT-BASED' : 'TOPIC/TITLE CONTEXT ONLY'}</small>
                      <ul>{summary.keyTakeaways.map((takeaway, index) => <li key={`${index}-${takeaway}`}>{takeaway}</li>)}</ul>
                    </>
                  ) : (
                    <>
                      <p>{summarizing ? 'NEXUS is preparing your notes…' : 'Summaries are generated on request and use your configured Groq key.'}</p>
                      {!summarizing && summaryTarget && <button type="button" className="hud-button" onClick={() => void summarize({ ...summaryTarget, url: selected?.url })}>SUMMARIZE</button>}
                    </>
                  )}
                  {error && <p className="youtube-error" role="alert">{error}</p>}
                </section>
              )}
            </aside>
          )}
        </div>
      )}
    </section>
  );
}

function QueueSection({
  title,
  videos,
  onPlay,
  onRemove,
}: {
  title: string;
  videos: Video[];
  onPlay: (video: Video) => void;
  onRemove?: (video: Video) => void;
}) {
  return (
    <section className="youtube-queue-section">
      <h2>{title}</h2>
      {videos.length ? videos.map((video) => (
        <article className="youtube-queue-item" key={`${title}-${video.videoId}`}>
          <button type="button" onClick={() => onPlay(video)}>
            <img src={video.thumbnail} alt="" loading="lazy" decoding="async" />
            <span><strong>{video.title}</strong><small>{video.channel || 'YouTube video'}</small></span>
          </button>
          {onRemove && <button type="button" aria-label={`Remove ${video.title}`} onClick={() => onRemove(video)}>×</button>}
        </article>
      )) : <p className="youtube-queue-empty">Nothing here yet.</p>}
    </section>
  );
}
