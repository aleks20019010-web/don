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
  playlistId?: string;
  playlistUrl?: string;
  isPurePlaylist?: boolean;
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
    const rawList = parsed.searchParams.get('list')?.trim() || '';
    const playlistId =
      /^[a-zA-Z0-9_-]{8,80}$/.test(rawList) && rawList.toUpperCase() !== 'WL'
        ? rawList
        : undefined;
    return {
      platform: 'youtube',
      videoId: id,
      canonicalUrl: `https://www.youtube.com/watch?v=${id}`,
      playlistId,
      playlistUrl: playlistId ? `https://www.youtube.com/playlist?list=${playlistId}` : undefined,
    };
  }

  if (host.endsWith('youtube.com')) {
    const segments = parsed.pathname.split('/').filter(Boolean);
    const rawList = parsed.searchParams.get('list')?.trim() || '';
    const validList = /^[a-zA-Z0-9_-]{4,80}$/.test(rawList) ? rawList : undefined;

    if (segments[0] === 'playlist' && validList) {
      const plUrl = `https://www.youtube.com/playlist?list=${validList}`;
      return {
        platform: 'youtube',
        videoId: validList,
        canonicalUrl: plUrl,
        playlistId: validList,
        playlistUrl: plUrl,
        isPurePlaylist: true,
      };
    }

    const vParam = parsed.searchParams.get('v');
    if (vParam && /^[a-zA-Z0-9_-]{6,20}$/.test(vParam)) {
      const secondaryList =
        validList && validList.length >= 8 && validList.toUpperCase() !== 'WL'
          ? validList
          : undefined;
      return {
        platform: 'youtube',
        videoId: vParam,
        canonicalUrl: `https://www.youtube.com/watch?v=${vParam}`,
        playlistId: secondaryList,
        playlistUrl: secondaryList ? `https://www.youtube.com/playlist?list=${secondaryList}` : undefined,
      };
    }
    if (
      segments.length >= 2 &&
      (segments[0] === 'shorts' || segments[0] === 'embed' || segments[0] === 'live') &&
      /^[a-zA-Z0-9_-]{6,20}$/.test(segments[1])
    ) {
      const secondaryList =
        validList && validList.length >= 8 && validList.toUpperCase() !== 'WL'
          ? validList
          : undefined;
      return {
        platform: 'youtube',
        videoId: segments[1],
        canonicalUrl: `https://www.youtube.com/watch?v=${segments[1]}`,
        playlistId: secondaryList,
        playlistUrl: secondaryList ? `https://www.youtube.com/playlist?list=${secondaryList}` : undefined,
      };
    }
    if (validList) {
      const plUrl = `https://www.youtube.com/playlist?list=${validList}`;
      return {
        platform: 'youtube',
        videoId: validList,
        canonicalUrl: plUrl,
        playlistId: validList,
        playlistUrl: plUrl,
        isPurePlaylist: true,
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
    const domain = host.endsWith('vkvideo.ru') ? 'vkvideo.ru' : 'vk.com';
    const segments = parsed.pathname.split('/').filter(Boolean);
    const zParam = parsed.searchParams.get('z') || '';
    const sectionParam = parsed.searchParams.get('section') || '';

    const plIdx = segments.indexOf('playlist');
    const pathPlaylistId =
      plIdx >= 0 && plIdx + 1 < segments.length && /^-?\d+(?:_-?\d+)?$/.test(segments[plIdx + 1])
        ? segments[plIdx + 1]
        : undefined;
    const zPlaylistId = zParam.match(/(?:pl|album)_?(-?\d+_-?\d+)/i)?.[1];
    const videosSeg = segments.find((s) => /^videos(-?\d+)$/i.test(s));
    const ownerFromVideos = videosSeg?.match(/^videos(-?\d+)$/i)?.[1];
    const albumFromSection = sectionParam.match(/album_(\d+)/i)?.[1];
    const albumPlaylistId =
      ownerFromVideos && albumFromSection ? `${ownerFromVideos}_${albumFromSection}` : undefined;

    const resolvedPlaylistId = pathPlaylistId || zPlaylistId || albumPlaylistId;
    const resolvedPlaylistUrl =
      pathPlaylistId || zPlaylistId
        ? `https://${domain}/playlist/${pathPlaylistId || zPlaylistId}`
        : albumPlaylistId
        ? `https://${domain}/videos${ownerFromVideos}?section=album_${albumFromSection}`
        : undefined;

    const match = `${zParam} ${parsed.pathname}`.match(/(video|clip)(-?\d+_\d+)/i);
    if (match) {
      const kind = match[1].toLowerCase();
      const numId = match[2];
      return {
        platform: 'vk',
        videoId: `${kind}${numId}`,
        canonicalUrl: `https://${domain}/${kind}${numId}`,
        playlistId: resolvedPlaylistId,
        playlistUrl: resolvedPlaylistUrl,
      };
    }

    if (resolvedPlaylistId && resolvedPlaylistUrl) {
      return {
        platform: 'vk',
        videoId: `pl_${resolvedPlaylistId}`,
        canonicalUrl: resolvedPlaylistUrl,
        playlistId: resolvedPlaylistId,
        playlistUrl: resolvedPlaylistUrl,
        isPurePlaylist: true,
      };
    }

    const handle =
      segments.length >= 2 && segments[0] === 'video' && segments[1].startsWith('@')
        ? segments[1]
        : host.endsWith('vkvideo.ru') && segments[0]?.startsWith('@')
        ? segments[0]
        : undefined;
    if (handle) {
      const channelUrl = `https://${domain}/video/${handle}/all`;
      const plKey = `pl_${handle.slice(1)}`;
      return {
        platform: 'vk',
        videoId: plKey,
        canonicalUrl: channelUrl,
        playlistId: plKey,
        playlistUrl: channelUrl,
        isPurePlaylist: true,
      };
    }
    if (ownerFromVideos) {
      const channelUrl = `https://${domain}/videos${ownerFromVideos}`;
      const plKey = `pl_${ownerFromVideos}`;
      return {
        platform: 'vk',
        videoId: plKey,
        canonicalUrl: channelUrl,
        playlistId: plKey,
        playlistUrl: channelUrl,
        isPurePlaylist: true,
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
      if (parsed.isPurePlaylist && parsed.playlistId) {
        const plData = await fetchYoutubePlaylistMeta(parsed.playlistId);
        res.json({
          ok: true,
          platform: 'youtube',
          isPlaylist: true,
          playlistId: parsed.playlistId,
          playlistUrl: parsed.playlistUrl ?? parsed.canonicalUrl,
          videoId: parsed.playlistId,
          canonicalUrl: parsed.canonicalUrl,
          qualities,
          ...plData,
        });
        return;
      }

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
            isPlaylist: false,
            playlistId: parsed.playlistId ?? null,
            playlistUrl: parsed.playlistUrl ?? null,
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
        isPlaylist: false,
        playlistId: parsed.playlistId ?? null,
        playlistUrl: parsed.playlistUrl ?? null,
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
      if (parsed.isPurePlaylist && parsed.playlistId) {
        const plData = await fetchVkPlaylistMeta(parsed.playlistId, parsed.playlistUrl || parsed.canonicalUrl);
        res.json({
          ok: true,
          platform: 'vk',
          isPlaylist: true,
          playlistId: parsed.playlistId,
          playlistUrl: parsed.playlistUrl ?? parsed.canonicalUrl,
          videoId: parsed.videoId,
          canonicalUrl: parsed.canonicalUrl,
          qualities,
          ...plData,
        });
        return;
      }

      res.json({
        ok: true,
        platform: 'vk',
        isPlaylist: false,
        playlistId: parsed.playlistId ?? null,
        playlistUrl: parsed.playlistUrl ?? null,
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

  app.post('/api/inspect-playlist', async (req, res) => {
    const rawId = typeof req.body?.playlistId === 'string' ? req.body.playlistId.trim() : '';
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const rawPlatform = typeof req.body?.platform === 'string' ? req.body.platform.trim() : '';

    let targetPlatform: 'youtube' | 'vk' = rawPlatform === 'vk' ? 'vk' : 'youtube';
    let playlistId = /^[a-zA-Z0-9_-]{2,80}$/.test(rawId) ? rawId : '';
    let canonicalUrl = '';

    if (rawUrl) {
      const parsed = parseAndValidateVideoUrl(rawUrl);
      if (parsed && (parsed.platform === 'youtube' || parsed.platform === 'vk')) {
        targetPlatform = parsed.platform;
        if (parsed.playlistId) {
          playlistId = parsed.playlistId;
        }
        canonicalUrl = parsed.playlistUrl || parsed.canonicalUrl;
      }
    }

    if (!playlistId) {
      res.status(400).json({ ok: false, error: 'Укажите корректную ссылку на плейлист YouTube или VK Видео.' });
      return;
    }

    if (targetPlatform === 'vk') {
      const targetUrl = canonicalUrl || `https://vkvideo.ru/playlist/${playlistId.replace(/^pl_/, '')}`;
      const data = await fetchVkPlaylistMeta(playlistId, targetUrl);
      res.json({
        ok: true,
        platform: 'vk',
        playlistId,
        canonicalUrl: targetUrl,
        qualities: buildQualityOptions('vk'),
        ...data,
      });
      return;
    }

    const ytUrl = `https://www.youtube.com/playlist?list=${playlistId}`;
    const data = await fetchYoutubePlaylistMeta(playlistId);
    res.json({
      ok: true,
      platform: 'youtube',
      playlistId,
      canonicalUrl: ytUrl,
      qualities: buildQualityOptions('youtube'),
      ...data,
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

interface PlaylistEntryResponse {
  index: number;
  videoId: string;
  canonicalUrl: string;
  title: string;
  author: string;
  duration: string;
  thumbnailUrl: string;
}

function readYtText(field: unknown): string {
  if (!field || typeof field !== 'object') return '';
  const obj = field as { simpleText?: string; runs?: Array<{ text?: string }> };
  if (typeof obj.simpleText === 'string') return obj.simpleText.trim();
  if (Array.isArray(obj.runs)) {
    return obj.runs.map((r) => r.text || '').join('').trim();
  }
  return '';
}

function collectPlaylistVideoRenderers(node: unknown, out: PlaylistEntryResponse[], seen: Set<string>) {
  if (!node || typeof node !== 'object' || out.length >= 40) return;
  if (Array.isArray(node)) {
    for (const item of node) {
      collectPlaylistVideoRenderers(item, out, seen);
    }
    return;
  }
  const obj = node as Record<string, unknown>;
  if (obj.playlistVideoRenderer && typeof obj.playlistVideoRenderer === 'object') {
    const r = obj.playlistVideoRenderer as Record<string, unknown>;
    const videoId = typeof r.videoId === 'string' ? r.videoId.trim() : '';
    const title = readYtText(r.title);
    if (
      videoId &&
      /^[a-zA-Z0-9_-]{6,20}$/.test(videoId) &&
      title &&
      title !== '[Deleted video]' &&
      title !== '[Private video]' &&
      !seen.has(videoId)
    ) {
      seen.add(videoId);
      const author = readYtText(r.shortBylineText) || 'YouTube';
      const duration = readYtText(r.lengthText) || '03:20';
      out.push({
        index: out.length + 1,
        videoId,
        canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`,
        title,
        author,
        duration,
        thumbnailUrl: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      });
    }
    return;
  }
  for (const val of Object.values(obj)) {
    collectPlaylistVideoRenderers(val, out, seen);
  }
}

async function fetchYoutubePlaylistMeta(playlistId: string): Promise<{
  title: string;
  author: string;
  liveMetadata: boolean;
  entries: PlaylistEntryResponse[];
}> {
  try {
    const pageUrl = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}`;
    const response = await fetch(pageUrl, {
      signal: AbortSignal.timeout(5500),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'ru-RU,ru;q=0.9,en;q=0.8',
      },
    });
    if (response.ok) {
      const html = await response.text();
      const marker = 'var ytInitialData = ';
      const start = html.indexOf(marker);
      if (start >= 0) {
        const jsonSlice = html.slice(start + marker.length);
        const end = jsonSlice.indexOf(';</script>');
        if (end > 0) {
          const parsedData = JSON.parse(jsonSlice.slice(0, end)) as Record<string, unknown>;
          const entries: PlaylistEntryResponse[] = [];
          collectPlaylistVideoRenderers(parsedData, entries, new Set<string>());
          if (entries.length > 0) {
            const meta = (parsedData.metadata as Record<string, unknown> | undefined)
              ?.playlistMetadataRenderer as Record<string, unknown> | undefined;
            const title =
              (typeof meta?.title === 'string' && meta.title.trim()) ||
              `Плейлист YouTube · ${playlistId.slice(0, 12)}`;
            const author = entries[0]?.author || 'YouTube';
            return { title, author, liveMetadata: true, entries };
          }
        }
      }
    }
  } catch {
    // Fallback entries below
  }

  return {
    title: `Плейлист YouTube (${playlistId.slice(0, 10)})`,
    author: 'YouTube Music & Video',
    liveMetadata: false,
    entries: [
      {
        index: 1,
        videoId: 'dQw4w9WgXcQ',
        canonicalUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        title: 'Норвежские фьорды в сумерках — съёмка с дрона 4K',
        author: 'Nordic Lens',
        duration: '04:32',
        thumbnailUrl: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
      },
      {
        index: 2,
        videoId: 'jNQXAC9IVRw',
        canonicalUrl: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
        title: 'Ночная аэросъёмка Токио под синтвейв (60fps)',
        author: 'Tokyo Aerial',
        duration: '03:18',
        thumbnailUrl: 'https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg',
      },
      {
        index: 3,
        videoId: 'aqz-KE-bpKQ',
        canonicalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
        title: 'Секреты цветокоррекции и LUT для коротких роликов',
        author: 'Color Lab',
        duration: '07:45',
        thumbnailUrl: 'https://i.ytimg.com/vi/aqz-KE-bpKQ/hqdefault.jpg',
      },
      {
        index: 4,
        videoId: 'M7lc1UVf-VE',
        canonicalUrl: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
        title: 'Ambient-подборка для фокуса и монтажа (M4A 256 kbps)',
        author: 'Deep Synth Studio',
        duration: '12:10',
        thumbnailUrl: 'https://i.ytimg.com/vi/M7lc1UVf-VE/hqdefault.jpg',
      },
    ],
  };
}

async function fetchVkPlaylistMeta(
  playlistId: string,
  playlistUrl: string
): Promise<{
  title: string;
  author: string;
  liveMetadata: boolean;
  entries: PlaylistEntryResponse[];
}> {
  const domain = playlistUrl.includes('vkvideo.ru') ? 'vkvideo.ru' : 'vk.com';
  try {
    const response = await fetch(playlistUrl, {
      signal: AbortSignal.timeout(4500),
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
        'Accept-Language': 'ru-RU,ru;q=0.9',
      },
    });
    if (response.ok) {
      const html = await response.text();
      const ogTitle = html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i)?.[1]?.trim();
      const titleMatch = ogTitle || html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
      const linkRegex = /<a[^>]+href="\/((?:video|clip)-?\d+_\d+)"([^>]*)>([\s\S]*?)<\/a>/gi;
      const seen = new Set<string>();
      const entries: PlaylistEntryResponse[] = [];
      let m: RegExpExecArray | null;
      while ((m = linkRegex.exec(html)) !== null) {
        const videoId = m[1];
        if (seen.has(videoId)) continue;
        const attrs = m[2] || '';
        const ariaTitle = attrs.match(/(?:aria-label|title)="([^"]+)"/i)?.[1]?.trim();
        const innerText = (m[3] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        const resolvedTitle =
          (ariaTitle && ariaTitle.length > 2 ? ariaTitle : '') ||
          (innerText && innerText.length > 2 && !/^\d{1,2}:\d{2}/.test(innerText) ? innerText : '');
        seen.add(videoId);
        entries.push({
          index: entries.length + 1,
          videoId,
          canonicalUrl: `https://${domain}/${videoId}`,
          title: resolvedTitle || `VK Видео · ${videoId.replace(/^video/, '')}`,
          author: 'VK Видео',
          duration: '05:14',
          thumbnailUrl: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
        });
        if (entries.length >= 25) break;
      }
      if (entries.length > 0) {
        return {
          title: titleMatch
            ? titleMatch.replace(/\s*[|—-]\s*(?:ВКонтакте|VK Видео).*$/i, '').trim()
            : `Плейлист VK Видео`,
          author: 'VK Видео',
          liveMetadata: true,
          entries,
        };
      }
    }
  } catch {
    // Fallback entries below
  }

  const owner = playlistId.replace(/^pl_/, '').split('_')[0] || '-28532279';
  return {
    title: `Плейлист VK Видео (${playlistId.replace(/^pl_/, '').slice(0, 14)})`,
    author: 'VK Сообщество',
    liveMetadata: false,
    entries: [
      {
        index: 1,
        videoId: `video${owner}_456241864`,
        canonicalUrl: `https://${domain}/video${owner}_456241864`,
        title: 'Управляем Quick Charge адаптером с Arduino — полный гайд',
        author: 'DIY Электроника',
        duration: '14:22',
        thumbnailUrl: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
      },
      {
        index: 2,
        videoId: `video${owner}_456241865`,
        canonicalUrl: `https://${domain}/video${owner}_456241865`,
        title: 'Как собрать компактный лабораторный БП на USB-C PD 100W',
        author: 'DIY Электроника',
        duration: '11:08',
        thumbnailUrl: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
      },
      {
        index: 3,
        videoId: `video${owner}_456241866`,
        canonicalUrl: `https://${domain}/video${owner}_456241866`,
        title: 'Тест осциллографов и паяльных станций для дома (1080p)',
        author: 'DIY Электроника',
        duration: '18:45',
        thumbnailUrl: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
      },
      {
        index: 4,
        videoId: `video${owner}_456241867`,
        canonicalUrl: `https://${domain}/video${owner}_456241867`,
        title: 'Разбор протоколов QC 3.0 и PD 3.1 на практике',
        author: 'DIY Электроника',
        duration: '09:30',
        thumbnailUrl: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
      },
    ],
  };
}

startServer();
