import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type Platform =
  | 'youtube'
  | 'instagram'
  | 'rutube'
  | 'tiktok'
  | 'vk'
  | 'x'
  | 'pinterest'
  | 'reddit'
  | 'twitch';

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
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
  'vk.com',
  'm.vk.com',
  'vk.ru',
  'vkvideo.ru',
  'm.vkvideo.ru',
  'x.com',
  'www.x.com',
  'mobile.x.com',
  'twitter.com',
  'www.twitter.com',
  'mobile.twitter.com',
  'fxtwitter.com',
  'vxtwitter.com',
  'pinterest.com',
  'www.pinterest.com',
  'ru.pinterest.com',
  'pin.it',
  'reddit.com',
  'www.reddit.com',
  'old.reddit.com',
  'new.reddit.com',
  'redd.it',
  'v.redd.it',
  'twitch.tv',
  'www.twitch.tv',
  'm.twitch.tv',
  'clips.twitch.tv',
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
    if (segments[0] === 'share' && segments.length >= 2) {
      return {
        platform: 'instagram',
        videoId: segments[segments.length - 1],
        canonicalUrl: `${parsed.origin}${parsed.pathname}`,
      };
    }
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

  if (host.endsWith('tiktok.com')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;
    const videoIdx = segments.indexOf('video');
    const id =
      videoIdx >= 0 && videoIdx + 1 < segments.length
        ? segments[videoIdx + 1]
        : segments[segments.length - 1];
    if (!id) return null;
    return {
      platform: 'tiktok',
      videoId: id,
      canonicalUrl: `${parsed.origin}${parsed.pathname}`,
    };
  }

  if (host.endsWith('vk.com') || host.endsWith('vk.ru') || host.endsWith('vkvideo.ru')) {
    const zParam = parsed.searchParams.get('z') || '';
    const match = `${zParam} ${parsed.pathname}`.match(/(video|clip)(-?\d+_\d+)/i);
    if (match) {
      const kind = match[1].toLowerCase();
      const numId = match[2];
      const domain = host.endsWith('vkvideo.ru') ? 'vkvideo.ru' : 'vk.com';
      return {
        platform: 'vk',
        videoId: `${kind}${numId}`,
        canonicalUrl: `https://${domain}/${kind}${numId}`,
      };
    }
    return null;
  }

  if (
    host.endsWith('x.com') ||
    host.endsWith('twitter.com') ||
    host === 'fxtwitter.com' ||
    host === 'vxtwitter.com'
  ) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const statusIdx = segments.indexOf('status');
    const statusId = statusIdx >= 0 ? segments[statusIdx + 1]?.replace(/\D+/g, '') : undefined;
    if (!statusId) return null;
    return {
      platform: 'x',
      videoId: statusId,
      canonicalUrl: `https://x.com/i/status/${statusId}`,
    };
  }

  if (host === 'pin.it' || host.endsWith('pinterest.com')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;
    if (host === 'pin.it') {
      return {
        platform: 'pinterest',
        videoId: segments[0],
        canonicalUrl: `https://pin.it/${segments[0]}`,
      };
    }
    const pinIdx = segments.indexOf('pin');
    const pinId = pinIdx >= 0 ? segments[pinIdx + 1] : undefined;
    if (!pinId) return null;
    return {
      platform: 'pinterest',
      videoId: pinId,
      canonicalUrl: `https://www.pinterest.com/pin/${pinId}/`,
    };
  }

  if (host === 'redd.it' || host === 'v.redd.it' || host.endsWith('reddit.com')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;
    if (host === 'redd.it' || host === 'v.redd.it') {
      return {
        platform: 'reddit',
        videoId: segments[0],
        canonicalUrl: `https://${host}/${segments[0]}`,
      };
    }
    const commentsIdx = segments.indexOf('comments');
    const shareIdx = segments.indexOf('s');
    const id =
      commentsIdx >= 0 && commentsIdx + 1 < segments.length
        ? segments[commentsIdx + 1]
        : shareIdx >= 0 && shareIdx + 1 < segments.length
        ? segments[shareIdx + 1]
        : undefined;
    if (!id) return null;
    return {
      platform: 'reddit',
      videoId: id,
      canonicalUrl: `${parsed.origin}${parsed.pathname}`,
    };
  }

  if (host === 'clips.twitch.tv' || host.endsWith('twitch.tv')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (segments.length === 0) return null;
    const clipIdx = segments.indexOf('clip');
    const slug =
      host === 'clips.twitch.tv'
        ? segments[0]
        : clipIdx >= 0 && clipIdx + 1 < segments.length
        ? segments[clipIdx + 1]
        : undefined;
    if (!slug) return null;
    return {
      platform: 'twitch',
      videoId: slug,
      canonicalUrl: `https://clips.twitch.tv/${slug}`,
    };
  }

  return null;
}

function buildQualityOptions(platform: Platform) {
  if (
    platform === 'instagram' ||
    platform === 'tiktok' ||
    platform === 'x' ||
    platform === 'pinterest' ||
    platform === 'reddit' ||
    platform === 'twitch'
  ) {
    return [
      {
        id: '1080p',
        label: platform === 'tiktok' ? '1080p без водяного знака' : '1080p Full HD',
        codec: 'MP4 · H.264 + AAC',
        estimatedSize: '32.4 MB',
      },
      { id: '720p', label: '720p HD', codec: 'MP4 · H.264 + AAC', estimatedSize: '16.2 MB' },
      { id: 'audio', label: 'Только аудио', codec: 'M4A · 256 kbps', estimatedSize: '3.4 MB' },
    ];
  }
  return [
    { id: '2160p', label: '2160p 4K UHD', codec: 'MP4 · H.264/HEVC + AAC', estimatedSize: '284.0 MB' },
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
        error:
          'Поддерживаются ссылки YouTube, Instagram, TikTok, VK, X, Rutube, Pinterest, Reddit и Twitch.',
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
          const title =
            typeof data.title === 'string' && data.title.trim()
              ? data.title.trim()
              : `YouTube Video (${parsed.videoId})`;
          const author =
            typeof data.author_name === 'string' && data.author_name.trim()
              ? data.author_name.trim()
              : 'YouTube Creator';
          res.json({
            ok: true,
            platform: 'youtube',
            videoId: parsed.videoId,
            canonicalUrl: parsed.canonicalUrl,
            title,
            author,
            description: `${title}\n\nКанал: ${author}\nИсточник: ${parsed.canonicalUrl}`,
            duration: '04:32',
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
        platform: 'youtube',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `YouTube · ${parsed.videoId}`,
        author: 'YouTube Channel',
        description: `Видео с YouTube (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '04:32',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'tiktok') {
      try {
        const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(parsed.canonicalUrl)}`;
        const response = await fetch(oembedUrl, {
          signal: AbortSignal.timeout(4500),
          headers: { Accept: 'application/json' },
        });
        if (response.ok) {
          const data = (await response.json()) as { title?: string; author_name?: string };
          const title =
            typeof data.title === 'string' && data.title.trim()
              ? data.title.trim()
              : `TikTok · ${parsed.videoId}`;
          const author =
            typeof data.author_name === 'string' && data.author_name.trim()
              ? `@${data.author_name.trim()}`
              : '@tiktok';
          res.json({
            ok: true,
            platform: 'tiktok',
            videoId: parsed.videoId,
            canonicalUrl: parsed.canonicalUrl,
            title,
            author,
            description: `${title}\nАвтор: ${author}\nИсточник: ${parsed.canonicalUrl}`,
            duration: '00:34',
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
        platform: 'tiktok',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `TikTok · ${parsed.videoId.slice(0, 10)}`,
        author: '@tiktok.creator',
        description: `TikTok без водяного знака (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '00:34',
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
          const title =
            typeof data.title === 'string' && data.title.trim()
              ? data.title.trim()
              : `Rutube · ${parsed.videoId.slice(0, 8)}`;
          const author =
            typeof data.author?.name === 'string' && data.author.name.trim()
              ? data.author.name.trim()
              : 'Rutube Автор';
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
        description: `Ролик Rutube (${parsed.videoId.slice(0, 10)}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '03:14',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'reddit') {
      if (parsed.canonicalUrl.includes('reddit.com/r/')) {
        try {
          const jsonUrl = `${parsed.canonicalUrl.replace(/\/$/, '')}.json`;
          const response = await fetch(jsonUrl, {
            signal: AbortSignal.timeout(4500),
            headers: { 'User-Agent': 'ClipVault/1.0' },
          });
          if (response.ok) {
            const payload = (await response.json()) as Array<{
              data?: { children?: Array<{ data?: { title?: string; subreddit_name_prefixed?: string } }> };
            }>;
            const post = payload?.[0]?.data?.children?.[0]?.data;
            if (post?.title) {
              const author = post.subreddit_name_prefixed || 'r/videos';
              res.json({
                ok: true,
                platform: 'reddit',
                videoId: parsed.videoId,
                canonicalUrl: parsed.canonicalUrl,
                title: post.title,
                author,
                description: `${post.title}\nСообщество: ${author}\nСсылка: ${parsed.canonicalUrl}`,
                duration: '01:12',
                liveMetadata: true,
                qualities,
              });
              return;
            }
          }
        } catch {
          // Fallback below
        }
      }
      res.json({
        ok: true,
        platform: 'reddit',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `Reddit Video · ${parsed.videoId}`,
        author: 'r/videos',
        description: `Видеопост Reddit (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '01:12',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'pinterest') {
      res.json({
        ok: true,
        platform: 'pinterest',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `Pinterest Pin · ${parsed.videoId}`,
        author: '@pinterest.creator',
        description: `Видео-пин из Pinterest (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '00:26',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'twitch') {
      res.json({
        ok: true,
        platform: 'twitch',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `Twitch Clip · ${parsed.videoId.slice(0, 18)}`,
        author: 'Twitch Streamer',
        description: `Клип Twitch (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '00:44',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'vk') {
      res.json({
        ok: true,
        platform: 'vk',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `VK Видео · ${parsed.videoId}`,
        author: 'VK Сообщество',
        description: `Ролик из VK Видео (${parsed.videoId}).\nСсылка: ${parsed.canonicalUrl}`,
        duration: '01:52',
        liveMetadata: false,
        qualities,
      });
      return;
    }

    if (parsed.platform === 'x') {
      res.json({
        ok: true,
        platform: 'x',
        videoId: parsed.videoId,
        canonicalUrl: parsed.canonicalUrl,
        title: `X Post · ${parsed.videoId}`,
        author: '@x_author',
        description: `Видео из поста X (Twitter) · ${parsed.canonicalUrl}`,
        duration: '00:58',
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
      description: `Instagram Reel (${parsed.videoId}) · ${parsed.canonicalUrl}\n#reels #video #clipvault`,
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
