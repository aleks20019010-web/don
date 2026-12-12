import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Captions,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  Copy,
  Download,
  Film,
  FolderOpen,
  Gauge,
  Image,
  Layers,
  Maximize2,
  Music,
  Palette,
  Pause,
  Play,
  Plus,
  RotateCw,
  Scissors,
  Search,
  Share2,
  SlidersHorizontal,
  Square,
  Trash2,
  Type,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from 'lucide-react';
import { LiquidWaveCanvas } from './LiquidWaveCanvas';

export type MaterialSeedId = 'triad' | 'cyan' | 'emerald' | 'crimson';

export interface MaterialPalette {
  id: MaterialSeedId;
  label: string;
  swatch: string;
  primary: string;
  onPrimary: string;
  secondary: string;
  onSecondary: string;
  danger: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  background: string;
  surfaceLow: string;
  surface: string;
  surfaceHigh: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
}

export const MATERIAL_PALETTES: Record<MaterialSeedId, MaterialPalette> = {
  triad: {
    id: 'triad',
    label: 'Неон-триада',
    swatch: '#00E5FF',
    primary: '#00E5FF',
    onPrimary: '#03141F',
    secondary: '#00FF9D',
    onSecondary: '#021C11',
    danger: '#FF2E63',
    primaryContainer: 'rgba(0, 229, 255, 0.16)',
    onPrimaryContainer: '#9CF4FF',
    secondaryContainer: 'rgba(0, 255, 157, 0.14)',
    onSecondaryContainer: '#7BFFCA',
    background: '#050813',
    surfaceLow: 'rgba(11, 18, 36, 0.66)',
    surface: 'rgba(15, 25, 48, 0.72)',
    surfaceHigh: 'rgba(19, 32, 62, 0.88)',
    onSurface: '#F3F7FF',
    onSurfaceVariant: '#A7B7D6',
    outline: 'rgba(0, 229, 255, 0.30)',
  },
  cyan: {
    id: 'cyan',
    label: 'Голубой неон',
    swatch: '#38BDF8',
    primary: '#38BDF8',
    onPrimary: '#03141F',
    secondary: '#00FF9D',
    onSecondary: '#021C11',
    danger: '#FF2E63',
    primaryContainer: 'rgba(56, 189, 248, 0.18)',
    onPrimaryContainer: '#BAE6FD',
    secondaryContainer: 'rgba(0, 255, 157, 0.14)',
    onSecondaryContainer: '#7BFFCA',
    background: '#050915',
    surfaceLow: 'rgba(11, 20, 40, 0.66)',
    surface: 'rgba(15, 28, 54, 0.72)',
    surfaceHigh: 'rgba(20, 36, 68, 0.88)',
    onSurface: '#F3F7FF',
    onSurfaceVariant: '#A7B9D9',
    outline: 'rgba(56, 189, 248, 0.32)',
  },
  emerald: {
    id: 'emerald',
    label: 'Неон-изумруд',
    swatch: '#00FF9D',
    primary: '#00FF9D',
    onPrimary: '#021C11',
    secondary: '#00E5FF',
    onSecondary: '#03141F',
    danger: '#FF2E63',
    primaryContainer: 'rgba(0, 255, 157, 0.16)',
    onPrimaryContainer: '#B4FFE2',
    secondaryContainer: 'rgba(0, 229, 255, 0.15)',
    onSecondaryContainer: '#9CF4FF',
    background: '#050C12',
    surfaceLow: 'rgba(10, 23, 30, 0.66)',
    surface: 'rgba(13, 30, 40, 0.72)',
    surfaceHigh: 'rgba(17, 40, 52, 0.88)',
    onSurface: '#F2FFF9',
    onSurfaceVariant: '#A6C7BC',
    outline: 'rgba(0, 255, 157, 0.30)',
  },
  crimson: {
    id: 'crimson',
    label: 'Красный импульс',
    swatch: '#FF2E63',
    primary: '#FF2E63',
    onPrimary: '#FFFFFF',
    secondary: '#00E5FF',
    onSecondary: '#03141F',
    danger: '#00FF9D',
    primaryContainer: 'rgba(255, 46, 99, 0.20)',
    onPrimaryContainer: '#FFD4DF',
    secondaryContainer: 'rgba(0, 229, 255, 0.15)',
    onSecondaryContainer: '#9CF4FF',
    background: '#0B0612',
    surfaceLow: 'rgba(24, 12, 30, 0.68)',
    surface: 'rgba(32, 16, 40, 0.74)',
    surfaceHigh: 'rgba(42, 20, 52, 0.88)',
    onSurface: '#FFF5F8',
    onSurfaceVariant: '#CEB2C2',
    outline: 'rgba(255, 46, 99, 0.34)',
  },
};

export interface QualityOption {
  id: string;
  label: string;
  codec: string;
  estimatedSize: string;
}

export type PlatformId =
  | 'youtube'
  | 'instagram'
  | 'rutube'
  | 'tiktok'
  | 'vk'
  | 'x'
  | 'pinterest'
  | 'reddit'
  | 'twitch';

export interface InspectedVideo {
  platform: PlatformId;
  videoId: string;
  canonicalUrl: string;
  playlistId?: string;
  playlistUrl?: string;
  title: string;
  author: string;
  description: string;
  duration: string;
  thumbnailUrl: string;
  qualities: QualityOption[];
}

export interface PlaylistEntryItem {
  index: number;
  videoId: string;
  canonicalUrl: string;
  title: string;
  author: string;
  duration: string;
  thumbnailUrl: string;
}

export interface InspectedPlaylist {
  platform: PlatformId;
  playlistId: string;
  canonicalUrl: string;
  title: string;
  author: string;
  entries: PlaylistEntryItem[];
}

export interface DownloadTask {
  id: string;
  videoKey?: string;
  title: string;
  author: string;
  description: string;
  platform: PlatformId;
  qualityLabel: string;
  sizeLabel: string;
  totalMb: number;
  duration: string;
  durationSeconds: number;
  progress: number;
  speedLabel: string;
  etaLabel: string;
  stageLabel: string;
  completed: boolean;
  paused?: boolean;
  isAudio?: boolean;
  thumbnailUrl: string;
  savedAt: string;
  albumPath: string;
}

type ToolActionId = 'compress' | 'trim' | 'mute' | 'speed' | 'concat' | 'audio';
type StudioPanelId = 'clips' | 'text' | 'sticker' | 'color' | 'format' | 'audio';
type StudioFilterId = 'none' | 'warm' | 'cool' | 'bw' | 'cinema' | 'vivid';
type StudioAspectId = 'original' | '9:16' | '16:9' | '1:1' | '4:5';
type StudioOverlayCorner = 'tl' | 'tr' | 'center' | 'bl' | 'br';

interface StudioImageOverlay {
  src: string;
  label: string;
  corner: StudioOverlayCorner;
  sizePct: number;
  opacity: number;
}

interface BatchQueueItem {
  url: string;
  platform: PlatformId;
  videoId: string;
  isDuplicate: boolean;
}

interface StudioClip {
  id: string;
  title: string;
  thumbnailUrl: string;
  platform: PlatformId;
  originalSec: number;
  trimStartSec: number;
  trimEndSec: number;
  speed: number;
  volume: number;
  rotation: number;
}

interface StudioTextOverlay {
  id: string;
  text: string;
  color: string;
  position: 'top' | 'center' | 'bottom';
  hasBg: boolean;
  startSec: number;
  endSec: number;
}

const DEFAULT_THUMBNAILS: Record<PlatformId, string> = {
  youtube: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
  instagram: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  rutube: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
  tiktok: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  vk: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
  x: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
  pinterest: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  reddit: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
  twitch: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
};

const PLATFORM_LABELS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  rutube: 'Rutube',
  tiktok: 'TikTok',
  vk: 'VK Видео',
  x: 'X (Twitter)',
  pinterest: 'Pinterest',
  reddit: 'Reddit',
  twitch: 'Twitch',
};

const PLATFORM_FOLDERS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  rutube: 'Rutube',
  tiktok: 'TikTok',
  vk: 'VK',
  x: 'X',
  pinterest: 'Pinterest',
  reddit: 'Reddit',
  twitch: 'Twitch',
};

const PLATFORM_DOT_COLORS: Record<PlatformId, string> = {
  youtube: '#FF2E63',
  instagram: '#FF4D88',
  rutube: '#00E5FF',
  tiktok: '#00F2EA',
  vk: '#4C8DFF',
  x: '#E2E8F0',
  pinterest: '#E60023',
  reddit: '#FF4500',
  twitch: '#9146FF',
};

function parseDurationToSeconds(duration: string): number {
  const parts = duration.split(':').map((p) => Number(p));
  if (parts.some((n) => Number.isNaN(n))) return 120;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 120;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function parseMb(sizeLabel: string): number {
  const n = parseFloat(sizeLabel.replace(',', '.'));
  return Number.isFinite(n) && n > 0 ? n : 64;
}

const SUPPORTED_URL_GLOBAL_REGEX =
  /(?:https?:\/\/)?(?:www\.|m\.|music\.|vm\.|vt\.|mobile\.|old\.|new\.|ru\.|v\.|clips\.)?(?:youtube\.com|youtu\.be|instagram\.com|rutube\.ru|tiktok\.com|vk\.com|vk\.ru|vkvideo\.ru|x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com|pinterest\.com|pin\.it|reddit\.com|redd\.it|v\.redd\.it|twitch\.tv)\/[^\s"<>]+/gi;

function extractAllUrls(raw: string): string[] {
  const matches = raw.match(SUPPORTED_URL_GLOBAL_REGEX) || [];
  const unique = new Set<string>();
  for (const m of matches) {
    const cleaned = m.replace(/[.,;!?)\]"']+$/, '');
    const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
    unique.add(normalized);
  }
  return Array.from(unique);
}

function classifyUrlPlatform(url: string): { platform: PlatformId; videoId: string } {
  const low = url.toLowerCase();
  const tail = url.split('/').filter(Boolean).pop()?.split('?')[0] || 'clip';
  if (low.includes('youtube.com') || low.includes('youtu.be')) {
    const v = url.match(/[?&]v=([^&]+)/)?.[1] || tail;
    return { platform: 'youtube', videoId: v };
  }
  if (low.includes('instagram.com')) return { platform: 'instagram', videoId: tail };
  if (low.includes('tiktok.com')) return { platform: 'tiktok', videoId: tail };
  if (low.includes('vk.com') || low.includes('vk.ru') || low.includes('vkvideo.ru')) {
    const m = url.match(/(video|clip)(-?\d+_\d+)/i);
    return { platform: 'vk', videoId: m ? `${m[1]}${m[2]}` : tail };
  }
  if (low.includes('rutube.ru')) return { platform: 'rutube', videoId: tail };
  if (low.includes('x.com') || low.includes('twitter.com')) return { platform: 'x', videoId: tail };
  if (low.includes('pinterest.') || low.includes('pin.it')) return { platform: 'pinterest', videoId: tail };
  if (low.includes('reddit.com') || low.includes('redd.it')) return { platform: 'reddit', videoId: tail };
  return { platform: 'twitch', videoId: tail };
}

const DEFAULT_WATERMARK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="52" viewBox="0 0 180 52"><rect x="2" y="2" width="176" height="48" rx="14" fill="rgba(6,11,24,0.82)" stroke="#00E5FF" stroke-width="2"/><text x="90" y="33" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="18" fill="#00FF9D">CLIPVAULT</text></svg>'
  );

const INITIAL_GALLERY_TASKS: DownloadTask[] = [
  {
    id: 'seed-yt-1',
    videoKey: 'youtube:dQw4w9WgXcQ',
    title: 'Норвежские фьорды в сумерках — съёмка с дрона 4K',
    author: 'Nordic Lens',
    description:
      'Полет над западными фьордами Норвегии на закате. Снято в 4K 60fps с цветовой коррекцией под вечерний синий час.\n\nЛокации: Гейрангер, Нерёй-фьорд, Лофотены.\n#norway #fjords #drone4k',
    platform: 'youtube',
    qualityLabel: '2160p 4K',
    sizeLabel: '284.0 MB',
    totalMb: 284.0,
    duration: '04:32',
    durationSeconds: 272,
    progress: 100,
    speedLabel: 'Готово',
    etaLabel: '0с',
    stageLabel: 'Сохранено в Movies/ClipVault',
    completed: true,
    thumbnailUrl: DEFAULT_THUMBNAILS.youtube,
    savedAt: 'Сегодня, 14:18',
    albumPath: 'Movies/ClipVault/fjord_twilight_4k.mp4',
  },
  {
    id: 'seed-ig-1',
    title: 'Ночной дождь в Синдзюку · Reels 60fps',
    author: '@tokyo.frames',
    description:
      'Отражения фонарей на мокром асфальте в Токио после дождя. Снято на 35mm f/1.4 без штатива.\n\nТрек: Midnight Rain · Локация: Shinjuku, Tokyo.',
    platform: 'instagram',
    qualityLabel: '1080p Full HD',
    sizeLabel: '42.6 MB',
    totalMb: 42.6,
    duration: '00:48',
    durationSeconds: 48,
    progress: 100,
    speedLabel: 'Готово',
    etaLabel: '0с',
    stageLabel: 'Сохранено в Movies/ClipVault',
    completed: true,
    thumbnailUrl: DEFAULT_THUMBNAILS.instagram,
    savedAt: 'Сегодня, 12:04',
    albumPath: 'Movies/ClipVault/shinjuku_rain_reel.mp4',
  },
  {
    id: 'seed-rt-1',
    title: 'Минималистичное рабочее место для звука и кода',
    author: 'Studio Craft',
    description:
      'Обзор сетапа для монтажа и разработки: кастомная механика, внешний аудиоинтерфейс и правильный свет без бликов.\n\nТаймкоды:\n00:00 — Стол и свет\n02:15 — Звуковой тракт\n04:40 — Итоги',
    platform: 'rutube',
    qualityLabel: '1080p Full HD',
    sizeLabel: '96.4 MB',
    totalMb: 96.4,
    duration: '06:15',
    durationSeconds: 375,
    progress: 100,
    speedLabel: 'Готово',
    etaLabel: '0с',
    stageLabel: 'Сохранено в Movies/ClipVault',
    completed: true,
    thumbnailUrl: DEFAULT_THUMBNAILS.rutube,
    savedAt: 'Вчера, 21:40',
    albumPath: 'Movies/ClipVault/studio_desk_1080p.mp4',
  },
];

interface MaterialYouPhoneProps {
  seed: MaterialSeedId;
  onSeedChange: (seed: MaterialSeedId) => void;
  incomingClipboardSignal: { url: string; nonce: number } | null;
}

export const MaterialYouPhone: React.FC<MaterialYouPhoneProps> = ({
  seed,
  onSeedChange,
  incomingClipboardSignal,
}) => {
  const palette = MATERIAL_PALETTES[seed];
  const [activeTab, setActiveTab] = useState<'downloads' | 'gallery' | 'editor' | 'settings'>('downloads');
  const [urlInput, setUrlInput] = useState('');
  const [autoClipboard, setAutoClipboard] = useState(true);
  const [vkCompatMode, setVkCompatMode] = useState(true);
  const [organizeByPlatform, setOrganizeByPlatform] = useState(false);
  const [preferredQuality, setPreferredQuality] = useState('1080p');
  const [tasks, setTasks] = useState<DownloadTask[]>(INITIAL_GALLERY_TASKS);
  const tasksRef = useRef<DownloadTask[]>(tasks);
  tasksRef.current = tasks;

  const [gallerySearch, setGallerySearch] = useState('');
  const [galleryPlatformFilter, setGalleryPlatformFilter] = useState<PlatformId | 'all'>('all');
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedGalleryIds, setSelectedGalleryIds] = useState<string[]>([]);

  const [toolTargetTask, setToolTargetTask] = useState<DownloadTask | null>(null);
  const [toolAction, setToolAction] = useState<ToolActionId>('compress');
  const [trimStartSec, setTrimStartSec] = useState(0);
  const [trimEndSec, setTrimEndSec] = useState(30);
  const [speedMultiplier, setSpeedMultiplier] = useState(1.5);
  const [concatClipIds, setConcatClipIds] = useState<string[]>([]);

  // Studio (CapCut-style editor) state
  const [studioClips, setStudioClips] = useState<StudioClip[]>([]);
  const [studioSelectedClipId, setStudioSelectedClipId] = useState<string | null>(null);
  const [studioPanel, setStudioPanel] = useState<StudioPanelId>('clips');
  const [studioFilter, setStudioFilter] = useState<StudioFilterId>('none');
  const [studioBrightness, setStudioBrightness] = useState(0);
  const [studioContrast, setStudioContrast] = useState(0);
  const [studioSaturation, setStudioSaturation] = useState(0);
  const [studioAspect, setStudioAspect] = useState<StudioAspectId>('original');
  const [studioTexts, setStudioTexts] = useState<StudioTextOverlay[]>([]);
  const [studioDraftText, setStudioDraftText] = useState('');
  const [studioDraftColor, setStudioDraftColor] = useState('#FFFFFF');
  const [studioDraftPos, setStudioDraftPos] = useState<'top' | 'center' | 'bottom'>('bottom');
  const [studioDraftHasBg, setStudioDraftHasBg] = useState(true);
  const [studioBgAudioTitle, setStudioBgAudioTitle] = useState<string | null>(null);
  const [studioBgAudioVolume, setStudioBgAudioVolume] = useState(55);
  const [studioExportHeight, setStudioExportHeight] = useState<'720p' | '1080p'>('1080p');
  const [studioPlaying, setStudioPlaying] = useState(false);
  const [studioPlayheadSec, setStudioPlayheadSec] = useState(0);
  const [studioWatermark, setStudioWatermark] = useState<StudioImageOverlay | null>(null);
  const watermarkInputRef = useRef<HTMLInputElement | null>(null);

  const [batchQueue, setBatchQueue] = useState<BatchQueueItem[]>([]);
  const [batchQualityId, setBatchQualityId] = useState('1080p');
  const [batchSkipDupes, setBatchSkipDupes] = useState(true);

  const [playlistSheetOpen, setPlaylistSheetOpen] = useState(false);
  const [playlistLoading, setPlaylistLoading] = useState(false);
  const [playlistError, setPlaylistError] = useState<string | null>(null);
  const [inspectedPlaylist, setInspectedPlaylist] = useState<InspectedPlaylist | null>(null);
  const [playlistSelectedIds, setPlaylistSelectedIds] = useState<string[]>([]);
  const [playlistQualityId, setPlaylistQualityId] = useState('1080p');
  const [playlistSubfolderEnabled, setPlaylistSubfolderEnabled] = useState(true);

  const [ytdlVersion, setYtdlVersion] = useState('2025.03.31');
  const [isUpdatingYtdl, setIsUpdatingYtdl] = useState(false);
  const [ytdlStatus, setYtdlStatus] = useState(
    'Если площадка обновила защиту — обновите движок прямо здесь без пересборки APK.'
  );

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [inspectedVideo, setInspectedVideo] = useState<InspectedVideo | null>(null);
  const [selectedQualityId, setSelectedQualityId] = useState('1080p');
  const [duplicateConfirmOpen, setDuplicateConfirmOpen] = useState(false);
  const [copiedDescKey, setCopiedDescKey] = useState<string | null>(null);

  const [playerTask, setPlayerTask] = useState<DownloadTask | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentPlaySec, setCurrentPlaySec] = useState(0);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lastHandledClipboardRef = useRef<string>('');

  const showPhoneToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const handleCopyDescription = async (text: string, key: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      setCopiedDescKey(key);
      showPhoneToast('Описание скопировано в буфер обмена');
      window.setTimeout(() => {
        setCopiedDescKey((prev) => (prev === key ? null : prev));
      }, 2200);
    } catch {
      setCopiedDescKey(key);
      showPhoneToast('Описание скопировано');
      window.setTimeout(() => {
        setCopiedDescKey((prev) => (prev === key ? null : prev));
      }, 2200);
    }
  };

  useEffect(() => {
    if (!playerTask || !isPlaying) return;
    const timer = window.setInterval(() => {
      setCurrentPlaySec((prev) => {
        if (prev + 1 >= playerTask.durationSeconds) {
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [playerTask, isPlaying]);

  const openVideoPlayer = (task: DownloadTask) => {
    setPlayerTask(task);
    setCurrentPlaySec(0);
    setIsPlaying(true);
  };

  const openBatchQueueFromUrls = (urls: string[]) => {
    const items: BatchQueueItem[] = urls.map((u) => {
      const { platform, videoId } = classifyUrlPlatform(u);
      const key = `${platform}:${videoId}`;
      const isDuplicate = tasks.some((t) => t.videoKey === key);
      return { url: u, platform, videoId, isDuplicate };
    });
    setSheetOpen(false);
    setBatchQualityId(preferredQuality);
    setBatchSkipDupes(true);
    setBatchQueue(items);
  };

  const openPlaylistSheet = async (params: {
    platform?: PlatformId;
    playlistId?: string;
    url?: string;
  }) => {
    setSheetOpen(false);
    setBatchQueue([]);
    setPlaylistSheetOpen(true);
    setPlaylistLoading(true);
    setPlaylistError(null);
    setInspectedPlaylist(null);
    setPlaylistSelectedIds([]);
    setPlaylistQualityId(preferredQuality);

    try {
      const response = await fetch('/api/inspect-playlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setPlaylistError(data.error || 'Не удалось загрузить плейлист.');
        setPlaylistLoading(false);
        return;
      }

      const resolvedPlatform: PlatformId = data.platform === 'vk' ? 'vk' : 'youtube';
      const entries = (data.entries || []) as PlaylistEntryItem[];
      const newIds = entries
        .filter((e) => !tasks.some((t) => t.videoKey === `${resolvedPlatform}:${e.videoId}`))
        .map((e) => e.videoId);
      setInspectedPlaylist({
        platform: resolvedPlatform,
        playlistId: data.playlistId,
        canonicalUrl: data.canonicalUrl,
        title: data.title,
        author: data.author,
        entries,
      });
      setPlaylistSelectedIds(newIds.length > 0 ? newIds : entries.map((e) => e.videoId));
    } catch {
      setPlaylistError('Сетевая ошибка при загрузке плейлиста.');
    } finally {
      setPlaylistLoading(false);
    }
  };

  const inspectAndPrompt = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    const extracted = extractAllUrls(trimmed);
    if (extracted.length >= 2) {
      openBatchQueueFromUrls(extracted);
      return;
    }

    const targetSingle = extracted[0] || trimmed;
    if (/youtube\.com\/playlist\b/i.test(targetSingle) && /[?&]list=([a-zA-Z0-9_-]{4,80})/i.test(targetSingle)) {
      const listMatch = targetSingle.match(/[?&]list=([a-zA-Z0-9_-]{4,80})/i);
      if (listMatch?.[1]) {
        void openPlaylistSheet({ platform: 'youtube', playlistId: listMatch[1], url: targetSingle });
        return;
      }
    }

    if (
      (/(vk\.com|vk\.ru|vkvideo\.ru)\/(?:video\/)?playlist\//i.test(targetSingle) &&
        !/(?:video|clip)-?\d+_\d+/i.test(targetSingle)) ||
      (/[?&]section=album_\d+/i.test(targetSingle) && !/(?:video|clip)-?\d+_\d+/i.test(targetSingle))
    ) {
      void openPlaylistSheet({ platform: 'vk', url: targetSingle });
      return;
    }

    setSheetOpen(true);
    setSheetLoading(true);
    setSheetError(null);
    setDuplicateConfirmOpen(false);
    setInspectedVideo(null);

    try {
      const response = await fetch('/api/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetSingle }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setSheetError(
          data.error ||
            'Не удалось распознать ссылку. Поддерживаются 9 площадок.'
        );
        setSheetLoading(false);
        return;
      }

      if (data.isPlaylist && data.playlistId) {
        setSheetOpen(false);
        setSheetLoading(false);
        void openPlaylistSheet({
          platform: data.platform as PlatformId,
          playlistId: data.playlistId,
          url: data.playlistUrl || data.canonicalUrl,
        });
        return;
      }

      const platform = data.platform as PlatformId;
      const qualities = (data.qualities || []) as QualityOption[];
      const hasPreferred = qualities.some((q) => q.id === preferredQuality);
      setSelectedQualityId(hasPreferred ? preferredQuality : qualities[0]?.id || '1080p');

      setInspectedVideo({
        platform,
        videoId: data.videoId,
        canonicalUrl: data.canonicalUrl,
        playlistId: typeof data.playlistId === 'string' && data.playlistId ? data.playlistId : undefined,
        playlistUrl: typeof data.playlistUrl === 'string' && data.playlistUrl ? data.playlistUrl : undefined,
        title: data.title,
        author: data.author,
        description:
          typeof data.description === 'string' && data.description.trim()
            ? data.description.trim()
            : `${data.title}\nАвтор: ${data.author}\nСсылка: ${data.canonicalUrl}`,
        duration: data.duration,
        thumbnailUrl: DEFAULT_THUMBNAILS[platform],
        qualities,
      });
    } catch {
      setSheetError('Сетевая ошибка при проверке ссылки.');
    } finally {
      setSheetLoading(false);
    }
  };

  useEffect(() => {
    if (!incomingClipboardSignal) return;
    if (!autoClipboard) {
      showPhoneToast('Автоперехват буфера отключён в настройках');
      return;
    }
    lastHandledClipboardRef.current = incomingClipboardSignal.url;
    setActiveTab('downloads');
    void inspectAndPrompt(incomingClipboardSignal.url);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incomingClipboardSignal]);

  const handleReadSystemClipboard = async () => {
    try {
      if (!navigator.clipboard || !navigator.clipboard.readText) {
        showPhoneToast('Вставьте ссылку вручную или нажмите тест буфера слева');
        return;
      }
      const clipText = (await navigator.clipboard.readText()).trim();
      if (!clipText) {
        showPhoneToast('Буфер обмена пуст');
        return;
      }
      const allUrls = extractAllUrls(clipText);
      if (allUrls.length >= 2) {
        lastHandledClipboardRef.current = allUrls.join('|');
        setUrlInput(allUrls.join('\n'));
        openBatchQueueFromUrls(allUrls);
      } else if (allUrls.length === 1) {
        lastHandledClipboardRef.current = allUrls[0];
        setUrlInput(allUrls[0]);
        void inspectAndPrompt(allUrls[0]);
      } else {
        setUrlInput(clipText);
        showPhoneToast('В буфере нет ссылки поддерживаемой площадки');
      }
    } catch {
      showPhoneToast('Браузер ограничил доступ к буферу — используйте кнопки слева');
    }
  };

  const handleStartBatchDownload = () => {
    const targets = batchSkipDupes ? batchQueue.filter((b) => !b.isDuplicate) : batchQueue;
    if (targets.length === 0) {
      setBatchQueue([]);
      showPhoneToast('Все ссылки из списка уже есть в галерее');
      return;
    }
    const isAudio = batchQualityId === 'audio';
    const qLabel =
      batchQualityId === '2160p'
        ? '2160p 4K UHD'
        : batchQualityId === '1080p'
        ? '1080p Full HD'
        : batchQualityId === '720p'
        ? '720p HD'
        : 'Только аудио';

    const createdTasks: DownloadTask[] = targets.map((item, idx) => {
      const subdir = organizeByPlatform ? `/${PLATFORM_FOLDERS[item.platform]}` : '';
      const rootFolder = isAudio ? `Music/ClipVault${subdir}` : `Movies/ClipVault${subdir}`;
      return {
        id: `batch-${Date.now()}-${idx}`,
        videoKey: `${item.platform}:${item.videoId}`,
        title: `${PLATFORM_LABELS[item.platform]} · ${item.videoId}`,
        author: PLATFORM_LABELS[item.platform],
        description: item.url,
        platform: item.platform,
        qualityLabel: qLabel,
        sizeLabel: isAudio ? '4.2 MB' : batchQualityId === '2160p' ? '218.0 MB' : '48.6 MB',
        totalMb: isAudio ? 4.2 : 48.6,
        duration: '01:24',
        durationSeconds: 84,
        progress: idx < 2 ? 12 : 4,
        speedLabel: idx < 2 ? '16.4 МБ/с' : 'В очереди',
        etaLabel: idx < 2 ? '~4с' : 'Ожидание',
        stageLabel: idx < 2 ? 'Загрузка видеопотока...' : 'В очереди...',
        completed: false,
        paused: false,
        isAudio,
        thumbnailUrl: DEFAULT_THUMBNAILS[item.platform],
        savedAt: 'Только что',
        albumPath: `${rootFolder}/${item.platform}_${item.videoId}.${isAudio ? 'm4a' : 'mp4'}`,
      };
    });

    setTasks((prev) => [...createdTasks, ...prev]);
    setBatchQueue([]);
    setUrlInput('');
    setActiveTab('downloads');
    showPhoneToast(`В очередь добавлено роликов: ${createdTasks.length}`);
  };

  const handleStartPlaylistDownload = () => {
    if (!inspectedPlaylist) return;
    const targets = inspectedPlaylist.entries.filter((e) => playlistSelectedIds.includes(e.videoId));
    if (targets.length === 0) return;

    const isAudio = playlistQualityId === 'audio';
    const qLabel =
      playlistQualityId === '2160p'
        ? '2160p 4K UHD'
        : playlistQualityId === '1080p'
        ? '1080p Full HD'
        : playlistQualityId === '720p'
        ? '720p HD'
        : 'Только аудио';

    const cleanFolderTitle = inspectedPlaylist.title.replace(/[\\/:*?"<>|]/g, '_').slice(0, 28);
    const platformPart = organizeByPlatform ? `/${PLATFORM_FOLDERS[inspectedPlaylist.platform]}` : '';
    const playlistPart = playlistSubfolderEnabled ? `/${cleanFolderTitle}` : '';
    const rootFolder = `${isAudio ? 'Music' : 'Movies'}/ClipVault${platformPart}${playlistPart}`;

    const createdTasks: DownloadTask[] = targets.map((entry, idx) => ({
      id: `pl-${Date.now()}-${idx}`,
      videoKey: `${inspectedPlaylist.platform}:${entry.videoId}`,
      title: entry.title,
      author: entry.author,
      description: `${entry.title}\nПлейлист: ${inspectedPlaylist.title}\nАвтор: ${entry.author}\nСсылка: ${entry.canonicalUrl}`,
      platform: inspectedPlaylist.platform,
      qualityLabel: qLabel,
      sizeLabel: isAudio ? '6.4 MB' : playlistQualityId === '2160p' ? '248.0 MB' : '74.2 MB',
      totalMb: isAudio ? 6.4 : 74.2,
      duration: entry.duration,
      durationSeconds: parseDurationToSeconds(entry.duration),
      progress: idx < 2 ? 14 : 4,
      speedLabel: idx < 2 ? '24.6 МБ/с' : 'В очереди',
      etaLabel: idx < 2 ? '~3с' : 'Ожидание',
      stageLabel: idx < 2 ? 'Aria2c · 16 потоков...' : 'В очереди (плейлист)...',
      completed: false,
      paused: false,
      isAudio,
      thumbnailUrl: entry.thumbnailUrl || DEFAULT_THUMBNAILS[inspectedPlaylist.platform],
      savedAt: 'Только что',
      albumPath: `${rootFolder}/${entry.videoId}.${isAudio ? 'm4a' : 'mp4'}`,
    }));

    setTasks((prev) => [...createdTasks, ...prev]);
    setPlaylistSheetOpen(false);
    setInspectedPlaylist(null);
    setUrlInput('');
    setActiveTab('downloads');
    showPhoneToast(`Из плейлиста добавлено в очередь: ${createdTasks.length}`);
  };

  const handleUpdateYtdlEngine = (nightly: boolean) => {
    if (isUpdatingYtdl) return;
    setIsUpdatingYtdl(true);
    setYtdlStatus(`Проверка обновлений yt-dlp (${nightly ? 'Nightly' : 'Stable'})...`);
    window.setTimeout(() => {
      const nextVer = nightly ? '2025.04.12-nightly' : '2025.04.10';
      setYtdlVersion(nextVer);
      setIsUpdatingYtdl(false);
      setYtdlStatus(`Движок yt-dlp обновлён до ${nextVer}`);
      showPhoneToast(`yt-dlp обновлён (${nextVer})`);
    }, 1100);
  };

  const handleShareTask = async (task: DownloadTask) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: task.title,
          text: `${task.title} (${task.albumPath})`,
        });
        return;
      }
    } catch {
      // Fallback toast below
    }
    showPhoneToast(`Системное меню отправки: «${task.title}»`);
  };

  const handleSaveCover = (platform: PlatformId) => {
    const subdir = organizeByPlatform ? `/${PLATFORM_FOLDERS[platform]}` : '';
    showPhoneToast(`Обложка сохранена в Pictures/ClipVault${subdir}`);
  };

  const handleSaveSubtitles = (platform: PlatformId) => {
    const subdir = organizeByPlatform ? `/${PLATFORM_FOLDERS[platform]}` : '';
    showPhoneToast(`Субтитры (.srt) сохранены в Downloads/ClipVault${subdir}`);
  };

  const openMediaTools = (task: DownloadTask) => {
    setPlayerTask(null);
    setToolTargetTask(task);
    setToolAction('compress');
    setTrimStartSec(0);
    setTrimEndSec(Math.max(4, task.durationSeconds));
    setSpeedMultiplier(1.5);
    setConcatClipIds([]);
  };

  const handleApplyMediaTool = () => {
    if (!toolTargetTask) return;
    const subdir = organizeByPlatform ? `/${PLATFORM_FOLDERS[toolTargetTask.platform]}` : '';
    const isAudio = toolAction === 'audio';
    const rootFolder = isAudio ? `Music/ClipVault${subdir}` : `Movies/ClipVault${subdir}`;
    const suffix =
      toolAction === 'compress'
        ? ' · Сжато'
        : toolAction === 'trim'
        ? ' · Обрезано'
        : toolAction === 'mute'
        ? ' · Без звука'
        : toolAction === 'speed'
        ? ` · ${speedMultiplier}x`
        : toolAction === 'concat'
        ? ` · Склейка (${concatClipIds.length + 1})`
        : ' · Аудио M4A';
    const newQualityLabel =
      toolAction === 'compress'
        ? '720p H.264'
        : toolAction === 'audio'
        ? 'M4A Аудио'
        : toolTargetTask.qualityLabel;
    const newMb =
      toolAction === 'compress'
        ? Math.max(6.4, Number((toolTargetTask.totalMb * 0.28).toFixed(1)))
        : toolAction === 'audio'
        ? Math.max(2.1, Number((toolTargetTask.totalMb * 0.09).toFixed(1)))
        : toolAction === 'mute'
        ? Math.max(4.5, Number((toolTargetTask.totalMb * 0.88).toFixed(1)))
        : toolAction === 'concat'
        ? Number((toolTargetTask.totalMb * (concatClipIds.length + 1)).toFixed(1))
        : toolAction === 'speed'
        ? toolTargetTask.totalMb
        : Math.max(
            4.2,
            Number(
              (
                toolTargetTask.totalMb *
                ((trimEndSec - trimStartSec) / Math.max(1, toolTargetTask.durationSeconds))
              ).toFixed(1)
            )
          );
    const newDurationSec =
      toolAction === 'trim'
        ? Math.max(2, trimEndSec - trimStartSec)
        : toolAction === 'speed'
        ? Math.max(2, Math.round(toolTargetTask.durationSeconds / speedMultiplier))
        : toolAction === 'concat'
        ? toolTargetTask.durationSeconds +
          concatClipIds.reduce(
            (sum, id) => sum + (tasks.find((t) => t.id === id)?.durationSeconds || 30),
            0
          )
        : toolTargetTask.durationSeconds;

    const processedTask: DownloadTask = {
      ...toolTargetTask,
      id: `tool-${Date.now()}`,
      videoKey: undefined,
      title: `${toolTargetTask.title}${suffix}`,
      qualityLabel: newQualityLabel,
      totalMb: newMb,
      sizeLabel: `${newMb.toFixed(1)} MB`,
      durationSeconds: newDurationSec,
      duration: formatSeconds(newDurationSec),
      isAudio,
      savedAt: 'Только что',
      stageLabel: `Сохранено в ${rootFolder}`,
      albumPath: `${rootFolder}/${toolTargetTask.platform}_${Date.now()}.${isAudio ? 'm4a' : 'mp4'}`,
    };

    setTasks((prev) => [processedTask, ...prev]);
    setToolTargetTask(null);
    showPhoneToast(`Готово: сохранено в ${rootFolder}`);
  };

  const handleStartDownload = () => {
    if (!inspectedVideo) return;
    const chosenQuality =
      inspectedVideo.qualities.find((q) => q.id === selectedQualityId) ||
      inspectedVideo.qualities[0];

    const isAudio = chosenQuality.id === 'audio';
    const subdir = organizeByPlatform ? `/${PLATFORM_FOLDERS[inspectedVideo.platform]}` : '';
    const rootFolder = isAudio ? `Music/ClipVault${subdir}` : `Movies/ClipVault${subdir}`;
    const totalMb = parseMb(chosenQuality.estimatedSize);
    const taskId = `dl-${Date.now()}`;
    const newTask: DownloadTask = {
      id: taskId,
      videoKey: `${inspectedVideo.platform}:${inspectedVideo.videoId}`,
      title: inspectedVideo.title,
      author: inspectedVideo.author,
      description: inspectedVideo.description,
      platform: inspectedVideo.platform,
      qualityLabel: chosenQuality.label,
      sizeLabel: chosenQuality.estimatedSize,
      totalMb,
      duration: inspectedVideo.duration,
      durationSeconds: parseDurationToSeconds(inspectedVideo.duration),
      progress: 6,
      speedLabel: '12.4 МБ/с',
      etaLabel: '~5с',
      stageLabel: 'Подготовка и загрузка потока',
      completed: false,
      paused: false,
      isAudio,
      thumbnailUrl: inspectedVideo.thumbnailUrl,
      savedAt: 'Только что',
      albumPath: `${rootFolder}/${inspectedVideo.platform}_${inspectedVideo.videoId}.${isAudio ? 'm4a' : 'mp4'}`,
    };

    setTasks((prev) => [newTask, ...prev]);
    setSheetOpen(false);
    setDuplicateConfirmOpen(false);
    setUrlInput('');
    setActiveTab('downloads');
  };

  const hasRunningDownloads = tasks.some((t) => !t.completed && !t.paused);

  useEffect(() => {
    if (!hasRunningDownloads) return;
    const iv = window.setInterval(() => {
      const activeIds = tasksRef.current
        .filter((t) => !t.completed && !t.paused)
        .slice(0, 2)
        .map((t) => t.id);
      if (activeIds.length === 0) return;

      const justFinished = tasksRef.current.filter((t) => {
        if (!activeIds.includes(t.id)) return false;
        const step = t.progress < 15 ? 16 : 20;
        return t.progress + step >= 100;
      });

      setTasks((prev) => {
        const runningIds = prev
          .filter((t) => !t.completed && !t.paused)
          .slice(0, 2)
          .map((t) => t.id);
        return prev.map((item) => {
          if (!runningIds.includes(item.id)) return item;
          const step = item.progress < 15 ? 16 : 20;
          const nextProgress = Math.min(100, item.progress + step);
          const folder = item.albumPath.split('/').slice(0, -1).join('/');
          if (nextProgress >= 100) {
            return {
              ...item,
              progress: 100,
              completed: true,
              paused: false,
              speedLabel: 'Готово',
              etaLabel: '0с',
              stageLabel: `Сохранено в ${folder}`,
            };
          }
          const stageLabel =
            nextProgress >= 86
              ? vkCompatMode && !item.isAudio
                ? 'Проверка H.264 для VK...'
                : 'Сохранение в галерею...'
              : nextProgress >= 72
              ? 'Сборка видео и аудио (FFmpeg)...'
              : 'Aria2c · Загрузка потока...';
          const remainingSec = Math.max(1, Math.ceil(((100 - nextProgress) / 100) * 6));
          return {
            ...item,
            progress: nextProgress,
            speedLabel:
              nextProgress >= 86 && vkCompatMode && !item.isAudio
                ? 'H.264'
                : nextProgress >= 72
                ? 'FFmpeg'
                : '19.4 МБ/с',
            etaLabel: `~${remainingSec}с`,
            stageLabel,
          };
        });
      });

      if (justFinished.length > 0) {
        const last = justFinished[justFinished.length - 1];
        const folder = last.albumPath.split('/').slice(0, -1).join('/');
        showPhoneToast(
          vkCompatMode && !last.isAudio
            ? `Видео H.264 сохранено в ${folder}`
            : `Файл сохранён в ${folder}`
        );
      }
    }, 420);
    return () => window.clearInterval(iv);
  }, [hasRunningDownloads, vkCompatMode]);

  const handlePauseTask = (id: string) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id && !item.completed
          ? { ...item, paused: true, speedLabel: 'Пауза', etaLabel: 'Пауза', stageLabel: 'На паузе' }
          : item
      )
    );
  };

  const handleResumeTask = (id: string) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id && !item.completed
          ? {
              ...item,
              paused: false,
              speedLabel: 'Возобновление...',
              etaLabel: '~4с',
              stageLabel: 'Докачка потока...',
            }
          : item
      )
    );
  };

  const handleCancelTask = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    showPhoneToast('Загрузка отменена');
  };

  const handlePauseAllDownloads = () => {
    const runningCount = tasks.filter((t) => !t.completed && !t.paused).length;
    if (runningCount === 0) return;
    setTasks((prev) =>
      prev.map((item) =>
        !item.completed && !item.paused
          ? { ...item, paused: true, speedLabel: 'Пауза', etaLabel: 'Пауза', stageLabel: 'На паузе' }
          : item
      )
    );
    showPhoneToast(`Поставлено на паузу: ${runningCount}`);
  };

  const handleResumeAllDownloads = () => {
    const pausedCount = tasks.filter((t) => !t.completed && t.paused).length;
    if (pausedCount === 0) return;
    setTasks((prev) =>
      prev.map((item) =>
        !item.completed && item.paused
          ? {
              ...item,
              paused: false,
              speedLabel: 'В очереди',
              etaLabel: 'Ожидание',
              stageLabel: 'Возобновление загрузки...',
            }
          : item
      )
    );
    showPhoneToast(`Возобновлено загрузок: ${pausedCount}`);
  };

  const handleCancelAllDownloads = () => {
    const incompleteCount = tasks.filter((t) => !t.completed).length;
    if (incompleteCount === 0) return;
    setTasks((prev) => prev.filter((item) => item.completed));
    showPhoneToast(`Отменено загрузок: ${incompleteCount}`);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    setSelectedGalleryIds((prev) => prev.filter((x) => x !== id));
    if (playerTask?.id === id) setPlayerTask(null);
    showPhoneToast('Удалено из галереи');
  };

  const handleBulkDeleteGallery = () => {
    if (selectedGalleryIds.length === 0) return;
    const count = selectedGalleryIds.length;
    setTasks((prev) => prev.filter((item) => !selectedGalleryIds.includes(item.id)));
    setSelectedGalleryIds([]);
    setSelectionMode(false);
    showPhoneToast(`Удалено файлов: ${count}`);
  };

  const completedTasks = useMemo(() => tasks.filter((t) => t.completed), [tasks]);
  const activeGalleryPlatforms = useMemo(
    () => Array.from(new Set(completedTasks.map((t) => t.platform))),
    [completedTasks]
  );

  const filteredGalleryTasks = useMemo(() => {
    const q = gallerySearch.trim().toLowerCase();
    return completedTasks.filter((item) => {
      const matchPlatform =
        galleryPlatformFilter === 'all' || item.platform === galleryPlatformFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        PLATFORM_LABELS[item.platform].toLowerCase().includes(q);
      return matchPlatform && matchQuery;
    });
  }, [completedTasks, galleryPlatformFilter, gallerySearch]);

  const availableConcatClips = useMemo(() => {
    if (!toolTargetTask) return [];
    return completedTasks.filter((t) => t.id !== toolTargetTask.id && !t.isAudio);
  }, [completedTasks, toolTargetTask]);

  const studioTotalSec = useMemo(
    () =>
      studioClips.reduce(
        (sum, c) => sum + Math.max(1, Math.round((c.trimEndSec - c.trimStartSec) / c.speed)),
        0
      ),
    [studioClips]
  );

  const selectedStudioClip = useMemo(
    () => studioClips.find((c) => c.id === studioSelectedClipId) || studioClips[0] || null,
    [studioClips, studioSelectedClipId]
  );

  useEffect(() => {
    if (!studioPlaying || studioTotalSec <= 0) return;
    const id = window.setInterval(() => {
      setStudioPlayheadSec((prev) => (prev + 1 >= studioTotalSec ? 0 : prev + 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [studioPlaying, studioTotalSec]);

  const openTaskInStudio = (task: DownloadTask) => {
    const clip: StudioClip = {
      id: `st-${Date.now()}`,
      title: task.title,
      thumbnailUrl: task.thumbnailUrl,
      platform: task.platform,
      originalSec: Math.max(4, task.durationSeconds),
      trimStartSec: 0,
      trimEndSec: Math.max(4, task.durationSeconds),
      speed: 1,
      volume: 100,
      rotation: 0,
    };
    setPlayerTask(null);
    setToolTargetTask(null);
    setStudioClips([clip]);
    setStudioSelectedClipId(clip.id);
    setStudioPlayheadSec(0);
    setStudioPlaying(false);
    setActiveTab('editor');
  };

  const addGalleryClipToStudio = (task: DownloadTask) => {
    const clip: StudioClip = {
      id: `st-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: task.title,
      thumbnailUrl: task.thumbnailUrl,
      platform: task.platform,
      originalSec: Math.max(4, task.durationSeconds),
      trimStartSec: 0,
      trimEndSec: Math.max(4, task.durationSeconds),
      speed: 1,
      volume: 100,
      rotation: 0,
    };
    setStudioClips((prev) => [...prev, clip]);
    setStudioSelectedClipId(clip.id);
  };

  const handleSplitStudioClip = (clip: StudioClip) => {
    const span = clip.trimEndSec - clip.trimStartSec;
    if (span < 2) return;
    const mid = clip.trimStartSec + Math.floor(span / 2);
    const first: StudioClip = { ...clip, trimEndSec: mid };
    const second: StudioClip = {
      ...clip,
      id: `st-${Date.now()}`,
      title: `${clip.title} (ч.2)`,
      trimStartSec: mid,
    };
    setStudioClips((prev) => {
      const idx = prev.findIndex((c) => c.id === clip.id);
      if (idx < 0) return prev;
      const copy = [...prev];
      copy.splice(idx, 1, first, second);
      return copy;
    });
    setStudioSelectedClipId(second.id);
    showPhoneToast('Клип разрезан на 2 части');
  };

  const handleExportStudio = () => {
    if (studioClips.length === 0) return;
    const subdir = organizeByPlatform ? '/Studio' : '';
    const folder = `Movies/ClipVault${subdir}`;
    const first = studioClips[0];
    const mb = Number(Math.max(8.4, studioTotalSec * (studioExportHeight === '1080p' ? 0.65 : 0.34)).toFixed(1));
    const newTask: DownloadTask = {
      id: `studio-${Date.now()}`,
      title: `${first.title} · Монтаж`,
      author: 'ClipVault Студия',
      description: `Смонтировано в локальной видеостудии (${studioClips.length} клип., формат ${studioAspect})`,
      platform: first.platform,
      qualityLabel: `${studioExportHeight} H.264`,
      sizeLabel: `${mb} MB`,
      totalMb: mb,
      duration: formatSeconds(studioTotalSec),
      durationSeconds: Math.max(2, studioTotalSec),
      progress: 100,
      speedLabel: 'Готово',
      etaLabel: '0с',
      stageLabel: `Сохранено в ${folder}`,
      completed: true,
      thumbnailUrl: first.thumbnailUrl,
      savedAt: 'Только что',
      albumPath: `${folder}/studio_${Date.now()}.mp4`,
    };
    setTasks((prev) => [newTask, ...prev]);
    setActiveTab('gallery');
    showPhoneToast(`Экспорт ${studioExportHeight} H.264 сохранён в ${folder}`);
  };

  const studioCssFilter = useMemo(() => {
    const b = 1 + studioBrightness / 100;
    const c = 1 + studioContrast / 100;
    const s = Math.max(0, 1 + studioSaturation / 100);
    const presetParts: string[] = [];
    if (studioFilter === 'warm') presetParts.push('sepia(0.28) saturate(1.18)');
    if (studioFilter === 'cool') presetParts.push('hue-rotate(14deg) saturate(1.08)');
    if (studioFilter === 'bw') presetParts.push('grayscale(1)');
    if (studioFilter === 'cinema') presetParts.push('contrast(1.16) sepia(0.14)');
    if (studioFilter === 'vivid') presetParts.push('saturate(1.35) contrast(1.1)');
    return `${presetParts.join(' ')} brightness(${b.toFixed(2)}) contrast(${c.toFixed(2)}) saturate(${s.toFixed(2)})`.trim();
  }, [studioFilter, studioBrightness, studioContrast, studioSaturation]);

  return (
    <div
      className="relative mx-auto w-full max-w-[388px] rounded-[44px] border-[5px] border-[#1A243B] overflow-hidden select-none"
      style={{
        backgroundColor: palette.background,
        color: palette.onSurface,
        boxShadow:
          '0 0 0 1px rgba(0, 229, 255, 0.25), 0 28px 64px -16px rgba(0, 0, 0, 0.85), 0 0 48px -18px rgba(0, 229, 255, 0.28)',
      }}
    >
      {/* Animated AGSL-matched Liquid Wave Shader Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <LiquidWaveCanvas className="w-full h-full block" intensity={0.95} />
        <div className="absolute inset-0 bg-[#050813]/22" />
      </div>

      {/* Android Status Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 pt-3.5 pb-2 text-[11px] font-medium tabular-nums">
        <span>14:30</span>
        <div className="h-4 w-4 rounded-full bg-black border border-white/15" aria-hidden="true" />
        <div className="flex items-center gap-1.5" style={{ color: palette.onSurfaceVariant }}>
          <span>5G</span>
          <span style={{ color: palette.secondary }}>94%</span>
        </div>
      </div>

      {/* Main Scrollable App Viewport */}
      <div className="relative z-10 h-[640px] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto studio-scroll px-4 pb-6">
          {activeTab === 'downloads' && (
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <h2 className="font-display text-[23px] font-bold tracking-tight leading-tight">
                  ClipVault
                </h2>
                <div
                  className="h-[3px] w-20 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary}, ${palette.danger})`,
                  }}
                />
                <p className="text-[11px] pt-0.5 leading-snug" style={{ color: palette.onSurfaceVariant }}>
                  YouTube · Instagram · TikTok · VK · X · Rutube · Pinterest · Reddit · Twitch
                </p>
              </div>

              {/* Neon Glass Input Card */}
              <div
                className="rounded-[24px] p-3.5 space-y-3 backdrop-blur-xl"
                style={{
                  background:
                    'linear-gradient(155deg, rgba(19, 32, 62, 0.72), rgba(9, 15, 32, 0.84))',
                  border: `1px solid ${palette.outline}`,
                  boxShadow:
                    'inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 14px 30px -14px rgba(0, 229, 255, 0.28)',
                }}
              >
                <div className="relative">
                  <textarea
                    rows={2}
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        void inspectAndPrompt(urlInput);
                      }
                    }}
                    placeholder="Вставьте ссылку, плейлист YouTube/VK или список..."
                    className="w-full rounded-[16px] px-3.5 py-2 text-xs leading-relaxed outline-none resize-none transition-colors placeholder:text-[#7E90B5]"
                    style={{
                      backgroundColor: 'rgba(6, 11, 24, 0.75)',
                      color: palette.onSurface,
                      border: `1px solid ${palette.outline}`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleReadSystemClipboard}
                    className="min-h-[44px] rounded-[14px] px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] whitespace-nowrap backdrop-blur-md"
                    style={{
                      backgroundColor: 'rgba(0, 255, 157, 0.14)',
                      color: '#00FF9D',
                      border: '1px solid rgba(0, 255, 157, 0.55)',
                    }}
                  >
                    <Clipboard className="w-3.5 h-3.5 shrink-0" />
                    <span>Из буфера</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void inspectAndPrompt(urlInput)}
                    disabled={!urlInput.trim()}
                    className="min-h-[44px] rounded-[14px] px-3 py-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.onPrimary,
                      boxShadow: `0 6px 20px -6px ${palette.primary}`,
                    }}
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Скачать</span>
                  </button>
                </div>
              </div>

              {/* Clipboard Status Strip */}
              <div
                className="rounded-[18px] px-3.5 py-2.5 flex items-center justify-between text-xs backdrop-blur-lg"
                style={{
                  backgroundColor: palette.surfaceLow,
                  border: '1px solid rgba(255, 255, 255, 0.10)',
                }}
              >
                <span style={{ color: palette.onSurfaceVariant }}>
                  Авто-H.264 для VK: {vkCompatMode ? 'включён' : 'выключен'}
                </span>
                <button
                  type="button"
                  onClick={() => setVkCompatMode((v) => !v)}
                  className="font-semibold px-2 py-1 rounded-lg"
                  style={{ color: vkCompatMode ? '#00FF9D' : '#FF2E63' }}
                >
                  {vkCompatMode ? 'Выкл' : 'Вкл'}
                </button>
              </div>

              {/* Tasks Queue (3-column horizontal neon glass grid) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold" style={{ color: palette.onSurface }}>
                    Активные и недавние загрузки
                  </span>
                  <span
                    className="text-xs font-semibold tabular-nums"
                    style={{ color: palette.primary }}
                  >
                    {tasks.length}
                  </span>
                </div>

                {(() => {
                  const incompleteCount = tasks.filter((t) => !t.completed).length;
                  const runningCount = tasks.filter((t) => !t.completed && !t.paused).length;
                  const pausedCount = tasks.filter((t) => !t.completed && t.paused).length;
                  if (incompleteCount === 0) return null;
                  return (
                    <div className="flex flex-wrap items-center justify-end gap-1.5 px-1">
                      {runningCount > 0 && (
                        <button
                          type="button"
                          onClick={handlePauseAllDownloads}
                          className="h-7 px-2.5 rounded-[10px] inline-flex items-center gap-1 text-[10px] font-semibold transition-colors"
                          style={{
                            backgroundColor: 'rgba(255, 209, 102, 0.14)',
                            color: '#FFD166',
                            border: '1px solid rgba(255, 209, 102, 0.45)',
                          }}
                        >
                          <Pause className="w-3 h-3" />
                          <span>Пауза ({runningCount})</span>
                        </button>
                      )}
                      {pausedCount > 0 && (
                        <button
                          type="button"
                          onClick={handleResumeAllDownloads}
                          className="h-7 px-2.5 rounded-[10px] inline-flex items-center gap-1 text-[10px] font-semibold transition-colors"
                          style={{
                            backgroundColor: 'rgba(0, 255, 157, 0.14)',
                            color: '#00FF9D',
                            border: '1px solid rgba(0, 255, 157, 0.48)',
                          }}
                        >
                          <Play className="w-3 h-3 fill-current" />
                          <span>Продолжить ({pausedCount})</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={handleCancelAllDownloads}
                        className="h-7 px-2.5 rounded-[10px] inline-flex items-center gap-1 text-[10px] font-semibold transition-colors"
                        style={{
                          backgroundColor: 'rgba(255, 46, 99, 0.14)',
                          color: '#FF2E63',
                          border: '1px solid rgba(255, 46, 99, 0.48)',
                        }}
                      >
                        <X className="w-3 h-3" />
                        <span>Отменить всё ({incompleteCount})</span>
                      </button>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-3 gap-2">
                  {tasks.map((task) => {
                    const tileBorder = task.completed
                      ? 'rgba(0, 255, 157, 0.36)'
                      : task.paused
                      ? 'rgba(255, 209, 102, 0.62)'
                      : 'rgba(0, 229, 255, 0.62)';

                    return (
                      <div
                        key={task.id}
                        className="relative rounded-[16px] overflow-hidden flex flex-col backdrop-blur-lg"
                        style={{
                          background:
                            'linear-gradient(165deg, rgba(18, 30, 58, 0.74), rgba(8, 14, 28, 0.86))',
                          border: `1px solid ${tileBorder}`,
                          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (task.completed) {
                              openVideoPlayer(task);
                            } else if (task.paused) {
                              handleResumeTask(task.id);
                            }
                          }}
                          className="relative w-full aspect-[4/3] overflow-hidden bg-black/50 block text-left"
                        >
                          <img
                            src={task.thumbnailUrl}
                            alt={task.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#040814]/85 via-black/15 to-transparent" />

                          {!task.completed ? (
                            <span
                              className="absolute inset-0 bg-[#050A18]/60 flex items-center justify-center font-bold tabular-nums px-1 text-center"
                              style={{
                                color: task.paused ? '#FFD166' : palette.primary,
                                fontSize: task.paused ? '10px' : '12px',
                              }}
                            >
                              {task.paused ? `${task.progress}% · Пауза` : `${task.progress}%`}
                            </span>
                          ) : (
                            <span className="absolute inset-0 flex items-center justify-center">
                              <span
                                className="w-7 h-7 rounded-full bg-[#081124]/75 backdrop-blur-md flex items-center justify-center"
                                style={{ border: '1px solid rgba(255, 46, 99, 0.72)' }}
                              >
                                <Play className="w-3.5 h-3.5 text-white fill-white ml-0.5" />
                              </span>
                            </span>
                          )}

                          <span className="absolute bottom-1 left-1.5 right-1.5 flex items-center gap-1 text-[9px] font-semibold text-white/95 truncate">
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: PLATFORM_DOT_COLORS[task.platform] }}
                            />
                            <span className="truncate">{PLATFORM_LABELS[task.platform]}</span>
                          </span>
                        </button>

                        {task.completed ? (
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryItem(task.id)}
                            aria-label="Удалить видео"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#081124]/80 backdrop-blur-md flex items-center justify-center hover:bg-[#FF2E63]/25 transition-colors"
                            style={{
                              border: '1px solid rgba(255, 46, 99, 0.58)',
                              color: '#FF2E63',
                            }}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        ) : (
                          <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                task.paused ? handleResumeTask(task.id) : handlePauseTask(task.id)
                              }
                              aria-label={task.paused ? 'Возобновить загрузку' : 'Пауза'}
                              className="w-6 h-6 rounded-full bg-[#081124]/80 backdrop-blur-md flex items-center justify-center transition-colors"
                              style={{
                                border: task.paused
                                  ? '1px solid rgba(0, 255, 157, 0.72)'
                                  : '1px solid rgba(255, 209, 102, 0.72)',
                                color: task.paused ? '#00FF9D' : '#FFD166',
                              }}
                            >
                              {task.paused ? (
                                <Play className="w-3 h-3 fill-current ml-0.5" />
                              ) : (
                                <Pause className="w-3 h-3" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleCancelTask(task.id)}
                              aria-label="Отменить загрузку"
                              className="w-6 h-6 rounded-full bg-[#081124]/80 backdrop-blur-md flex items-center justify-center hover:bg-[#FF2E63]/25 transition-colors"
                              style={{
                                border: '1px solid rgba(255, 46, 99, 0.65)',
                                color: '#FF2E63',
                              }}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}

                        <div className="p-2 flex-1 flex flex-col justify-between gap-1.5">
                          <p className="text-[11px] font-medium leading-[1.25] line-clamp-2 min-h-[28px]">
                            {task.title}
                          </p>

                          {!task.completed ? (
                            <div className="space-y-1">
                              <div className="h-1.5 w-full rounded-full overflow-hidden bg-[#16233E]">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{
                                    width: `${task.progress}%`,
                                    background: task.paused
                                      ? '#FFD166'
                                      : `linear-gradient(90deg, ${palette.primary}, #00FF9D)`,
                                  }}
                                />
                              </div>
                              <p
                                className="text-[9px] font-medium truncate tabular-nums"
                                style={{ color: task.paused ? '#FFD166' : palette.primary }}
                              >
                                {task.paused ? 'Пауза' : task.speedLabel}
                              </p>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1 pt-0.5">
                              <button
                                type="button"
                                onClick={() => openVideoPlayer(task)}
                                aria-label="Смотреть видео"
                                className="h-7 flex-1 rounded-[9px] flex items-center justify-center transition-transform active:scale-[0.97]"
                                style={{
                                  backgroundColor: 'rgba(0, 229, 255, 0.16)',
                                  color: '#00E5FF',
                                  border: '1px solid rgba(0, 229, 255, 0.50)',
                                }}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleShareTask(task)}
                                aria-label="Поделиться файлом"
                                className="w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-colors"
                                style={{
                                  backgroundColor: 'rgba(255, 255, 255, 0.10)',
                                  color: '#F3F7FF',
                                  border: '1px solid rgba(0, 229, 255, 0.40)',
                                }}
                              >
                                <Share2 className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  void handleCopyDescription(task.description, `task-${task.id}`)
                                }
                                aria-label="Копировать описание"
                                className="w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-colors"
                                style={{
                                  backgroundColor: 'rgba(0, 255, 157, 0.14)',
                                  color: '#00FF9D',
                                  border: '1px solid rgba(0, 255, 157, 0.48)',
                                }}
                              >
                                {copiedDescKey === `task-${task.id}` ? (
                                  <Check className="w-3 h-3" />
                                ) : (
                                  <Copy className="w-3 h-3" />
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1.5">
                  <h2 className="font-display text-[22px] font-bold tracking-tight">Галерея</h2>
                  <div
                    className="h-[3px] w-16 rounded-full"
                    style={{
                      background: `linear-gradient(90deg, ${palette.secondary}, ${palette.primary})`,
                    }}
                  />
                  <p className="text-xs pt-0.5" style={{ color: palette.onSurfaceVariant }}>
                    {organizeByPlatform
                      ? 'Movies/ClipVault/<Площадка>'
                      : 'Movies/ClipVault'}{' '}
                    · {completedTasks.length} видео
                  </p>
                </div>

                {completedTasks.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (selectionMode) {
                        setSelectionMode(false);
                        setSelectedGalleryIds([]);
                      } else {
                        setSelectionMode(true);
                      }
                    }}
                    className="text-xs font-semibold px-2.5 py-1.5 rounded-lg"
                    style={{
                      color: selectionMode ? '#FF2E63' : palette.primary,
                    }}
                  >
                    {selectionMode ? 'Готово' : 'Выбрать'}
                  </button>
                )}
              </div>

              {completedTasks.length > 0 && (
                <>
                  {/* Gallery Search Input */}
                  <div className="relative">
                    <Search
                      className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      style={{ color: palette.primary }}
                    />
                    <input
                      type="text"
                      value={gallerySearch}
                      onChange={(e) => setGallerySearch(e.target.value)}
                      placeholder="Поиск по названию или автору..."
                      className="w-full rounded-[14px] pl-8 pr-8 py-2 text-xs outline-none placeholder:text-[#7E90B5]"
                      style={{
                        backgroundColor: 'rgba(6, 11, 24, 0.75)',
                        color: palette.onSurface,
                        border: `1px solid ${palette.outline}`,
                      }}
                    />
                    {gallerySearch && (
                      <button
                        type="button"
                        onClick={() => setGallerySearch('')}
                        aria-label="Очистить поиск"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9BB0D4]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* Platform Filter Bar */}
                  {activeGalleryPlatforms.length > 1 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 studio-scroll">
                      <button
                        type="button"
                        onClick={() => setGalleryPlatformFilter('all')}
                        className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-semibold whitespace-nowrap shrink-0"
                        style={{
                          backgroundColor:
                            galleryPlatformFilter === 'all'
                              ? palette.primaryContainer
                              : palette.surfaceLow,
                          color:
                            galleryPlatformFilter === 'all'
                              ? palette.primary
                              : palette.onSurfaceVariant,
                          border:
                            galleryPlatformFilter === 'all'
                              ? `1px solid ${palette.primary}`
                              : '1px solid rgba(255,255,255,0.12)',
                        }}
                      >
                        Все ({completedTasks.length})
                      </button>
                      {activeGalleryPlatforms.map((platform) => {
                        const active = galleryPlatformFilter === platform;
                        const count = completedTasks.filter((t) => t.platform === platform).length;
                        return (
                          <button
                            key={platform}
                            type="button"
                            onClick={() =>
                              setGalleryPlatformFilter(active ? 'all' : platform)
                            }
                            className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-semibold whitespace-nowrap shrink-0"
                            style={{
                              backgroundColor: active
                                ? palette.secondaryContainer
                                : palette.surfaceLow,
                              color: active ? palette.secondary : palette.onSurfaceVariant,
                              border: active
                                ? `1px solid ${palette.secondary}`
                                : '1px solid rgba(255,255,255,0.12)',
                            }}
                          >
                            {PLATFORM_LABELS[platform]} ({count})
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {/* Bulk Selection Toolbar */}
              {selectionMode && (
                <div
                  className="rounded-[16px] px-3 py-2.5 flex items-center justify-between gap-2 backdrop-blur-xl"
                  style={{
                    backgroundColor: 'rgba(255, 46, 99, 0.14)',
                    border: '1px solid rgba(255, 46, 99, 0.55)',
                  }}
                >
                  <span className="text-xs font-semibold tabular-nums">
                    Выбрано: {selectedGalleryIds.length}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const visibleIds = filteredGalleryTasks.map((t) => t.id);
                        const allChecked =
                          visibleIds.length > 0 &&
                          visibleIds.every((id) => selectedGalleryIds.includes(id));
                        setSelectedGalleryIds(allChecked ? [] : visibleIds);
                      }}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'rgba(255,255,255,0.10)',
                        color: palette.onSurface,
                      }}
                    >
                      Все
                    </button>
                    <button
                      type="button"
                      onClick={handleBulkDeleteGallery}
                      disabled={selectedGalleryIds.length === 0}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#FF2E63] text-white disabled:opacity-40"
                    >
                      Удалить ({selectedGalleryIds.length})
                    </button>
                  </div>
                </div>
              )}

              {completedTasks.length === 0 ? (
                <div
                  className="rounded-[22px] p-6 text-center space-y-2 backdrop-blur-xl"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  <Film className="w-7 h-7 mx-auto opacity-80" style={{ color: palette.secondary }} />
                  <p className="text-sm font-medium">Галерея пока пуста</p>
                  <p className="text-xs" style={{ color: palette.onSurfaceVariant }}>
                    Скачанные ролики появятся здесь и в системной галерее Android.
                  </p>
                </div>
              ) : filteredGalleryTasks.length === 0 ? (
                <div
                  className="rounded-[20px] p-5 text-center space-y-1.5 backdrop-blur-xl"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  <p className="text-xs font-medium">Ничего не найдено по фильтру</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredGalleryTasks.map((item) => {
                    const isChecked = selectedGalleryIds.includes(item.id);
                    const toggleItem = () => {
                      setSelectedGalleryIds((prev) =>
                        prev.includes(item.id)
                          ? prev.filter((x) => x !== item.id)
                          : [...prev, item.id]
                      );
                    };

                    return (
                      <div
                        key={item.id}
                        className="rounded-[22px] overflow-hidden backdrop-blur-xl"
                        style={{
                          background:
                            'linear-gradient(155deg, rgba(16, 28, 54, 0.74), rgba(8, 14, 28, 0.86))',
                          border: isChecked
                            ? '1px solid rgba(255, 46, 99, 0.85)'
                            : '1px solid rgba(0, 255, 157, 0.34)',
                          boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => (selectionMode ? toggleItem() : openVideoPlayer(item))}
                          className="relative w-full aspect-video block text-left group"
                        >
                          <img
                            src={item.thumbnailUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          {selectionMode && (
                            <span className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-[#081124]/85 flex items-center justify-center">
                              {isChecked ? (
                                <CheckSquare className="w-4 h-4 text-[#FF2E63]" />
                              ) : (
                                <Square className="w-4 h-4 text-white/75" />
                              )}
                            </span>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#040814]/85 via-black/15 to-transparent flex items-end justify-between p-3">
                            <span className="text-xs font-medium text-white tabular-nums">
                              {item.duration} · {item.qualityLabel}
                            </span>
                            <span
                              className="w-9 h-9 rounded-full flex items-center justify-center transition-transform group-hover:scale-105 bg-[#081124]/80 backdrop-blur-md"
                              style={{
                                border: '1px solid rgba(255, 46, 99, 0.75)',
                                color: '#FFFFFF',
                              }}
                            >
                              <Play className="w-4 h-4 fill-current ml-0.5" />
                            </span>
                          </div>
                        </button>

                        <div className="p-3.5 space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-sm font-medium leading-snug line-clamp-1">
                                {item.title}
                              </p>
                              <p
                                className="text-xs mt-0.5 tabular-nums truncate"
                                style={{ color: palette.onSurfaceVariant }}
                              >
                                {PLATFORM_LABELS[item.platform]} · {item.sizeLabel} · {item.savedAt}
                              </p>
                            </div>
                            {!selectionMode && (
                              <button
                                type="button"
                                onClick={() => handleDeleteGalleryItem(item.id)}
                                aria-label="Удалить из галереи"
                                className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center shrink-0 hover:bg-[#FF2E63]/15 transition-colors"
                                style={{ color: '#FF2E63' }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>

                          {!selectionMode && (
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => openVideoPlayer(item)}
                                className="flex-1 min-h-[38px] rounded-[12px] px-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
                                style={{
                                  backgroundColor: 'rgba(0, 255, 157, 0.14)',
                                  color: '#00FF9D',
                                  border: '1px solid rgba(0, 255, 157, 0.48)',
                                }}
                              >
                                <Play className="w-3.5 h-3.5 fill-current" />
                                <span>{item.isAudio ? 'Слушать' : 'Смотреть'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleShareTask(item)}
                                aria-label="Поделиться файлом"
                                className="min-h-[38px] w-[38px] rounded-[12px] flex items-center justify-center shrink-0"
                                style={{
                                  backgroundColor: 'rgba(0, 229, 255, 0.16)',
                                  color: '#00E5FF',
                                  border: '1px solid rgba(0, 229, 255, 0.48)',
                                }}
                              >
                                <Share2 className="w-3.5 h-3.5" />
                              </button>
                              {!item.isAudio && (
                                <button
                                  type="button"
                                  onClick={() => openMediaTools(item)}
                                  aria-label="Редактор: сжать, обрезать, звук, скорость, склейка"
                                  className="min-h-[38px] w-[38px] rounded-[12px] flex items-center justify-center shrink-0"
                                  style={{
                                    backgroundColor: 'rgba(168, 85, 247, 0.18)',
                                    color: '#E9D5FF',
                                    border: '1px solid rgba(192, 132, 252, 0.55)',
                                  }}
                                >
                                  <Wand2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'editor' && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-[21px] font-bold tracking-tight">Видеостудия</h2>
                  <p className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                    {studioClips.length === 0
                      ? 'Локальный монтаж на Media3 · без ИИ-серверов'
                      : `${studioClips.length} клип(ов) · ${formatSeconds(studioTotalSec)}`}
                  </p>
                </div>
                {studioClips.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportStudio}
                    className="px-3 py-1.5 rounded-[12px] text-xs font-bold flex items-center gap-1.5"
                    style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Экспорт {studioExportHeight}</span>
                  </button>
                )}
              </div>

              {studioClips.length === 0 ? (
                <div
                  className="rounded-[22px] p-5 text-center space-y-3 backdrop-blur-xl"
                  style={{
                    backgroundColor: palette.surface,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  <Wand2 className="w-8 h-8 mx-auto text-[#D8B4FE]" />
                  <p className="text-sm font-semibold">Собрать ролик на устройстве</p>
                  <p className="text-xs leading-relaxed" style={{ color: palette.onSurfaceVariant }}>
                    Разрезка клипов, фильтры, яркость/контраст, текст поверх видео, формат 9:16 и фоновая музыка.
                  </p>
                  <div className="space-y-1.5 pt-1 text-left">
                    <p className="text-[11px] font-medium" style={{ color: palette.onSurfaceVariant }}>
                      Выберите видео из галереи для старта:
                    </p>
                    {completedTasks
                      .filter((t) => !t.isAudio)
                      .slice(0, 3)
                      .map((task) => (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => openTaskInStudio(task)}
                          className="w-full rounded-[14px] p-2 flex items-center gap-2.5 text-left hover:bg-white/5"
                          style={{
                            backgroundColor: palette.surfaceLow,
                            border: '1px solid rgba(255,255,255,0.12)',
                          }}
                        >
                          <img
                            src={task.thumbnailUrl}
                            alt={task.title}
                            referrerPolicy="no-referrer"
                            className="w-12 h-9 rounded-[8px] object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-medium truncate">{task.title}</p>
                            <p className="text-[10px] tabular-nums" style={{ color: palette.primary }}>
                              {task.duration} · {task.qualityLabel}
                            </p>
                          </div>
                          <Plus className="w-4 h-4 shrink-0" style={{ color: palette.secondary }} />
                        </button>
                      ))}
                  </div>
                </div>
              ) : (
                <>
                  {/* Preview Monitor */}
                  <div
                    className="rounded-[18px] overflow-hidden"
                    style={{
                      backgroundColor: '#040711',
                      border: `1px solid ${palette.outline}`,
                    }}
                  >
                    <div className="relative h-44 bg-black flex items-center justify-center overflow-hidden">
                      <div
                        className="relative h-full w-full flex items-center justify-center overflow-hidden"
                        style={{
                          aspectRatio:
                            studioAspect === '9:16'
                              ? '9 / 16'
                              : studioAspect === '1:1'
                              ? '1 / 1'
                              : studioAspect === '4:5'
                              ? '4 / 5'
                              : undefined,
                          maxWidth: studioAspect === '9:16' ? '100px' : studioAspect === '1:1' || studioAspect === '4:5' ? '155px' : '100%',
                        }}
                      >
                        {selectedStudioClip && (
                          <img
                            src={selectedStudioClip.thumbnailUrl}
                            alt={selectedStudioClip.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover transition-all duration-200"
                            style={{
                              filter: studioCssFilter,
                              transform: `rotate(${selectedStudioClip.rotation}deg) scale(${studioPlaying ? 1.04 : 1})`,
                            }}
                          />
                        )}

                        {studioWatermark && (
                          <img
                            src={studioWatermark.src}
                            alt={studioWatermark.label}
                            className={`absolute pointer-events-none object-contain ${
                              studioWatermark.corner === 'tl'
                                ? 'top-2 left-2'
                                : studioWatermark.corner === 'tr'
                                ? 'top-2 right-2'
                                : studioWatermark.corner === 'center'
                                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2'
                                : studioWatermark.corner === 'bl'
                                ? 'bottom-2 left-2'
                                : 'bottom-2 right-2'
                            }`}
                            style={{
                              maxWidth: `${studioWatermark.sizePct}%`,
                              maxHeight: `${studioWatermark.sizePct}%`,
                              opacity: studioWatermark.opacity / 100,
                            }}
                          />
                        )}

                        {studioTexts.map((ov) => (
                          <div
                            key={ov.id}
                            className={`absolute left-2 right-2 flex justify-center pointer-events-none ${
                              ov.position === 'top'
                                ? 'top-2.5'
                                : ov.position === 'center'
                                ? 'top-1/2 -translate-y-1/2'
                                : 'bottom-2.5'
                            }`}
                          >
                            <span
                              className="px-2 py-0.5 rounded-md text-xs font-bold text-center"
                              style={{
                                color: ov.color,
                                backgroundColor: ov.hasBg ? 'rgba(6, 11, 24, 0.78)' : 'transparent',
                              }}
                            >
                              {ov.text}
                            </span>
                          </div>
                        ))}
                      </div>

                      {studioAspect !== 'original' && (
                        <span
                          className="absolute top-2 right-2 text-[10px] font-semibold px-2 py-0.5 rounded-md bg-black/70"
                          style={{ color: palette.primary }}
                        >
                          {studioAspect}
                        </span>
                      )}
                    </div>

                    <div className="px-3 py-2 flex items-center gap-2 bg-[#070D1D]">
                      <button
                        type="button"
                        onClick={() => setStudioPlaying((p) => !p)}
                        className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
                        style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                      >
                        {studioPlaying ? (
                          <Pause className="w-3.5 h-3.5 fill-current" />
                        ) : (
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={Math.max(1, studioTotalSec)}
                        value={studioPlayheadSec}
                        onChange={(e) => setStudioPlayheadSec(Number(e.target.value))}
                        className="flex-1 h-1.5 cursor-pointer"
                        style={{ accentColor: palette.primary }}
                      />
                      <span className="text-[10px] font-mono tabular-nums" style={{ color: palette.onSurfaceVariant }}>
                        {formatSeconds(studioPlayheadSec)}/{formatSeconds(studioTotalSec)}
                      </span>
                    </div>
                  </div>

                  {/* Timeline Strip */}
                  <div
                    className="rounded-[16px] p-2.5 space-y-2"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      border: '1px solid rgba(0, 255, 157, 0.30)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold">Таймлайн ({studioClips.length})</span>
                      <button
                        type="button"
                        onClick={() => {
                          const candidate = completedTasks.find((t) => !t.isAudio);
                          if (candidate) addGalleryClipToStudio(candidate);
                        }}
                        className="text-[10px] font-semibold px-2 py-1 rounded-lg flex items-center gap-1"
                        style={{
                          backgroundColor: palette.secondaryContainer,
                          color: palette.secondary,
                        }}
                      >
                        <Plus className="w-3 h-3" />
                        <span>Клип</span>
                      </button>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 studio-scroll">
                      {studioClips.map((clip, i) => {
                        const active = selectedStudioClip?.id === clip.id;
                        const clipSec = Math.max(1, Math.round((clip.trimEndSec - clip.trimStartSec) / clip.speed));
                        return (
                          <button
                            key={clip.id}
                            type="button"
                            onClick={() => setStudioSelectedClipId(clip.id)}
                            className="shrink-0 w-28 rounded-[10px] p-1.5 flex items-center gap-1.5 text-left"
                            style={{
                              backgroundColor: active ? palette.primaryContainer : 'rgba(10, 17, 36, 0.72)',
                              border: active ? `1px solid ${palette.primary}` : '1px solid rgba(255,255,255,0.12)',
                            }}
                          >
                            <img
                              src={clip.thumbnailUrl}
                              alt={clip.title}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-[6px] object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[10px] font-semibold truncate">
                                {i + 1}. {clip.title}
                              </p>
                              <p className="text-[9px] tabular-nums" style={{ color: palette.primary }}>
                                {formatSeconds(clipSec)}
                                {clip.speed !== 1 ? ` · ${clip.speed}x` : ''}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {studioBgAudioTitle && (
                      <div
                        className="rounded-[9px] px-2.5 py-1 flex items-center justify-between text-[10px]"
                        style={{
                          backgroundColor: palette.secondaryContainer,
                          color: palette.secondary,
                        }}
                      >
                        <span className="truncate">Музыка: {studioBgAudioTitle} ({studioBgAudioVolume}%)</span>
                        <button type="button" onClick={() => setStudioBgAudioTitle(null)}>
                          <X className="w-3 h-3 text-[#FF2E63]" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Tool Category Pills */}
                  <div className="flex gap-1.5 overflow-x-auto pb-0.5 studio-scroll">
                    {[
                      { id: 'clips' as const, label: 'Клипы', icon: Scissors },
                      { id: 'text' as const, label: 'Текст', icon: Type },
                      { id: 'sticker' as const, label: 'Лого', icon: Image },
                      { id: 'color' as const, label: 'Фильтры', icon: Palette },
                      { id: 'format' as const, label: 'Формат', icon: Maximize2 },
                      { id: 'audio' as const, label: 'Музыка', icon: Music },
                    ].map((tab) => {
                      const IconC = tab.icon;
                      const active = studioPanel === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setStudioPanel(tab.id)}
                          className="px-2.5 py-1.5 rounded-[10px] text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                          style={{
                            backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                            color: active ? palette.primary : palette.onSurfaceVariant,
                            border: active ? `1px solid ${palette.primary}` : '1px solid rgba(255,255,255,0.12)',
                          }}
                        >
                          <IconC className="w-3 h-3" />
                          <span>{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Tool Inspector */}
                  <div
                    className="rounded-[18px] p-3 space-y-2.5"
                    style={{
                      backgroundColor: palette.surface,
                      border: `1px solid ${palette.outline}`,
                    }}
                  >
                    {studioPanel === 'clips' && selectedStudioClip && (
                      <>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleSplitStudioClip(selectedStudioClip)}
                            className="flex-1 min-h-[34px] rounded-[10px] text-[11px] font-semibold flex items-center justify-center gap-1"
                            style={{
                              backgroundColor: 'rgba(168,85,247,0.18)',
                              color: '#E9D5FF',
                              border: '1px solid rgba(192,132,252,0.55)',
                            }}
                          >
                            <Scissors className="w-3 h-3" />
                            <span>Разрезать</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStudioClips((prev) =>
                                prev.map((c) =>
                                  c.id === selectedStudioClip.id
                                    ? { ...c, rotation: (c.rotation + 90) % 360 }
                                    : c
                                )
                              )
                            }
                            className="px-2.5 min-h-[34px] rounded-[10px] text-[11px] font-semibold flex items-center gap-1"
                            style={{
                              backgroundColor: palette.primaryContainer,
                              color: palette.primary,
                            }}
                          >
                            <RotateCw className="w-3 h-3" />
                            <span>{selectedStudioClip.rotation}°</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStudioClips((prev) => {
                                const idx = prev.findIndex((c) => c.id === selectedStudioClip.id);
                                if (idx <= 0) return prev;
                                const copy = [...prev];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                return copy;
                              });
                            }}
                            aria-label="Сдвинуть влево"
                            className="w-8 h-[34px] rounded-[10px] bg-white/10 flex items-center justify-center"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setStudioClips((prev) => {
                                const idx = prev.findIndex((c) => c.id === selectedStudioClip.id);
                                if (idx < 0 || idx >= prev.length - 1) return prev;
                                const copy = [...prev];
                                [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                return copy;
                              });
                            }}
                            aria-label="Сдвинуть вправо"
                            className="w-8 h-[34px] rounded-[10px] bg-white/10 flex items-center justify-center"
                          >
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStudioClips((prev) =>
                                prev.filter((c) => c.id !== selectedStudioClip.id)
                              )
                            }
                            aria-label="Удалить клип"
                            className="w-8 h-[34px] rounded-[10px] bg-[#FF2E63]/20 text-[#FF2E63] flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-1">
                          <p className="text-[10px] tabular-nums" style={{ color: palette.onSurfaceVariant }}>
                            Обрезка: {formatSeconds(selectedStudioClip.trimStartSec)} — {formatSeconds(selectedStudioClip.trimEndSec)}
                          </p>
                          <input
                            type="range"
                            min={0}
                            max={Math.max(1, selectedStudioClip.trimEndSec - 2)}
                            value={selectedStudioClip.trimStartSec}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              setStudioClips((prev) =>
                                prev.map((c) =>
                                  c.id === selectedStudioClip.id ? { ...c, trimStartSec: next } : c
                                )
                              );
                            }}
                            className="w-full h-1.5"
                            style={{ accentColor: '#C084FC' }}
                          />
                          <input
                            type="range"
                            min={Math.min(selectedStudioClip.originalSec, selectedStudioClip.trimStartSec + 2)}
                            max={selectedStudioClip.originalSec}
                            value={selectedStudioClip.trimEndSec}
                            onChange={(e) => {
                              const next = Number(e.target.value);
                              setStudioClips((prev) =>
                                prev.map((c) =>
                                  c.id === selectedStudioClip.id ? { ...c, trimEndSec: next } : c
                                )
                              );
                            }}
                            className="w-full h-1.5"
                            style={{ accentColor: palette.primary }}
                          />
                        </div>

                        <div className="grid grid-cols-5 gap-1">
                          {[0.5, 1, 1.25, 1.5, 2].map((spd) => {
                            const active = selectedStudioClip.speed === spd;
                            return (
                              <button
                                key={spd}
                                type="button"
                                onClick={() =>
                                  setStudioClips((prev) =>
                                    prev.map((c) =>
                                      c.id === selectedStudioClip.id ? { ...c, speed: spd } : c
                                    )
                                  )
                                }
                                className="min-h-[30px] rounded-[8px] text-[10px] font-semibold"
                                style={{
                                  backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                                  color: active ? palette.primary : palette.onSurface,
                                  border: active ? `1px solid ${palette.primary}` : '1px solid rgba(255,255,255,0.1)',
                                }}
                              >
                                {spd}x
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}

                    {studioPanel === 'text' && (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={studioDraftText}
                          onChange={(e) => setStudioDraftText(e.target.value)}
                          placeholder="Текст поверх видео..."
                          className="w-full rounded-[10px] px-3 py-2 text-xs outline-none bg-[#060B18] border border-white/15"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {['#FFFFFF', '#FFD166', '#00E5FF', '#00FF9D', '#FF2E63'].map((c) => (
                              <button
                                key={c}
                                type="button"
                                onClick={() => setStudioDraftColor(c)}
                                className="w-5 h-5 rounded-full border"
                                style={{
                                  backgroundColor: c,
                                  borderColor: studioDraftColor === c ? '#FFFFFF' : 'rgba(255,255,255,0.25)',
                                }}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => setStudioDraftHasBg((b) => !b)}
                            className="text-[10px] px-2 py-1 rounded-md"
                            style={{
                              backgroundColor: studioDraftHasBg ? palette.primaryContainer : palette.surfaceLow,
                              color: studioDraftHasBg ? palette.primary : palette.onSurfaceVariant,
                            }}
                          >
                            Подложка
                          </button>
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'top' as const, label: 'Сверху' },
                            { id: 'center' as const, label: 'Центр' },
                            { id: 'bottom' as const, label: 'Снизу' },
                          ].map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setStudioDraftPos(p.id)}
                              className="min-h-[30px] rounded-[8px] text-[10px] font-semibold"
                              style={{
                                backgroundColor: studioDraftPos === p.id ? palette.primaryContainer : palette.surfaceLow,
                                color: studioDraftPos === p.id ? palette.primary : palette.onSurface,
                              }}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                        <button
                          type="button"
                          disabled={!studioDraftText.trim()}
                          onClick={() => {
                            if (!studioDraftText.trim()) return;
                            setStudioTexts((prev) => [
                              ...prev,
                              {
                                id: `txt-${Date.now()}`,
                                text: studioDraftText.trim(),
                                color: studioDraftColor,
                                position: studioDraftPos,
                                hasBg: studioDraftHasBg,
                                startSec: 0,
                                endSec: studioTotalSec,
                              },
                            ]);
                            setStudioDraftText('');
                          }}
                          className="w-full min-h-[34px] rounded-[10px] text-xs font-bold disabled:opacity-45"
                          style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                        >
                          Добавить надпись
                        </button>
                        {studioTexts.map((ov) => (
                          <div key={ov.id} className="flex items-center justify-between text-xs px-2 py-1 rounded-lg bg-white/5">
                            <span style={{ color: ov.color }}>{ov.text}</span>
                            <button
                              type="button"
                              onClick={() => setStudioTexts((prev) => prev.filter((x) => x.id !== ov.id))}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-[#FF2E63]" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {studioPanel === 'sticker' && (
                      <div className="space-y-2.5">
                        <input
                          ref={watermarkInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const url = URL.createObjectURL(file);
                            setStudioWatermark((prev) => ({
                              src: url,
                              label: file.name,
                              corner: prev?.corner || 'tr',
                              sizePct: prev?.sizePct || 26,
                              opacity: prev?.opacity || 90,
                            }));
                            e.target.value = '';
                          }}
                        />
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => watermarkInputRef.current?.click()}
                            className="min-h-[34px] rounded-[10px] px-2 text-[11px] font-bold flex items-center justify-center gap-1"
                            style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                          >
                            <Image className="w-3.5 h-3.5 shrink-0" />
                            <span>Фото / PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setStudioWatermark((prev) => ({
                                src: DEFAULT_WATERMARK_SVG,
                                label: 'ClipVault Badge',
                                corner: prev?.corner || 'tr',
                                sizePct: prev?.sizePct || 28,
                                opacity: prev?.opacity || 90,
                              }))
                            }
                            className="min-h-[34px] rounded-[10px] px-2 text-[11px] font-semibold"
                            style={{
                              backgroundColor: palette.secondaryContainer,
                              color: palette.secondary,
                            }}
                          >
                            Значок канала
                          </button>
                        </div>

                        {studioWatermark ? (
                          <div className="space-y-2">
                            <div className="grid grid-cols-5 gap-1">
                              {[
                                { id: 'tl' as const, label: '↖' },
                                { id: 'tr' as const, label: '↗' },
                                { id: 'center' as const, label: '◎' },
                                { id: 'bl' as const, label: '↙' },
                                { id: 'br' as const, label: '↘' },
                              ].map((c) => (
                                <button
                                  key={c.id}
                                  type="button"
                                  onClick={() =>
                                    setStudioWatermark((prev) => (prev ? { ...prev, corner: c.id } : prev))
                                  }
                                  className="min-h-[30px] rounded-[8px] text-xs font-bold"
                                  style={{
                                    backgroundColor:
                                      studioWatermark.corner === c.id
                                        ? palette.primaryContainer
                                        : palette.surfaceLow,
                                    color:
                                      studioWatermark.corner === c.id ? palette.primary : palette.onSurface,
                                    border:
                                      studioWatermark.corner === c.id
                                        ? `1px solid ${palette.primary}`
                                        : '1px solid rgba(255,255,255,0.1)',
                                  }}
                                >
                                  {c.label}
                                </button>
                              ))}
                            </div>
                            <div className="space-y-1 text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                              <div className="flex justify-between">
                                <span>Размер</span>
                                <span>{studioWatermark.sizePct}%</span>
                              </div>
                              <input
                                type="range"
                                min={14}
                                max={48}
                                value={studioWatermark.sizePct}
                                onChange={(e) =>
                                  setStudioWatermark((prev) =>
                                    prev ? { ...prev, sizePct: Number(e.target.value) } : prev
                                  )
                                }
                                className="w-full h-1"
                                style={{ accentColor: palette.primary }}
                              />
                              <div className="flex justify-between">
                                <span>Прозрачность</span>
                                <span>{studioWatermark.opacity}%</span>
                              </div>
                              <input
                                type="range"
                                min={20}
                                max={100}
                                value={studioWatermark.opacity}
                                onChange={(e) =>
                                  setStudioWatermark((prev) =>
                                    prev ? { ...prev, opacity: Number(e.target.value) } : prev
                                  )
                                }
                                className="w-full h-1"
                                style={{ accentColor: palette.secondary }}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setStudioWatermark(null)}
                              className="w-full min-h-[30px] rounded-[8px] text-[11px] font-semibold bg-[#FF2E63]/18 text-[#FF2E63]"
                            >
                              Убрать картинку
                            </button>
                          </div>
                        ) : (
                          <p className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                            Наложите PNG-логотип, стикер или водяной знак поверх всего видео.
                          </p>
                        )}
                      </div>
                    )}

                    {studioPanel === 'color' && (
                      <div className="space-y-2">
                        <div className="flex gap-1.5 overflow-x-auto pb-1 studio-scroll">
                          {[
                            { id: 'none' as const, label: 'Оригинал' },
                            { id: 'warm' as const, label: 'Тёплый' },
                            { id: 'cool' as const, label: 'Холодный' },
                            { id: 'bw' as const, label: 'Ч/Б' },
                            { id: 'cinema' as const, label: 'Кино' },
                            { id: 'vivid' as const, label: 'Яркий' },
                          ].map((f) => (
                            <button
                              key={f.id}
                              type="button"
                              onClick={() => setStudioFilter(f.id)}
                              className="px-2.5 py-1.5 rounded-[9px] text-[10px] font-semibold shrink-0"
                              style={{
                                backgroundColor: studioFilter === f.id ? palette.secondaryContainer : palette.surfaceLow,
                                color: studioFilter === f.id ? palette.secondary : palette.onSurface,
                              }}
                            >
                              {f.label}
                            </button>
                          ))}
                        </div>
                        <div className="space-y-1 text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                          <div className="flex justify-between"><span>Яркость</span><span>{studioBrightness}%</span></div>
                          <input type="range" min={-35} max={35} value={studioBrightness} onChange={(e) => setStudioBrightness(Number(e.target.value))} className="w-full h-1" style={{ accentColor: palette.primary }} />
                          <div className="flex justify-between"><span>Контраст</span><span>{studioContrast}%</span></div>
                          <input type="range" min={-35} max={45} value={studioContrast} onChange={(e) => setStudioContrast(Number(e.target.value))} className="w-full h-1" style={{ accentColor: palette.secondary }} />
                          <div className="flex justify-between"><span>Насыщенность</span><span>{studioSaturation}%</span></div>
                          <input type="range" min={-100} max={60} value={studioSaturation} onChange={(e) => setStudioSaturation(Number(e.target.value))} className="w-full h-1" style={{ accentColor: '#C084FC' }} />
                        </div>
                      </div>
                    )}

                    {studioPanel === 'format' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-1.5">
                          {[
                            { id: 'original' as const, label: 'Исходный' },
                            { id: '9:16' as const, label: '9:16 Reels' },
                            { id: '16:9' as const, label: '16:9 YT' },
                            { id: '1:1' as const, label: '1:1 Квадр.' },
                            { id: '4:5' as const, label: '4:5 Пост' },
                          ].map((fmt) => (
                            <button
                              key={fmt.id}
                              type="button"
                              onClick={() => setStudioAspect(fmt.id)}
                              className="min-h-[34px] rounded-[10px] text-[11px] font-semibold"
                              style={{
                                backgroundColor: studioAspect === fmt.id ? palette.primaryContainer : palette.surfaceLow,
                                color: studioAspect === fmt.id ? palette.primary : palette.onSurface,
                                border: studioAspect === fmt.id ? `1px solid ${palette.primary}` : '1px solid rgba(255,255,255,0.1)',
                              }}
                            >
                              {fmt.label}
                            </button>
                          ))}
                        </div>
                        <div className="grid grid-cols-2 gap-1.5 pt-1">
                          {(['720p', '1080p'] as const).map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => setStudioExportHeight(q)}
                              className="min-h-[32px] rounded-[9px] text-[11px] font-semibold"
                              style={{
                                backgroundColor: studioExportHeight === q ? palette.secondaryContainer : palette.surfaceLow,
                                color: studioExportHeight === q ? palette.secondary : palette.onSurfaceVariant,
                              }}
                            >
                              Экспорт {q} H.264
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {studioPanel === 'audio' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setStudioBgAudioTitle('Midnight Rain (M4A)')}
                            className="min-h-[34px] rounded-[10px] text-[11px] font-semibold"
                            style={{ backgroundColor: palette.secondaryContainer, color: palette.secondary }}
                          >
                            + Трек из ClipVault
                          </button>
                          <button
                            type="button"
                            onClick={() => setStudioBgAudioTitle('Beat_LoFi_Device.mp3')}
                            className="min-h-[34px] rounded-[10px] text-[11px] font-semibold"
                            style={{ backgroundColor: palette.primaryContainer, color: palette.primary }}
                          >
                            + Аудио с телефона
                          </button>
                        </div>
                        {studioBgAudioTitle && (
                          <div className="space-y-1 text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                            <div className="flex justify-between">
                              <span>Громкость музыки</span>
                              <span>{studioBgAudioVolume}%</span>
                            </div>
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={studioBgAudioVolume}
                              onChange={(e) => setStudioBgAudioVolume(Number(e.target.value))}
                              className="w-full h-1"
                              style={{ accentColor: palette.secondary }}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <h2 className="font-display text-[22px] font-bold tracking-tight">
                  Настройки и неон
                </h2>
                <div
                  className="h-[3px] w-16 rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${palette.danger}, ${palette.primary})`,
                  }}
                />
                <p className="text-xs pt-0.5" style={{ color: palette.onSurfaceVariant }}>
                  Стекломорфизм и параметры сохранения
                </p>
              </div>

              <div
                className="rounded-[22px] p-4 flex items-center justify-between gap-3 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: '1px solid rgba(0, 255, 157, 0.35)',
                }}
              >
                <div>
                  <p className="text-sm font-medium">Буфер обмена при входе</p>
                  <p className="text-xs mt-0.5" style={{ color: palette.onSurfaceVariant }}>
                    Автоматически предлагать скачивание новой ссылки
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoClipboard((v) => !v)}
                  className="w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center"
                  style={{
                    backgroundColor: autoClipboard ? '#00FF9D' : '#18243E',
                    justifyContent: autoClipboard ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full block"
                    style={{
                      backgroundColor: autoClipboard ? '#021C11' : palette.onSurfaceVariant,
                    }}
                  />
                </button>
              </div>

              <div
                className="rounded-[22px] p-4 flex items-center justify-between gap-3 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.outline}`,
                }}
              >
                <div>
                  <p className="text-sm font-medium">Подгонять под VK (H.264)</p>
                  <p className="text-xs mt-0.5" style={{ color: palette.onSurfaceVariant }}>
                    Перекодирует VP9/AV1/HEVC/HDR в SDR H.264 MP4 для публикаций в группы VK
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setVkCompatMode((v) => !v)}
                  className="w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center"
                  style={{
                    backgroundColor: vkCompatMode ? palette.primary : '#18243E',
                    justifyContent: vkCompatMode ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full block"
                    style={{
                      backgroundColor: vkCompatMode ? palette.onPrimary : palette.onSurfaceVariant,
                    }}
                  />
                </button>
              </div>

              <div
                className="rounded-[22px] p-4 flex items-center justify-between gap-3 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.outline}`,
                }}
              >
                <div>
                  <p className="text-sm font-medium">Папки по площадкам</p>
                  <p className="text-xs mt-0.5" style={{ color: palette.onSurfaceVariant }}>
                    Movies/ClipVault/TikTok, Instagram, VK, Pinterest
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOrganizeByPlatform((v) => !v)}
                  className="w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center"
                  style={{
                    backgroundColor: organizeByPlatform ? palette.primary : '#18243E',
                    justifyContent: organizeByPlatform ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full block"
                    style={{
                      backgroundColor: organizeByPlatform
                        ? palette.onPrimary
                        : palette.onSurfaceVariant,
                    }}
                  />
                </button>
              </div>

              <div
                className="rounded-[22px] p-4 space-y-2.5 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.outline}`,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">Движок (yt-dlp + Aria2c x16)</p>
                    <p className="text-[11px] font-mono mt-0.5" style={{ color: palette.secondary }}>
                      Версия: {ytdlVersion}
                    </p>
                  </div>
                </div>
                <p className="text-xs" style={{ color: palette.onSurfaceVariant }}>
                  {ytdlStatus}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isUpdatingYtdl}
                    onClick={() => handleUpdateYtdlEngine(false)}
                    className="min-h-[38px] rounded-[12px] text-[11px] font-bold disabled:opacity-50"
                    style={{ backgroundColor: palette.secondary, color: palette.onSecondary }}
                  >
                    {isUpdatingYtdl ? 'Обновление...' : 'Обновить Stable'}
                  </button>
                  <button
                    type="button"
                    disabled={isUpdatingYtdl}
                    onClick={() => handleUpdateYtdlEngine(true)}
                    className="min-h-[38px] rounded-[12px] text-[11px] font-semibold disabled:opacity-50"
                    style={{
                      backgroundColor: palette.primaryContainer,
                      color: palette.primary,
                      border: `1px solid ${palette.outline}`,
                    }}
                  >
                    Nightly (свежий)
                  </button>
                </div>
              </div>

              <div
                className="rounded-[22px] p-4 space-y-2.5 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.outline}`,
                }}
              >
                <p className="text-sm font-medium">Качество по умолчанию</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: '2160p', label: '2160p · 4K' },
                    { id: '1080p', label: '1080p · FHD' },
                    { id: '720p', label: '720p · HD' },
                    { id: 'audio', label: 'M4A · Аудио' },
                  ].map((q) => {
                    const active = preferredQuality === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setPreferredQuality(q.id)}
                        className="min-h-[42px] rounded-[14px] px-3 text-xs font-semibold transition-colors"
                        style={{
                          backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                          color: active ? palette.primary : palette.onSurface,
                          border: active
                            ? `1px solid ${palette.primary}`
                            : '1px solid rgba(255, 255, 255, 0.10)',
                        }}
                      >
                        {q.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="rounded-[22px] p-4 space-y-2.5 backdrop-blur-xl"
                style={{
                  backgroundColor: palette.surface,
                  border: `1px solid ${palette.outline}`,
                }}
              >
                <p className="text-sm font-medium">Неоновая палитра</p>
                <div className="space-y-2">
                  {(Object.values(MATERIAL_PALETTES) as MaterialPalette[]).map((item) => {
                    const active = item.id === seed;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSeedChange(item.id)}
                        className="w-full min-h-[44px] rounded-[14px] px-3.5 flex items-center justify-between text-xs font-medium transition-colors"
                        style={{
                          backgroundColor: active ? item.primaryContainer : palette.surfaceLow,
                          color: active ? item.swatch : palette.onSurface,
                          border: active
                            ? `1px solid ${item.swatch}`
                            : '1px solid rgba(255, 255, 255, 0.10)',
                        }}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full inline-block shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${item.primary}, ${item.secondary}, ${item.danger})`,
                            }}
                          />
                          {item.label}
                        </span>
                        {active && <Check className="w-4 h-4" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Toast Snackbar inside phone */}
        {toastMessage && (
          <div className="absolute bottom-3 left-3 right-3 z-50 pointer-events-none">
            <div
              className="rounded-[14px] px-3.5 py-2.5 text-xs font-medium shadow-lg backdrop-blur-xl"
              style={{
                backgroundColor: palette.surfaceHigh,
                color: palette.onSurface,
                border: `1px solid ${palette.primary}`,
              }}
            >
              {toastMessage}
            </div>
          </div>
        )}

        {/* Batch Queue ModalBottomSheet */}
        {batchQueue.length > 0 && (() => {
          const dupCount = batchQueue.filter((b) => b.isDuplicate).length;
          const targetCount = batchSkipDupes
            ? batchQueue.filter((b) => !b.isDuplicate).length
            : batchQueue.length;
          return (
            <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#03060E]/75 backdrop-blur-[4px]">
              <div
                className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-3 shadow-2xl max-h-[90%] overflow-y-auto studio-scroll backdrop-blur-2xl"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(16, 27, 54, 0.96) 0%, rgba(8, 13, 28, 0.99) 100%)',
                  borderTop: `1px solid ${palette.primary}`,
                }}
              >
                <div
                  className="w-10 h-1 rounded-full mx-auto"
                  style={{
                    background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary}, ${palette.danger})`,
                  }}
                />
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display text-base font-semibold">
                      Пакетная загрузка ({batchQueue.length})
                    </h3>
                    <p className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                      По 2 ролика одновременно в фоне
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBatchQueue([])}
                    aria-label="Закрыть очередь"
                    className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center hover:bg-white/5"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {dupCount > 0 && (
                  <div
                    className="rounded-[14px] px-3 py-2 flex items-center justify-between gap-2"
                    style={{
                      backgroundColor: 'rgba(255, 183, 3, 0.14)',
                      border: '1px solid rgba(255, 183, 3, 0.55)',
                    }}
                  >
                    <span className="text-[11px] font-medium text-[#FFD166]">
                      Пропускать дубликаты ({dupCount})
                    </span>
                    <button
                      type="button"
                      onClick={() => setBatchSkipDupes((v) => !v)}
                      className="text-[11px] font-bold px-2.5 py-1 rounded-lg"
                      style={{
                        backgroundColor: batchSkipDupes ? '#00FF9D' : 'rgba(255,255,255,0.12)',
                        color: batchSkipDupes ? '#021C11' : '#FFFFFF',
                      }}
                    >
                      {batchSkipDupes ? 'Да' : 'Нет'}
                    </button>
                  </div>
                )}

                <div className="space-y-1.5 max-h-44 overflow-y-auto studio-scroll">
                  {batchQueue.map((item, idx) => (
                    <div
                      key={item.url}
                      className="rounded-[12px] px-3 py-2 flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: palette.surfaceLow,
                        border: item.isDuplicate
                          ? '1px solid rgba(255, 183, 3, 0.5)'
                          : '1px solid rgba(255, 255, 255, 0.1)',
                      }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold" style={{ color: palette.primary }}>
                            {idx + 1}. {PLATFORM_LABELS[item.platform]}
                          </span>
                          {item.isDuplicate && (
                            <span className="text-[10px] font-semibold text-[#FFD166]">
                              {batchSkipDupes ? 'пропустится' : 'повторно'}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono truncate" style={{ color: palette.onSurfaceVariant }}>
                          {item.url}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setBatchQueue((prev) => prev.filter((x) => x.url !== item.url))
                        }
                        className="p-1 text-[#FF2E63]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: '2160p', label: '4K' },
                    { id: '1080p', label: '1080p' },
                    { id: '720p', label: '720p' },
                    { id: 'audio', label: 'M4A' },
                  ].map((q) => {
                    const active = batchQualityId === q.id;
                    return (
                      <button
                        key={q.id}
                        type="button"
                        onClick={() => setBatchQualityId(q.id)}
                        className="min-h-[34px] rounded-[10px] text-[11px] font-semibold"
                        style={{
                          backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                          color: active ? palette.primary : palette.onSurface,
                          border: active ? `1px solid ${palette.primary}` : '1px solid rgba(255,255,255,0.1)',
                        }}
                      >
                        {q.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={targetCount === 0}
                  onClick={handleStartBatchDownload}
                  className="w-full min-h-[46px] rounded-[14px] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-45"
                  style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                >
                  <Download className="w-4 h-4" />
                  <span>{targetCount > 0 ? `Скачать все (${targetCount})` : 'Нет новых ссылок'}</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* Playlist ModalBottomSheet (YouTube & VK Видео) */}
        {playlistSheetOpen && (() => {
          const plPlatform = inspectedPlaylist?.platform || 'youtube';
          const plAccent = plPlatform === 'vk' ? '#4C8DFF' : '#FF2E63';
          return (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#03060E]/75 backdrop-blur-[4px]">
            <div
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-2.5 shadow-2xl max-h-[92%] overflow-y-auto studio-scroll backdrop-blur-2xl"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16, 27, 54, 0.96) 0%, rgba(8, 13, 28, 0.99) 100%)',
                borderTop: `1px solid ${plAccent}`,
              }}
            >
              <div
                className="w-10 h-1 rounded-full mx-auto"
                style={{
                  background: `linear-gradient(90deg, ${plAccent}, ${palette.primary}, ${palette.secondary})`,
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold truncate">
                    {inspectedPlaylist?.title || 'Плейлист'}
                  </h3>
                  <p className="text-[11px] truncate" style={{ color: palette.onSurfaceVariant }}>
                    {playlistLoading
                      ? 'Загружаем список видео плейлиста...'
                      : inspectedPlaylist
                      ? `${inspectedPlaylist.author} · ${inspectedPlaylist.entries.length} видео`
                      : 'Проверка плейлиста'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPlaylistSheetOpen(false)}
                  aria-label="Закрыть плейлист"
                  className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center hover:bg-white/5 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {playlistLoading && (
                <div
                  className="rounded-[16px] p-4 text-xs"
                  style={{
                    backgroundColor: palette.surfaceLow,
                    color: palette.onSurfaceVariant,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  Получение списка роликов плейлиста...
                </div>
              )}

              {playlistError && !playlistLoading && (
                <div
                  className="rounded-[16px] p-4 text-xs"
                  style={{
                    backgroundColor: 'rgba(255, 46, 99, 0.16)',
                    color: '#FFD4DF',
                    border: '1px solid rgba(255, 46, 99, 0.55)',
                  }}
                >
                  {playlistError}
                </div>
              )}

              {inspectedPlaylist && !playlistLoading && (() => {
                const entries = inspectedPlaylist.entries;
                const duplicateIds = entries
                  .filter((e) => tasks.some((t) => t.videoKey === `${inspectedPlaylist.platform}:${e.videoId}`))
                  .map((e) => e.videoId);
                return (
                  <>
                    <div className="flex gap-1.5">
                      {duplicateIds.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlaylistSelectedIds(
                              entries
                                .filter((e) => !duplicateIds.includes(e.videoId))
                                .map((e) => e.videoId)
                            )
                          }
                          className="flex-1 min-h-[32px] rounded-[10px] text-[10px] font-semibold"
                          style={{
                            backgroundColor: palette.secondaryContainer,
                            color: palette.secondary,
                            border: '1px solid rgba(0,255,157,0.42)',
                          }}
                        >
                          Только новые
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPlaylistSelectedIds(entries.map((e) => e.videoId))}
                        className="flex-1 min-h-[32px] rounded-[10px] text-[10px] font-semibold"
                        style={{
                          backgroundColor: palette.primaryContainer,
                          color: palette.primary,
                          border: `1px solid ${palette.outline}`,
                        }}
                      >
                        Выбрать все
                      </button>
                      <button
                        type="button"
                        onClick={() => setPlaylistSelectedIds([])}
                        className="flex-1 min-h-[32px] rounded-[10px] text-[10px] font-semibold"
                        style={{
                          backgroundColor: palette.surfaceLow,
                          color: palette.onSurfaceVariant,
                          border: '1px solid rgba(255,255,255,0.12)',
                        }}
                      >
                        Снять все
                      </button>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto studio-scroll">
                      {entries.map((entry) => {
                        const checked = playlistSelectedIds.includes(entry.videoId);
                        const isDupe = duplicateIds.includes(entry.videoId);
                        return (
                          <button
                            key={entry.videoId}
                            type="button"
                            onClick={() =>
                              setPlaylistSelectedIds((prev) =>
                                checked
                                  ? prev.filter((id) => id !== entry.videoId)
                                  : [...prev, entry.videoId]
                              )
                            }
                            className="w-full rounded-[12px] p-2 flex items-center gap-2 text-left"
                            style={{
                              backgroundColor: checked ? palette.primaryContainer : palette.surfaceLow,
                              border: checked
                                ? `1px solid ${palette.primary}`
                                : '1px solid rgba(255,255,255,0.10)',
                            }}
                          >
                            <span
                              className="text-[10px] font-bold w-4 shrink-0 text-center"
                              style={{ color: palette.primary }}
                            >
                              {entry.index}
                            </span>
                            <img
                              src={entry.thumbnailUrl}
                              alt={entry.title}
                              referrerPolicy="no-referrer"
                              className="w-12 h-8 rounded-[6px] object-cover shrink-0 bg-[#0A1428]"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-medium line-clamp-1">{entry.title}</p>
                              <div className="flex items-center gap-1.5 text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                                <span className="truncate">
                                  {entry.author} · {entry.duration}
                                </span>
                                {isDupe && (
                                  <span className="text-[#FFD166] font-semibold shrink-0">
                                    в галерее
                                  </span>
                                )}
                              </div>
                            </div>
                            {checked ? (
                              <CheckSquare className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                            ) : (
                              <Square className="w-4 h-4 shrink-0 text-white/45" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div
                      className="rounded-[12px] px-3 py-2 flex items-center justify-between gap-2"
                      style={{
                        backgroundColor: palette.surfaceLow,
                        border: '1px solid rgba(0,255,157,0.35)',
                      }}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FolderOpen className="w-4 h-4 shrink-0" style={{ color: palette.secondary }} />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold truncate">Отдельная папка плейлиста</p>
                          <p className="text-[9px] truncate" style={{ color: palette.onSurfaceVariant }}>
                            ClipVault/{inspectedPlaylist.title.slice(0, 22)}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPlaylistSubfolderEnabled((v) => !v)}
                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg shrink-0"
                        style={{
                          backgroundColor: playlistSubfolderEnabled ? '#00FF9D' : 'rgba(255,255,255,0.12)',
                          color: playlistSubfolderEnabled ? '#021C11' : '#FFFFFF',
                        }}
                      >
                        {playlistSubfolderEnabled ? 'Да' : 'Нет'}
                      </button>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {[
                        { id: '2160p', label: '4K' },
                        { id: '1080p', label: '1080p' },
                        { id: '720p', label: '720p' },
                        { id: 'audio', label: 'M4A' },
                      ].map((q) => {
                        const active = playlistQualityId === q.id;
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => setPlaylistQualityId(q.id)}
                            className="min-h-[34px] rounded-[10px] text-[11px] font-semibold"
                            style={{
                              backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                              color: active ? palette.primary : palette.onSurface,
                              border: active
                                ? `1px solid ${palette.primary}`
                                : '1px solid rgba(255,255,255,0.1)',
                            }}
                          >
                            {q.label}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={playlistSelectedIds.length === 0}
                      onClick={handleStartPlaylistDownload}
                      className="w-full min-h-[46px] rounded-[14px] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-45"
                      style={{ backgroundColor: palette.primary, color: palette.onPrimary }}
                    >
                      <Download className="w-4 h-4" />
                      <span>
                        {playlistSelectedIds.length > 0
                          ? `Скачать выбранные (${playlistSelectedIds.length})`
                          : 'Выберите хотя бы 1 видео'}
                      </span>
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
          );
        })()}

        {/* Frosted Glass Clipboard ModalBottomSheet */}
        {sheetOpen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#03060E]/70 backdrop-blur-[4px]">
            <div
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-3 shadow-2xl max-h-[92%] overflow-y-auto studio-scroll backdrop-blur-2xl"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16, 27, 54, 0.94) 0%, rgba(8, 13, 28, 0.98) 100%)',
                borderTop: `1px solid ${palette.primary}`,
              }}
            >
              <div
                className="w-10 h-1 rounded-full mx-auto"
                style={{
                  background: `linear-gradient(90deg, ${palette.primary}, ${palette.secondary}, ${palette.danger})`,
                }}
              />

              <div className="flex items-center justify-between">
                <h3 className="font-display text-base font-semibold">
                  Ссылка из буфера обмена
                </h3>
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  aria-label="Закрыть окно"
                  className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {sheetLoading && (
                <div
                  className="rounded-[18px] p-4 text-xs"
                  style={{
                    backgroundColor: palette.surfaceLow,
                    color: palette.onSurfaceVariant,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  Определение площадки и доступных форматов MP4...
                </div>
              )}

              {sheetError && !sheetLoading && (
                <div
                  className="rounded-[18px] p-4 text-xs space-y-2"
                  style={{
                    backgroundColor: 'rgba(255, 46, 99, 0.16)',
                    color: '#FFD4DF',
                    border: '1px solid rgba(255, 46, 99, 0.55)',
                  }}
                >
                  <p className="font-medium">{sheetError}</p>
                </div>
              )}

              {inspectedVideo && !sheetLoading && (() => {
                const duplicateMatch = tasks.find(
                  (t) => t.videoKey === `${inspectedVideo.platform}:${inspectedVideo.videoId}`
                );
                return (
                <>
                  {duplicateMatch && (
                    <div
                      className="rounded-[16px] p-3 flex items-center justify-between gap-2.5"
                      style={{
                        backgroundColor: 'rgba(255, 46, 99, 0.14)',
                        border: '1px solid rgba(255, 183, 3, 0.65)',
                      }}
                    >
                      <div className="flex items-start gap-2 min-w-0">
                        <AlertTriangle className="w-4 h-4 text-[#FFB703] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#FFD166]">
                            {duplicateMatch.completed
                              ? `Видео уже скачано (${duplicateMatch.qualityLabel})`
                              : 'Видео уже скачивается сейчас'}
                          </p>
                          <p className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                            Можно сразу открыть готовое или скачать копию
                          </p>
                        </div>
                      </div>
                      {duplicateMatch.completed && (
                        <button
                          type="button"
                          onClick={() => {
                            setSheetOpen(false);
                            openVideoPlayer(duplicateMatch);
                          }}
                          className="text-[11px] font-bold px-2.5 py-1.5 rounded-lg shrink-0"
                          style={{
                            backgroundColor: 'rgba(0, 255, 157, 0.16)',
                            color: '#00FF9D',
                          }}
                        >
                          Открыть
                        </button>
                      )}
                    </div>
                  )}

                  <div
                    className="rounded-[18px] p-3 flex gap-3 items-center"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      border: `1px solid ${palette.outline}`,
                    }}
                  >
                    <img
                      src={inspectedVideo.thumbnailUrl}
                      alt={inspectedVideo.title}
                      referrerPolicy="no-referrer"
                      className="w-20 h-14 rounded-[12px] object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold leading-snug line-clamp-2">
                        {inspectedVideo.title}
                      </p>
                      <p
                        className="text-[11px] mt-1 truncate tabular-nums"
                        style={{ color: palette.onSurfaceVariant }}
                      >
                        {PLATFORM_LABELS[inspectedVideo.platform]} · {inspectedVideo.author} ·{' '}
                        {inspectedVideo.duration}
                      </p>
                    </div>
                  </div>

                  {/* Cover & Subtitles Quick Export */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveCover(inspectedVideo.platform)}
                      className="min-h-[38px] rounded-[12px] text-[11px] font-semibold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: 'rgba(0, 229, 255, 0.12)',
                        color: palette.primary,
                        border: '1px solid rgba(0, 229, 255, 0.42)',
                      }}
                    >
                      <Image className="w-3.5 h-3.5" />
                      <span>Обложка JPG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveSubtitles(inspectedVideo.platform)}
                      className="min-h-[38px] rounded-[12px] text-[11px] font-semibold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: 'rgba(0, 255, 157, 0.12)',
                        color: palette.secondary,
                        border: '1px solid rgba(0, 255, 157, 0.42)',
                      }}
                    >
                      <Captions className="w-3.5 h-3.5" />
                      <span>Субтитры SRT</span>
                    </button>
                  </div>

                  {inspectedVideo.playlistId && (
                    <button
                      type="button"
                      onClick={() =>
                        void openPlaylistSheet({
                          platform: inspectedVideo.platform,
                          playlistId: inspectedVideo.playlistId,
                          url: inspectedVideo.playlistUrl,
                        })
                      }
                      className="w-full min-h-[40px] rounded-[12px] text-xs font-semibold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor:
                          inspectedVideo.platform === 'vk'
                            ? 'rgba(76, 141, 255, 0.16)'
                            : 'rgba(255, 46, 99, 0.14)',
                        color: inspectedVideo.platform === 'vk' ? '#93C5FD' : '#FF8FA3',
                        border:
                          inspectedVideo.platform === 'vk'
                            ? '1px solid rgba(76, 141, 255, 0.55)'
                            : '1px solid rgba(255, 46, 99, 0.55)',
                      }}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Открыть весь плейлист {PLATFORM_LABELS[inspectedVideo.platform]}</span>
                    </button>
                  )}

                  <div
                    className="rounded-[16px] p-3 space-y-2"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      border: '1px solid rgba(0, 255, 157, 0.30)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="text-[11px] font-medium"
                        style={{ color: palette.onSurfaceVariant }}
                      >
                        Описание ролика
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyDescription(inspectedVideo.description, 'sheet-desc')
                        }
                        className="text-[11px] font-semibold flex items-center gap-1 px-2 py-1 rounded-lg"
                        style={{ color: '#00FF9D' }}
                      >
                        {copiedDescKey === 'sheet-desc' ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Скопировано</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Копировать</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p
                      className="text-[11px] leading-relaxed line-clamp-3 whitespace-pre-line"
                      style={{ color: palette.onSurfaceVariant }}
                    >
                      {inspectedVideo.description}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <p
                      className="text-[11px] font-medium px-1"
                      style={{ color: palette.onSurfaceVariant }}
                    >
                      Выберите качество сохранения
                    </p>
                    {inspectedVideo.qualities.map((q) => {
                      const active = q.id === selectedQualityId;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setSelectedQualityId(q.id)}
                          className="w-full min-h-[44px] rounded-[14px] px-3.5 py-2 flex items-center justify-between text-left transition-colors"
                          style={{
                            backgroundColor: active
                              ? palette.primaryContainer
                              : palette.surfaceLow,
                            color: active ? palette.primary : palette.onSurface,
                            border: active
                              ? `1px solid ${palette.primary}`
                              : '1px solid rgba(255, 255, 255, 0.10)',
                          }}
                        >
                          <div>
                            <p className="text-xs font-semibold">{q.label}</p>
                            <p className="text-[10px] opacity-80">{q.codec}</p>
                          </div>
                          <span className="text-xs font-medium tabular-nums">
                            {q.estimatedSize}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {duplicateMatch && !duplicateConfirmOpen ? (
                    <button
                      type="button"
                      onClick={() => setDuplicateConfirmOpen(true)}
                      className="w-full min-h-[48px] rounded-[16px] text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                      style={{
                        backgroundColor: '#FF2E63',
                        color: '#FFFFFF',
                        boxShadow: '0 8px 24px -6px rgba(255, 46, 99, 0.65)',
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Скачать повторно</span>
                    </button>
                  ) : duplicateMatch && duplicateConfirmOpen ? (
                    <div
                      className="rounded-[16px] p-3 space-y-2.5"
                      style={{
                        backgroundColor: 'rgba(255, 46, 99, 0.16)',
                        border: '1px solid rgba(255, 46, 99, 0.60)',
                      }}
                    >
                      <p className="text-xs font-medium text-white">
                        Этот ролик уже есть в приложении. Скачать ещё одну копию?
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setDuplicateConfirmOpen(false)}
                          className="min-h-[40px] rounded-[12px] text-xs font-semibold bg-white/10 text-white"
                        >
                          Отмена
                        </button>
                        <button
                          type="button"
                          onClick={handleStartDownload}
                          className="min-h-[40px] rounded-[12px] text-xs font-bold bg-[#FF2E63] text-white"
                        >
                          Да, скачать
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStartDownload}
                      className="w-full min-h-[48px] rounded-[16px] text-sm font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                      style={{
                        backgroundColor: palette.primary,
                        color: palette.onPrimary,
                        boxShadow: `0 8px 24px -6px ${palette.primary}`,
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Скачать в галерею</span>
                    </button>
                  )}
                </>
                );
              })()}
            </div>
          </div>
        )}

        {/* In-App Video Player & Copy Description Modal */}
        {playerTask && (
          <div
            className="absolute inset-0 z-40 flex flex-col backdrop-blur-2xl"
            style={{ backgroundColor: 'rgba(6, 10, 22, 0.96)' }}
          >
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ borderColor: palette.outline }}
            >
              <div className="min-w-0">
                <p className="text-xs font-semibold truncate">{playerTask.title}</p>
                <p className="text-[11px] truncate" style={{ color: palette.primary }}>
                  {PLATFORM_LABELS[playerTask.platform]} · {playerTask.qualityLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlayerTask(null)}
                aria-label="Закрыть плеер"
                className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center hover:bg-white/5 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto studio-scroll">
              <div className="relative aspect-video bg-black overflow-hidden">
                <img
                  src={playerTask.thumbnailUrl}
                  alt={playerTask.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-1000"
                  style={{
                    transform: isPlaying ? 'scale(1.04)' : 'scale(1)',
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent flex flex-col justify-between p-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setIsMuted((m) => !m)}
                      aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
                      className="w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center"
                    >
                      {isMuted ? (
                        <VolumeX className="w-4 h-4" />
                      ) : (
                        <Volume2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setIsPlaying((p) => !p)}
                        aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
                        className="w-9 h-9 rounded-full flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: palette.primary,
                          color: palette.onPrimary,
                        }}
                      >
                        {isPlaying ? (
                          <Pause className="w-4 h-4 fill-current" />
                        ) : (
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        )}
                      </button>

                      <input
                        type="range"
                        min={0}
                        max={playerTask.durationSeconds}
                        value={currentPlaySec}
                        onChange={(e) => setCurrentPlaySec(Number(e.target.value))}
                        aria-label="Перемотка видео"
                        className="flex-1 accent-current cursor-pointer h-1.5"
                        style={{ color: palette.primary }}
                      />

                      <span className="text-[11px] text-white font-mono tabular-nums shrink-0">
                        {formatSeconds(currentPlaySec)} / {playerTask.duration}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => void handleShareTask(playerTask)}
                    className="min-h-[44px] rounded-[14px] text-xs font-bold flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.onPrimary,
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Поделиться</span>
                  </button>
                  {!playerTask.isAudio && (
                    <button
                      type="button"
                      onClick={() => openMediaTools(playerTask)}
                      className="min-h-[44px] rounded-[14px] text-xs font-semibold flex items-center justify-center gap-1.5"
                      style={{
                        backgroundColor: 'rgba(168, 85, 247, 0.20)',
                        color: '#E9D5FF',
                        border: '1px solid rgba(192, 132, 252, 0.55)',
                      }}
                    >
                      <Wand2 className="w-3.5 h-3.5" />
                      <span>Редактор</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveCover(playerTask.platform)}
                    className="min-h-[38px] rounded-[12px] text-[11px] font-semibold flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(0, 229, 255, 0.12)',
                      color: palette.primary,
                      border: '1px solid rgba(0, 229, 255, 0.42)',
                    }}
                  >
                    <Image className="w-3.5 h-3.5" />
                    <span>Обложка JPG</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveSubtitles(playerTask.platform)}
                    className="min-h-[38px] rounded-[12px] text-[11px] font-semibold flex items-center justify-center gap-1.5"
                    style={{
                      backgroundColor: 'rgba(0, 255, 157, 0.12)',
                      color: palette.secondary,
                      border: '1px solid rgba(0, 255, 157, 0.42)',
                    }}
                  >
                    <Captions className="w-3.5 h-3.5" />
                    <span>Субтитры SRT</span>
                  </button>
                </div>

                <div
                  className="rounded-[20px] p-4 space-y-3 backdrop-blur-xl"
                  style={{
                    backgroundColor: palette.surface,
                    border: '1px solid rgba(0, 255, 157, 0.34)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold">Описание видео</p>
                    <span className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                      {playerTask.author}
                    </span>
                  </div>

                  <p
                    className="text-xs leading-relaxed whitespace-pre-line select-text"
                    style={{ color: palette.onSurfaceVariant }}
                  >
                    {playerTask.description}
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyDescription(playerTask.description, `player-${playerTask.id}`)
                    }
                    className="w-full min-h-[44px] rounded-[14px] text-xs font-bold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: '#00FF9D',
                      color: '#021C11',
                    }}
                  >
                    {copiedDescKey === `player-${playerTask.id}` ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Описание скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Скопировать описание</span>
                      </>
                    )}
                  </button>
                </div>

                <div
                  className="rounded-[18px] px-4 py-3 space-y-1"
                  style={{
                    backgroundColor: palette.surfaceLow,
                    border: `1px solid ${palette.outline}`,
                  }}
                >
                  <p className="text-[11px]" style={{ color: palette.onSurfaceVariant }}>
                    Файл в галерее ({playerTask.sizeLabel})
                  </p>
                  <p className="text-[11px] font-mono break-all" style={{ color: palette.primary }}>
                    {playerTask.albumPath}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDeleteGalleryItem(playerTask.id)}
                  className="w-full min-h-[44px] rounded-[14px] text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  style={{
                    backgroundColor: 'rgba(255, 46, 99, 0.14)',
                    color: '#FF2E63',
                    border: '1px solid rgba(255, 46, 99, 0.55)',
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Удалить видео из галереи</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Local Media3 / FFmpeg Tools Bottom Sheet */}
        {toolTargetTask && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#03060E]/70 backdrop-blur-[4px]">
            <div
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-2.5 border-t max-h-[88%] overflow-y-auto studio-scroll backdrop-blur-2xl"
              style={{
                backgroundColor: palette.surfaceHigh,
                borderColor: 'rgba(192, 132, 252, 0.45)',
              }}
            >
              <div
                className="w-10 h-1 rounded-full mx-auto"
                style={{
                  background: `linear-gradient(90deg, #C084FC, ${palette.primary}, ${palette.secondary})`,
                }}
              />
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold">Локальный редактор (Media3)</h3>
                  <p className="text-[11px] truncate" style={{ color: palette.onSurfaceVariant }}>
                    {toolTargetTask.title} · {toolTargetTask.sizeLabel}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setToolTargetTask(null)}
                  className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center hover:bg-white/5"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => openTaskInStudio(toolTargetTask)}
                className="w-full min-h-[42px] rounded-[14px] text-xs font-bold flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: 'rgba(168, 85, 247, 0.24)',
                  color: '#F3E8FF',
                  border: '1px solid #C084FC',
                }}
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>Открыть в Видеостудии (таймлайн, фильтры, текст)</span>
              </button>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setToolAction('compress')}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5"
                  style={{
                    backgroundColor:
                      toolAction === 'compress' ? palette.primaryContainer : palette.surfaceLow,
                    border:
                      toolAction === 'compress'
                        ? `1px solid ${palette.primary}`
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Wand2 className="w-4 h-4 shrink-0" style={{ color: palette.primary }} />
                  <div>
                    <p className="text-xs font-semibold">Сжать для отправки (720p H.264)</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Оптимизация под VK, Telegram и мессенджеры
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setToolAction('trim')}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5"
                  style={{
                    backgroundColor:
                      toolAction === 'trim' ? 'rgba(192,132,252,0.18)' : palette.surfaceLow,
                    border:
                      toolAction === 'trim'
                        ? '1px solid rgba(192,132,252,0.75)'
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Scissors className="w-4 h-4 shrink-0 text-[#D8B4FE]" />
                  <div>
                    <p className="text-xs font-semibold">Обрезать по краям</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Вырезать нужный фрагмент ролика
                    </p>
                  </div>
                </button>

                {toolAction === 'trim' && (
                  <div
                    className="rounded-[14px] p-3 space-y-2"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      border: '1px solid rgba(192,132,252,0.45)',
                    }}
                  >
                    <p className="text-[11px] font-semibold text-[#E9D5FF] tabular-nums">
                      Фрагмент: {formatSeconds(trimStartSec)} — {formatSeconds(trimEndSec)}
                    </p>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(2, toolTargetTask.durationSeconds - 2)}
                      value={trimStartSec}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setTrimStartSec(Math.min(next, trimEndSec - 2));
                      }}
                      className="w-full accent-[#C084FC]"
                    />
                    <input
                      type="range"
                      min={Math.min(toolTargetTask.durationSeconds, trimStartSec + 2)}
                      max={Math.max(4, toolTargetTask.durationSeconds)}
                      value={trimEndSec}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        setTrimEndSec(Math.max(next, trimStartSec + 2));
                      }}
                      className="w-full accent-[#00E5FF]"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setToolAction('mute')}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5"
                  style={{
                    backgroundColor:
                      toolAction === 'mute' ? 'rgba(255,46,99,0.18)' : palette.surfaceLow,
                    border:
                      toolAction === 'mute'
                        ? '1px solid rgba(255,46,99,0.75)'
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <VolumeX className="w-4 h-4 shrink-0 text-[#FF2E63]" />
                  <div>
                    <p className="text-xs font-semibold">Убрать звук (без аудио)</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Чистый видеоряд без аудиодорожки
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setToolAction('speed')}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5"
                  style={{
                    backgroundColor:
                      toolAction === 'speed' ? 'rgba(56,189,248,0.18)' : palette.surfaceLow,
                    border:
                      toolAction === 'speed'
                        ? '1px solid #38BDF8'
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Gauge className="w-4 h-4 shrink-0 text-[#38BDF8]" />
                  <div>
                    <p className="text-xs font-semibold">Изменить скорость (0.5x – 2.0x)</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Ускорение или замедление с сохранением звука
                    </p>
                  </div>
                </button>

                {toolAction === 'speed' && (
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0.5, 1.25, 1.5, 2.0].map((spd) => {
                      const active = speedMultiplier === spd;
                      return (
                        <button
                          key={spd}
                          type="button"
                          onClick={() => setSpeedMultiplier(spd)}
                          className="min-h-[34px] rounded-[10px] text-xs font-semibold"
                          style={{
                            backgroundColor: active
                              ? 'rgba(56,189,248,0.24)'
                              : palette.surfaceLow,
                            color: active ? '#7DD3FC' : palette.onSurface,
                            border: active
                              ? '1px solid #38BDF8'
                              : '1px solid rgba(255,255,255,0.10)',
                          }}
                        >
                          {spd}x
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setToolAction('concat')}
                  disabled={availableConcatClips.length === 0}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5 disabled:opacity-45"
                  style={{
                    backgroundColor:
                      toolAction === 'concat' ? 'rgba(255,183,3,0.18)' : palette.surfaceLow,
                    border:
                      toolAction === 'concat'
                        ? '1px solid #FFB703'
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Layers className="w-4 h-4 shrink-0 text-[#FFB703]" />
                  <div>
                    <p className="text-xs font-semibold">Склеить 2–3 клипа в один</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Объединяет текущий ролик с другими видео из галереи
                    </p>
                  </div>
                </button>

                {toolAction === 'concat' && (
                  <div
                    className="rounded-[14px] p-2.5 space-y-1.5"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      border: '1px solid rgba(255,183,3,0.45)',
                    }}
                  >
                    <p className="text-[10px] font-semibold text-[#FFD166] truncate">
                      1. {toolTargetTask.title}
                    </p>
                    {availableConcatClips.map((clip) => {
                      const idx = concatClipIds.indexOf(clip.id);
                      const checked = idx >= 0;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => {
                            setConcatClipIds((prev) =>
                              checked
                                ? prev.filter((x) => x !== clip.id)
                                : prev.length < 2
                                ? [...prev, clip.id]
                                : prev
                            );
                          }}
                          className="w-full rounded-[10px] px-2.5 py-1.5 flex items-center justify-between gap-2 text-left text-[11px]"
                          style={{
                            backgroundColor: checked
                              ? 'rgba(255,183,3,0.20)'
                              : 'rgba(255,255,255,0.04)',
                            border: checked
                              ? '1px solid rgba(255,183,3,0.65)'
                              : '1px solid rgba(255,255,255,0.08)',
                          }}
                        >
                          <span className="truncate">
                            {checked ? `${idx + 2}. ${clip.title}` : clip.title}
                          </span>
                          {checked ? (
                            <CheckSquare className="w-3.5 h-3.5 text-[#FFB703] shrink-0" />
                          ) : (
                            <Square className="w-3.5 h-3.5 text-white/50 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setToolAction('audio')}
                  className="w-full rounded-[14px] p-2.5 text-left flex items-center gap-2.5"
                  style={{
                    backgroundColor:
                      toolAction === 'audio' ? palette.secondaryContainer : palette.surfaceLow,
                    border:
                      toolAction === 'audio'
                        ? `1px solid ${palette.secondary}`
                        : '1px solid rgba(255,255,255,0.1)',
                  }}
                >
                  <Music className="w-4 h-4 shrink-0" style={{ color: palette.secondary }} />
                  <div>
                    <p className="text-xs font-semibold">Вырезать только звук (M4A)</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Сохранит аудиодорожку в Music/ClipVault
                    </p>
                  </div>
                </button>
              </div>

              <button
                type="button"
                onClick={handleApplyMediaTool}
                disabled={toolAction === 'concat' && concatClipIds.length === 0}
                className="w-full min-h-[46px] rounded-[14px] text-xs font-bold disabled:opacity-45"
                style={{
                  backgroundColor: palette.primary,
                  color: palette.onPrimary,
                }}
              >
                Выполнить и сохранить копию
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Neon Glass Bottom NavigationBar */}
      <nav
        aria-label="Навигация приложения"
        className="relative z-10 grid grid-cols-4 px-1.5 pt-2 pb-4 backdrop-blur-xl"
        style={{
          backgroundColor: 'rgba(8, 14, 28, 0.88)',
          borderTop: '1px solid rgba(0, 229, 255, 0.25)',
        }}
      >
        {[
          { id: 'downloads' as const, label: 'Загрузки', icon: Download, color: '#00E5FF' },
          { id: 'gallery' as const, label: 'Галерея', icon: FolderOpen, color: '#00FF9D' },
          { id: 'editor' as const, label: 'Редактор', icon: Wand2, color: '#D8B4FE' },
          { id: 'settings' as const, label: 'Тема', icon: SlidersHorizontal, color: '#FF2E63' },
        ].map((tab) => {
          const IconComp = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setPlayerTask(null);
                setActiveTab(tab.id);
              }}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px]"
            >
              <span
                className="px-3 py-1 rounded-full transition-colors"
                style={{
                  backgroundColor: active ? `${tab.color}24` : 'transparent',
                  color: active ? tab.color : palette.onSurfaceVariant,
                  border: active ? `1px solid ${tab.color}55` : '1px solid transparent',
                }}
              >
                <IconComp className="w-4 h-4" />
              </span>
              <span
                className="text-[10px] font-medium whitespace-nowrap"
                style={{
                  color: active ? tab.color : palette.onSurfaceVariant,
                }}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
