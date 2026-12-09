import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Clipboard,
  Copy,
  Download,
  Film,
  FolderOpen,
  Music,
  Pause,
  Play,
  Scissors,
  Share2,
  SlidersHorizontal,
  Trash2,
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

export type PlatformId = 'youtube' | 'instagram' | 'rutube' | 'tiktok' | 'vk' | 'x';

export interface InspectedVideo {
  platform: PlatformId;
  videoId: string;
  canonicalUrl: string;
  title: string;
  author: string;
  description: string;
  duration: string;
  thumbnailUrl: string;
  qualities: QualityOption[];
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
  isAudio?: boolean;
  thumbnailUrl: string;
  savedAt: string;
  albumPath: string;
}

const DEFAULT_THUMBNAILS: Record<PlatformId, string> = {
  youtube: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
  instagram: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  rutube: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
  tiktok: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  vk: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
  x: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
};

const PLATFORM_LABELS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  rutube: 'Rutube',
  tiktok: 'TikTok',
  vk: 'VK Видео',
  x: 'X (Twitter)',
};

const PLATFORM_FOLDERS: Record<PlatformId, string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  rutube: 'Rutube',
  tiktok: 'TikTok',
  vk: 'VK',
  x: 'X',
};

const PLATFORM_DOT_COLORS: Record<PlatformId, string> = {
  youtube: '#FF2E63',
  instagram: '#FF4D88',
  rutube: '#00E5FF',
  tiktok: '#00F2EA',
  vk: '#4C8DFF',
  x: '#E2E8F0',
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
  const [activeTab, setActiveTab] = useState<'downloads' | 'gallery' | 'settings'>('downloads');
  const [urlInput, setUrlInput] = useState('');
  const [autoClipboard, setAutoClipboard] = useState(true);
  const [organizeByPlatform, setOrganizeByPlatform] = useState(false);
  const [preferredQuality, setPreferredQuality] = useState('1080p');
  const [tasks, setTasks] = useState<DownloadTask[]>(INITIAL_GALLERY_TASKS);
  const [toolTargetTask, setToolTargetTask] = useState<DownloadTask | null>(null);
  const [toolAction, setToolAction] = useState<'compress' | 'trim' | 'audio'>('compress');
  const [trimStartSec, setTrimStartSec] = useState(0);
  const [trimEndSec, setTrimEndSec] = useState(30);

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

  const inspectAndPrompt = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    setSheetOpen(true);
    setSheetLoading(true);
    setSheetError(null);
    setDuplicateConfirmOpen(false);
    setInspectedVideo(null);

    try {
      const response = await fetch('/api/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) {
        setSheetError(
          data.error || 'Не удалось распознать ссылку. Поддерживаются YouTube, Instagram и Rutube.'
        );
        setSheetLoading(false);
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
      const match = clipText.match(
        /(?:https?:\/\/)?(?:www\.|m\.|music\.|vm\.|vt\.|mobile\.)?(?:youtube\.com|youtu\.be|instagram\.com|rutube\.ru|tiktok\.com|vk\.com|vk\.ru|vkvideo\.ru|x\.com|twitter\.com)\/[^\s"<>]+/i
      );
      if (match) {
        const cleaned = match[0].replace(/[.,;!?)\]"']+$/, '');
        const normalized = /^https?:\/\//i.test(cleaned) ? cleaned : `https://${cleaned}`;
        lastHandledClipboardRef.current = normalized;
        setUrlInput(normalized);
        void inspectAndPrompt(normalized);
      } else {
        setUrlInput(clipText);
        showPhoneToast('В буфере нет ссылки YouTube, Instagram, TikTok, VK, X или Rutube');
      }
    } catch {
      showPhoneToast('Браузер ограничил доступ к буферу — используйте кнопки слева');
    }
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
    showPhoneToast(`Отправка «${task.title}» через системное меню Android`);
  };

  const openMediaTools = (task: DownloadTask) => {
    setPlayerTask(null);
    setToolTargetTask(task);
    setToolAction('compress');
    setTrimStartSec(0);
    setTrimEndSec(Math.max(4, task.durationSeconds));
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
        : ' · Аудио M4A';
    const newQualityLabel =
      toolAction === 'compress'
        ? '720p Компакт'
        : toolAction === 'trim'
        ? toolTargetTask.qualityLabel
        : 'M4A Аудио';
    const newMb =
      toolAction === 'compress'
        ? Math.max(6.4, Number((toolTargetTask.totalMb * 0.28).toFixed(1)))
        : toolAction === 'audio'
        ? Math.max(2.1, Number((toolTargetTask.totalMb * 0.09).toFixed(1)))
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

    const stepInterval = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== taskId || item.completed) return item;
          const nextProgress = Math.min(100, item.progress + 14);
          if (nextProgress >= 100) {
            window.clearInterval(stepInterval);
            showPhoneToast('Видео сохранено в галерею (Movies/ClipVault)');
            return {
              ...item,
              progress: 100,
              completed: true,
              speedLabel: 'Готово',
              etaLabel: '0с',
              stageLabel: 'Сохранено в Movies/ClipVault',
            };
          }
          const stageLabel =
            nextProgress >= 86
              ? 'Сохранение в галерею (MediaStore)...'
              : nextProgress >= 72
              ? 'Сборка видео и аудио (FFmpeg)...'
              : 'Загрузка видеопотока...';
          const remainingSec = Math.max(1, Math.ceil(((100 - nextProgress) / 100) * 6));
          return {
            ...item,
            progress: nextProgress,
            speedLabel: nextProgress >= 72 ? 'FFmpeg' : '18.6 МБ/с',
            etaLabel: `~${remainingSec}с`,
            stageLabel,
          };
        })
      );
    }, 360);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (playerTask?.id === id) setPlayerTask(null);
    showPhoneToast('Удалено из галереи');
  };

  const completedTasks = tasks.filter((t) => t.completed);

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
                <p className="text-xs pt-0.5" style={{ color: palette.onSurfaceVariant }}>
                  YouTube · Instagram · TikTok · VK · X · Rutube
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
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') void inspectAndPrompt(urlInput);
                    }}
                    placeholder="Вставьте ссылку на видео..."
                    className="w-full rounded-[16px] px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-[#7E90B5]"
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
                  Автоперехват буфера: {autoClipboard ? 'включён' : 'выключен'}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoClipboard((v) => !v)}
                  className="font-semibold px-2 py-1 rounded-lg"
                  style={{ color: autoClipboard ? '#00FF9D' : '#FF2E63' }}
                >
                  {autoClipboard ? 'Выкл' : 'Вкл'}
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

                <div className="grid grid-cols-3 gap-2">
                  {tasks.map((task) => {
                    const tileBorder = task.completed
                      ? 'rgba(0, 255, 157, 0.36)'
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
                            if (task.completed) openVideoPlayer(task);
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
                              className="absolute inset-0 bg-[#050A18]/60 flex items-center justify-center text-xs font-bold tabular-nums"
                              style={{ color: palette.primary }}
                            >
                              {task.progress}%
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

                        {task.completed && (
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
                                    background: `linear-gradient(90deg, ${palette.primary}, #00FF9D)`,
                                  }}
                                />
                              </div>
                              <p
                                className="text-[9px] font-medium truncate tabular-nums"
                                style={{ color: palette.primary }}
                              >
                                {task.speedLabel}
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
            <div className="space-y-4 pt-2">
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
                    Скачанные ролики автоматически появятся здесь и в системной галерее Android.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {completedTasks.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[22px] overflow-hidden backdrop-blur-xl"
                      style={{
                        background:
                          'linear-gradient(155deg, rgba(16, 28, 54, 0.74), rgba(8, 14, 28, 0.86))',
                        border: '1px solid rgba(0, 255, 157, 0.34)',
                        boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.12)',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openVideoPlayer(item)}
                        className="relative w-full aspect-video block text-left group"
                      >
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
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
                          <button
                            type="button"
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            aria-label="Удалить из галереи"
                            className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center shrink-0 hover:bg-[#FF2E63]/15 transition-colors"
                            style={{ color: '#FF2E63' }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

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
                              aria-label="Сжать, обрезать или извлечь звук"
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
                      </div>
                    </div>
                  ))}
                </div>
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
                  Стекломорфизм и неоновые акценты интерфейса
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
                  <p className="text-sm font-medium">Папки по площадкам</p>
                  <p className="text-xs mt-0.5" style={{ color: palette.onSurfaceVariant }}>
                    Movies/ClipVault/TikTok, Instagram, YouTube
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

        {/* Frosted Glass Clipboard ModalBottomSheet */}
        {sheetOpen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-[#03060E]/70 backdrop-blur-[4px]">
            <div
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-3.5 shadow-2xl max-h-[92%] overflow-y-auto studio-scroll backdrop-blur-2xl"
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
                      <span>Сжать / Обрезка</span>
                    </button>
                  )}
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
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-3 border-t max-h-[86%] overflow-y-auto studio-scroll backdrop-blur-2xl"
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
                  <h3 className="font-display text-sm font-semibold">Локальная обработка</h3>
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

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setToolAction('compress')}
                  className="w-full rounded-[14px] p-3 text-left flex items-center gap-2.5"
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
                    <p className="text-xs font-semibold">Сжать для отправки (720p MP4)</p>
                    <p className="text-[10px]" style={{ color: palette.onSurfaceVariant }}>
                      Уменьшает вес видео под Telegram и WhatsApp
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setToolAction('trim')}
                  className="w-full rounded-[14px] p-3 text-left flex items-center gap-2.5"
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
                  onClick={() => setToolAction('audio')}
                  className="w-full rounded-[14px] p-3 text-left flex items-center gap-2.5"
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
                className="w-full min-h-[46px] rounded-[14px] text-xs font-bold"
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
        className="relative z-10 grid grid-cols-3 px-2 pt-2 pb-4 backdrop-blur-xl"
        style={{
          backgroundColor: 'rgba(8, 14, 28, 0.88)',
          borderTop: '1px solid rgba(0, 229, 255, 0.25)',
        }}
      >
        {[
          { id: 'downloads' as const, label: 'Загрузки', icon: Download, color: '#00E5FF' },
          { id: 'gallery' as const, label: 'Галерея', icon: FolderOpen, color: '#00FF9D' },
          { id: 'settings' as const, label: 'Тема', icon: SlidersHorizontal, color: '#FF2E63' },
        ].map((tab) => {
          const Icon = tab.icon;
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
                className="px-4 py-1 rounded-full transition-colors"
                style={{
                  backgroundColor: active ? `${tab.color}24` : 'transparent',
                  color: active ? tab.color : palette.onSurfaceVariant,
                  border: active ? `1px solid ${tab.color}55` : '1px solid transparent',
                }}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span
                className="text-[11px] font-medium whitespace-nowrap"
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
