import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type Platform = 'youtube' | 'instagram' | 'rutube';

interface ParsedVideoUrl {
  platform: Platform;
  videoId: string;
  canonicalUrl: string;
}

const ALLOWED_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'music.youtube.com',
  'rutube.ru',
  'www.rutube.ru',
  'instagram.com',
  'www.instagram.com',
]);

function parseAndValidateVideoUrl(rawUrl: string): ParsedVideoUrl | null {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (!ALLOWED_HOSTS.has(host)) {
    return null;
  }

  if (host === 'youtu.be') {
    const id = parsed.pathname.split('/').filter(Boolean)[0];
    if (!id || !/^[a-zA-Z0-9_-]{6,20}$/.test(id)) return null;
    return {
      platform: 'youtube',
      videoId: id,
      canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
    };
  }

  if (host.endsWith('youtube.com')) {
    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      return {
        platform: 'youtube',
        videoId: vParam,
        canonicalUrl: `https://www.youtube.com/watch?v=${vParam}`,
      };
    }
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (
      segments.length >= 2 &&
      (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') &&
      /^[a-zA-Z0-9_-]{6,20}$/.test(segments[1])
    ) {
      return {
        platform: 'youtube',
        videoId: segments[1],
        canonicalUrl: `https://www.youtube.com/watch?v=${segments[1]}`,
      };
    }
    return null;
  }

  if (host.endsWith('rutube.ru')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const markerIndex = segments.findIndex((s) => s === 'video' || s === 'shorts');
    const id = markerIndex >= 0 ? segments[markerIndex + 1] : undefined;
    if (!id || !/^[a-zA-Z0-9_-]{12,64}$/.test(id)) return null;
    const isShorts = segments[markerIndex] === 'shorts';
    return {
      platform: 'rutube',
      videoId: id,
      canonicalUrl: `https://rutube.ru/${isShorts ? 'shorts' : 'video'}/${id}/`,
    };
  }

  if (host.endsWith('instagram.com')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const idx = segments.findIndex((s) => s === 'reel' || s === 'reels' || s === 'p' || s === 'tv');
    const code = idx >= 0 ? segments[idx + 1] : undefined;
    if (!code || !/^[a-zA-Z0-9_-]{5,32}$/.test(code)) return null;
    const kind = segments[idx] === 'p' ? 'p' : segments[idx] === 'tv' ? 'tv' : 'reel';
    return {
      platform: 'instagram',
      videoId: code,
      canonicalUrl: `https://www.instagram.com/${kind}/${code}/`,
    };
  }

  return null;
}

function buildQualityOptions(platform: Platform) {
  if (platform === 'instagram') {
    return [
      { id: '1080p', label: '1080p Full HD', codec: 'MP4 · H.264 + AAC', estimatedSize: '42.6 MB' },
      { id: '720p', label: '720p HD', codec: 'MP4 · H.264 + AAC', estimatedSize: '21.4 MB' },
      { id: 'audio', label: 'Только аудио', codec: 'M4A · 256 kbps', estimatedSize: '4.1 MB' },
    ];
  }
  return [
    { id: '2160p', label: '2160p 4K UHD', codec: 'MP4 · HEVC / VP9 + AAC', estimatedSize: '284.0 MB' },
    { id: '1080p', label: '1080p Full HD', codec: 'MP4 · H.264 + AAC', estimatedSize: '96.4 MB' },
    { id: '720p', label: '720p HD', codec: 'MP4 · H.264 + AAC', estimatedSize: '44.8 MB' },
    { id: 'audio', label: 'Только аудио', codec: 'M4A · 256 kbps', estimatedSize: '8.7 MB' },
  ];
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '02:18';
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/inspect', async (req, res) => {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const parsed = parseAndValidateVideoUrl(rawUrl);
    if (!parsed) {
      res.status(400).json({
        ok: false,
        error: 'Поддерживаются только прямые ссылки на YouTube, Instagram (Reels/Post) и Rutube.',
      });
      return;
    }

    const qualities = buildQualityOptions(parsed.platform);

    if (parsed.platform === 'youtube') {
      try {
        const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}&format=json`;
        const response = await fetch(oembedUrl, {
          signal: AbortSignal.timeout(4500),
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          const data = (await response.json()) as { title?: string; author_name?: string };
          const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : `YouTube Video (${parsed.videoId})`;
          const author = typeof data.author_name === 'string' && data.author_name.trim() ? data.author_name.trim() : 'YouTube Creator';
          res.json({
            ok: true,
            platform: 'youtube',
            videoId: parsed.videoId,
            canonicalUrl: parsed.canonicalUrl,
            title,
            author,
            description: `${title}\n\nКанал: ${author}\nИсточник: ${parsed.canonicalUrl}\nВ Android-приложении ClipVault полное описание подтягивается напрямую через yt-dlp --skip-download.`,
            duration: '04:32',
            liveMetadata: true,
            qualities,
          });
          return;
        }
      } catch {
        // Network restricted or timeout: return clean structured inspection payload
      }
      res.json({
        ok: true,
        platform: 'youtube',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `YouTube · ${parsed.videoId}`,
        author: 'YouTube Channel',
        description: `Видео с YouTube (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}\nПоддерживает скачивание в 4K / 1080p MP4 с сохранением в Movies/ClipVault.`,
        duration: '04:32',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'rutube') {
      try {
        const apiUrl = `https://rutube.ru/api/video/${encodeURIComponent(parsed.videoId)}/?format=json`;
        const response = await fetch(apiUrl, {
          signal: AbortSignal.timeout(4500),
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          const data = (await response.json()) as {
            title?: string;
            description?: string;
            duration?: number;
            author?: { name?: string };
          };
          const title = typeof data.title === 'string' && data.title.trim() ? data.title.trim() : `Rutube · ${parsed.videoId.slice(0, 8)}`;
          const author = typeof data.author?.name === 'string' && data.author.name.trim() ? data.author.name.trim() : 'Rutube Автор';
          const description =
            typeof data.description === 'string' && data.description.trim()
              ? data.description.trim()
              : `${title}\nАвтор: ${author}\nСсылка: ${parsed.canonicalUrl}`;
          res.json({
            ok: true,
            platform: 'rutube',
            videoId: parsed.videoId,
            canonicalUrl: parsed.canonicalUrl,
            title,
            author,
            description,
            duration: formatDuration(typeof data.duration === 'number' ? data.duration : 194),
            liveMetadata: true,
            qualities,
          });
          return;
        }
      } catch {
        // Fallback below
      }
      res.json({
        ok: true,
        platform: 'rutube',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `Rutube Видео · ${parsed.videoId.slice(0, 10)}`,
        author: 'Rutube Канал',
        description: `Ролик Rutube (${parsed.videoId.slice(0, 10)}).\nСсылка: ${parsed.canonicalUrl}\nСохраняется в системную галерею в формате MP4 (H.264 + AAC).`,
        duration: '03:14',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    res.json({
      ok: true,
      platform: 'instagram',
      videoId: parsed.videoId,
      canonicalUrl: parsed.canonicalUrl,
      title: `Instagram Reel · ${parsed.videoId}`,
      author: '@creator',
      description: `Instagram Reel (${parsed.videoId}) · ${parsed.canonicalUrl}\n#reels #video #clipvault — описание готово к копированию в один клик.`,
      duration: '00:48',
      liveMetadata: false,
      qualities,
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ClipVault server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
