import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clipboard,
  Download,
  Film,
  FolderOpen,
  Play,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';

export type MaterialSeedId = 'lavender' | 'ocean' | 'sage' | 'amber';

export interface MaterialPalette {
  id: MaterialSeedId;
  label: string;
  swatch: string;
  primary: string;
  onPrimary: string;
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
  lavender: {
    id: 'lavender',
    label: 'Лавандовая ночь',
    swatch: '#D0BCFF',
    primary: '#D0BCFF',
    onPrimary: '#381E72',
    primaryContainer: '#4F378B',
    onPrimaryContainer: '#EADDFF',
    secondaryContainer: '#4A4458',
    onSecondaryContainer: '#E8DEF8',
    background: '#111318',
    surfaceLow: '#191C22',
    surface: '#1E2129',
    surfaceHigh: '#282C36',
    onSurface: '#E6E1E5',
    onSurfaceVariant: '#CAC4D0',
    outline: '#363A45',
  },
  ocean: {
    id: 'ocean',
    label: 'Глубокий океан',
    swatch: '#9ECAFF',
    primary: '#9ECAFF',
    onPrimary: '#003258',
    primaryContainer: '#00497D',
    onPrimaryContainer: '#D1E4FF',
    secondaryContainer: '#2D3C4E',
    onSecondaryContainer: '#D6E4F7',
    background: '#101418',
    surfaceLow: '#181C22',
    surface: '#1D2229',
    surfaceHigh: '#272D36',
    onSurface: '#E2E2E6',
    onSurfaceVariant: '#C2C7CF',
    outline: '#353C46',
  },
  sage: {
    id: 'sage',
    label: 'Шалфей и мох',
    swatch: '#A6D3B8',
    primary: '#A6D3B8',
    onPrimary: '#0F3824',
    primaryContainer: '#254F39',
    onPrimaryContainer: '#C2EFD4',
    secondaryContainer: '#2B3D34',
    onSecondaryContainer: '#D1E8D9',
    background: '#101412',
    surfaceLow: '#181D1A',
    surface: '#1D2320',
    surfaceHigh: '#262E2A',
    onSurface: '#E1E3E0',
    onSurfaceVariant: '#C0C9C2',
    outline: '#343D38',
  },
  amber: {
    id: 'amber',
    label: 'Тёплый янтарь',
    swatch: '#FFB870',
    primary: '#FFB870',
    onPrimary: '#4A2800',
    primaryContainer: '#693C00',
    onPrimaryContainer: '#FFDCBE',
    secondaryContainer: '#443628',
    onSecondaryContainer: '#F7DEC8',
    background: '#151310',
    surfaceLow: '#1E1B17',
    surface: '#24201B',
    surfaceHigh: '#2E2923',
    onSurface: '#EAE1D9',
    onSurfaceVariant: '#D1C4B8',
    outline: '#3F3830',
  },
};

export interface QualityOption {
  id: string;
  label: string;
  codec: string;
  estimatedSize: string;
}

export interface InspectedVideo {
  platform: 'youtube' | 'instagram' | 'rutube';
  videoId: string;
  canonicalUrl: string;
  title: string;
  author: string;
  duration: string;
  thumbnailUrl: string;
  qualities: QualityOption[];
}

export interface DownloadTask {
  id: string;
  title: string;
  author: string;
  platform: 'youtube' | 'instagram' | 'rutube';
  qualityLabel: string;
  sizeLabel: string;
  duration: string;
  progress: number;
  speedLabel: string;
  statusText: string;
  completed: boolean;
  thumbnailUrl: string;
  savedAt: string;
  albumPath: string;
}

const DEFAULT_THUMBNAILS: Record<'youtube' | 'instagram' | 'rutube', string> = {
  youtube: '/src/assets/images/thumb_youtube_fjord_1796828264319.jpg',
  instagram: '/src/assets/images/thumb_instagram_tokyo_1796828265445.jpg',
  rutube: '/src/assets/images/thumb_rutube_studio_1796828264623.jpg',
};

const PLATFORM_LABELS: Record<'youtube' | 'instagram' | 'rutube', string> = {
  youtube: 'YouTube',
  instagram: 'Instagram',
  rutube: 'Rutube',
};

const INITIAL_GALLERY_TASKS: DownloadTask[] = [
  {
    id: 'seed-yt-1',
    title: 'Норвежские фьорды в сумерках — съёмка с дрона 4K',
    author: 'Nordic Lens',
    platform: 'youtube',
    qualityLabel: '2160p 4K',
    sizeLabel: '284.0 MB',
    duration: '04:32',
    progress: 100,
    speedLabel: 'Готово',
    statusText: 'Сохранено в Movies/ClipVault',
    completed: true,
    thumbnailUrl: DEFAULT_THUMBNAILS.youtube,
    savedAt: 'Сегодня, 14:18',
    albumPath: 'Movies/ClipVault/fjord_twilight_4k.mp4',
  },
  {
    id: 'seed-ig-1',
    title: 'Ночной дождь в Синдзюку · Reels 60fps',
    author: '@tokyo.frames',
    platform: 'instagram',
    qualityLabel: '1080p Full HD',
    sizeLabel: '42.6 MB',
    duration: '00:48',
    progress: 100,
    speedLabel: 'Готово',
    statusText: 'Сохранено в Movies/ClipVault',
    completed: true,
    thumbnailUrl: DEFAULT_THUMBNAILS.instagram,
    savedAt: 'Сегодня, 12:04',
    albumPath: 'Movies/ClipVault/shinjuku_rain_reel.mp4',
  },
  {
    id: 'seed-rt-1',
    title: 'Минималистичное рабочее место для звука и кода',
    author: 'Studio Craft',
    platform: 'rutube',
    qualityLabel: '1080p Full HD',
    sizeLabel: '96.4 MB',
    duration: '06:15',
    progress: 100,
    speedLabel: 'Готово',
    statusText: 'Сохранено в Movies/ClipVault',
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
  const [preferredQuality, setPreferredQuality] = useState('1080p');
  const [tasks, setTasks] = useState<DownloadTask[]>(INITIAL_GALLERY_TASKS);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetLoading, setSheetLoading] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [inspectedVideo, setInspectedVideo] = useState<InspectedVideo | null>(null);
  const [selectedQualityId, setSelectedQualityId] = useState('1080p');

  const [galleryPreview, setGalleryPreview] = useState<DownloadTask | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const lastHandledClipboardRef = useRef<string>('');

  const showPhoneToast = (message: string) => {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2800);
  };

  const inspectAndPrompt = async (rawUrl: string) => {
    const trimmed = rawUrl.trim();
    if (!trimmed) return;

    setSheetOpen(true);
    setSheetLoading(true);
    setSheetError(null);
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

      const platform = data.platform as 'youtube' | 'instagram' | 'rutube';
      const qualities = (data.qualities || []) as QualityOption[];
      const hasPreferred = qualities.some((q) => q.id === preferredQuality);
      setSelectedQualityId(hasPreferred ? preferredQuality : qualities[0]?.id || '1080p');

      setInspectedVideo({
        platform,
        videoId: data.videoId,
        canonicalUrl: data.canonicalUrl,
        title: data.title,
        author: data.author,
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
        showPhoneToast('Вставьте ссылку вручную или нажмите тест буфера справа');
        return;
      }
      const clipText = (await navigator.clipboard.readText()).trim();
      if (!clipText) {
        showPhoneToast('Буфер обмена пуст');
        return;
      }
      if (/https?:\/\/(www\.|m\.)?(youtube\.com|youtu\.be|instagram\.com|rutube\.ru)/i.test(clipText)) {
        lastHandledClipboardRef.current = clipText;
        void inspectAndPrompt(clipText);
      } else {
        setUrlInput(clipText);
        showPhoneToast('В буфере нет ссылки YouTube, Instagram или Rutube');
      }
    } catch {
      showPhoneToast('Браузер ограничил доступ к буферу — используйте кнопки справа');
    }
  };

  const handleStartDownload = () => {
    if (!inspectedVideo) return;
    const chosenQuality =
      inspectedVideo.qualities.find((q) => q.id === selectedQualityId) ||
      inspectedVideo.qualities[0];

    const taskId = `dl-${Date.now()}`;
    const newTask: DownloadTask = {
      id: taskId,
      title: inspectedVideo.title,
      author: inspectedVideo.author,
      platform: inspectedVideo.platform,
      qualityLabel: chosenQuality.label,
      sizeLabel: chosenQuality.estimatedSize,
      duration: inspectedVideo.duration,
      progress: 8,
      speedLabel: '14.2 МБ/с',
      statusText: 'Загрузка потока...',
      completed: false,
      thumbnailUrl: inspectedVideo.thumbnailUrl,
      savedAt: 'Только что',
      albumPath: `Movies/ClipVault/${inspectedVideo.platform}_${inspectedVideo.videoId}.mp4`,
    };

    setTasks((prev) => [newTask, ...prev]);
    setSheetOpen(false);
    setUrlInput('');
    setActiveTab('downloads');

    const stepInterval = window.setInterval(() => {
      setTasks((prev) =>
        prev.map((item) => {
          if (item.id !== taskId || item.completed) return item;
          const nextProgress = Math.min(100, item.progress + 18);
          if (nextProgress >= 100) {
            window.clearInterval(stepInterval);
            showPhoneToast('Видео сохранено в галерею (Movies/ClipVault)');
            return {
              ...item,
              progress: 100,
              completed: true,
              speedLabel: 'Готово',
              statusText: 'Сохранено в Movies/ClipVault',
            };
          }
          const stageText =
            nextProgress > 78 ? 'Сборка MP4 (FFmpeg)...' : `Загрузка ${nextProgress}%`;
          return {
            ...item,
            progress: nextProgress,
            speedLabel: nextProgress > 78 ? 'FFmpeg' : '18.6 МБ/с',
            statusText: stageText,
          };
        })
      );
    }, 340);
  };

  const handleDeleteGalleryItem = (id: string) => {
    setTasks((prev) => prev.filter((item) => item.id !== id));
    if (galleryPreview?.id === id) setGalleryPreview(null);
    showPhoneToast('Удалено из галереи');
  };

  const completedTasks = tasks.filter((t) => t.completed);

  return (
    <div
      className="relative mx-auto w-full max-w-[388px] rounded-[44px] border-[6px] border-[#262932] shadow-2xl overflow-hidden select-none"
      style={{ backgroundColor: palette.background, color: palette.onSurface }}
    >
      {/* Android Status Bar */}
      <div className="flex items-center justify-between px-6 pt-3.5 pb-2 text-[11px] font-medium tabular-nums">
        <span>14:30</span>
        <div className="h-4 w-4 rounded-full bg-black border border-white/10" aria-hidden="true" />
        <div className="flex items-center gap-1.5" style={{ color: palette.onSurfaceVariant }}>
          <span>5G</span>
          <span>94%</span>
        </div>
      </div>

      {/* Main Scrollable App Viewport */}
      <div className="relative h-[640px] flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto studio-scroll px-4 pb-6">
          {activeTab === 'downloads' && (
            <div className="space-y-4 pt-2">
              <div>
                <h2 className="font-display text-[22px] font-semibold tracking-tight leading-tight">
                  ClipVault
                </h2>
                <p className="text-xs mt-1" style={{ color: palette.onSurfaceVariant }}>
                  YouTube · Instagram · Rutube — прямо в галерею
                </p>
              </div>

              {/* Input Card */}
              <div
                className="rounded-[24px] p-3.5 space-y-3"
                style={{ backgroundColor: palette.surface }}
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
                    className="w-full rounded-[16px] px-3.5 py-2.5 text-sm outline-none transition-colors"
                    style={{
                      backgroundColor: palette.surfaceLow,
                      color: palette.onSurface,
                      border: `1px solid ${palette.outline}`,
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleReadSystemClipboard}
                    className="min-h-[44px] rounded-[14px] px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] whitespace-nowrap"
                    style={{
                      backgroundColor: palette.secondaryContainer,
                      color: palette.onSecondaryContainer,
                    }}
                  >
                    <Clipboard className="w-3.5 h-3.5 shrink-0" />
                    <span>Из буфера</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void inspectAndPrompt(urlInput)}
                    disabled={!urlInput.trim()}
                    className="min-h-[44px] rounded-[14px] px-3 py-2 text-xs font-semibold flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] disabled:opacity-45 whitespace-nowrap"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.onPrimary,
                    }}
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Скачать</span>
                  </button>
                </div>
              </div>

              {/* Clipboard Status Strip */}
              <div
                className="rounded-[18px] px-3.5 py-2.5 flex items-center justify-between text-xs"
                style={{ backgroundColor: palette.surfaceLow }}
              >
                <span style={{ color: palette.onSurfaceVariant }}>
                  Автоперехват буфера: {autoClipboard ? 'включён' : 'выключен'}
                </span>
                <button
                  type="button"
                  onClick={() => setAutoClipboard((v) => !v)}
                  className="font-semibold px-2 py-1 rounded-lg"
                  style={{ color: palette.primary }}
                >
                  {autoClipboard ? 'Выкл' : 'Вкл'}
                </button>
              </div>

              {/* Tasks Queue */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-semibold" style={{ color: palette.onSurfaceVariant }}>
                    Очередь и недавние
                  </span>
                  <span className="text-xs tabular-nums" style={{ color: palette.onSurfaceVariant }}>
                    {tasks.length}
                  </span>
                </div>

                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="rounded-[20px] p-3 flex gap-3 items-center"
                    style={{ backgroundColor: palette.surfaceLow }}
                  >
                    <div className="relative w-16 h-12 rounded-[12px] overflow-hidden shrink-0 bg-black/40">
                      <img
                        src={task.thumbnailUrl}
                        alt={task.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[13px] font-medium leading-snug truncate">{task.title}</p>
                      <p
                        className="text-[11px] truncate tabular-nums"
                        style={{ color: palette.onSurfaceVariant }}
                      >
                        {PLATFORM_LABELS[task.platform]} · {task.qualityLabel} · {task.speedLabel}
                      </p>
                      {!task.completed ? (
                        <div className="pt-1">
                          <div
                            className="h-1.5 w-full rounded-full overflow-hidden"
                            style={{ backgroundColor: palette.surfaceHigh }}
                          >
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: `${task.progress}%`,
                                backgroundColor: palette.primary,
                              }}
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] truncate" style={{ color: palette.primary }}>
                          {task.statusText}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'gallery' && (
            <div className="space-y-4 pt-2">
              <div>
                <h2 className="font-display text-[22px] font-semibold tracking-tight">
                  Галерея
                </h2>
                <p className="text-xs mt-1" style={{ color: palette.onSurfaceVariant }}>
                  Movies/ClipVault · {completedTasks.length} видео в высоком качестве
                </p>
              </div>

              {completedTasks.length === 0 ? (
                <div
                  className="rounded-[22px] p-6 text-center space-y-2"
                  style={{ backgroundColor: palette.surface }}
                >
                  <Film className="w-7 h-7 mx-auto opacity-70" />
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
                      className="rounded-[22px] overflow-hidden"
                      style={{ backgroundColor: palette.surface }}
                    >
                      <button
                        type="button"
                        onClick={() => setGalleryPreview(item)}
                        className="relative w-full aspect-video block text-left group"
                      >
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex items-end justify-between p-3">
                          <span className="text-xs font-medium text-white tabular-nums">
                            {item.duration} · {item.qualityLabel}
                          </span>
                          <span
                            className="w-9 h-9 rounded-full flex items-center justify-center transition-transform group-hover:scale-105"
                            style={{
                              backgroundColor: palette.primaryContainer,
                              color: palette.onPrimaryContainer,
                            }}
                          >
                            <Play className="w-4 h-4 fill-current ml-0.5" />
                          </span>
                        </div>
                      </button>

                      <div className="p-3.5 flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-medium leading-snug line-clamp-1">
                            {item.title}
                          </p>
                          <p
                            className="text-xs mt-1 tabular-nums truncate"
                            style={{ color: palette.onSurfaceVariant }}
                          >
                            {PLATFORM_LABELS[item.platform]} · {item.sizeLabel} · {item.savedAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteGalleryItem(item.id)}
                          aria-label="Удалить из галереи"
                          className="min-h-[40px] min-w-[40px] rounded-full flex items-center justify-center shrink-0 hover:bg-white/5"
                          style={{ color: palette.onSurfaceVariant }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4 pt-2">
              <div>
                <h2 className="font-display text-[22px] font-semibold tracking-tight">
                  Настройки
                </h2>
                <p className="text-xs mt-1" style={{ color: palette.onSurfaceVariant }}>
                  Динамическая палитра Material You и параметры сохранения
                </p>
              </div>

              {/* Auto clipboard toggle */}
              <div
                className="rounded-[22px] p-4 flex items-center justify-between gap-3"
                style={{ backgroundColor: palette.surface }}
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
                    backgroundColor: autoClipboard ? palette.primary : palette.surfaceHigh,
                    justifyContent: autoClipboard ? 'flex-end' : 'flex-start',
                  }}
                >
                  <span
                    className="w-5 h-5 rounded-full block"
                    style={{
                      backgroundColor: autoClipboard
                        ? palette.onPrimary
                        : palette.onSurfaceVariant,
                    }}
                  />
                </button>
              </div>

              {/* Preferred quality */}
              <div
                className="rounded-[22px] p-4 space-y-2.5"
                style={{ backgroundColor: palette.surface }}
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
                          color: active ? palette.onPrimaryContainer : palette.onSurface,
                        }}
                      >
                        {q.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Material You Theme Seed Picker */}
              <div
                className="rounded-[22px] p-4 space-y-2.5"
                style={{ backgroundColor: palette.surface }}
              >
                <p className="text-sm font-medium">Тональная схема Material You</p>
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
                          backgroundColor: active ? palette.primaryContainer : palette.surfaceLow,
                          color: active ? palette.onPrimaryContainer : palette.onSurface,
                        }}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            className="w-4 h-4 rounded-full inline-block shrink-0"
                            style={{ backgroundColor: item.swatch }}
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
          <div className="absolute bottom-3 left-3 right-3 z-30 pointer-events-none">
            <div
              className="rounded-[14px] px-3.5 py-2.5 text-xs font-medium shadow-lg"
              style={{
                backgroundColor: palette.surfaceHigh,
                color: palette.onSurface,
                border: `1px solid ${palette.outline}`,
              }}
            >
              {toastMessage}
            </div>
          </div>
        )}

        {/* Material 3 Auto-Detected Clipboard ModalBottomSheet */}
        {sheetOpen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/60 backdrop-blur-[2px]">
            <div
              className="rounded-t-[28px] px-4 pt-2.5 pb-5 space-y-3.5 shadow-2xl max-h-[90%] overflow-y-auto studio-scroll"
              style={{ backgroundColor: palette.surfaceHigh }}
            >
              <div
                className="w-9 h-1 rounded-full mx-auto opacity-50"
                style={{ backgroundColor: palette.onSurfaceVariant }}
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
                  style={{ backgroundColor: palette.surface, color: palette.onSurfaceVariant }}
                >
                  Определение площадки и доступных форматов MP4...
                </div>
              )}

              {sheetError && !sheetLoading && (
                <div
                  className="rounded-[18px] p-4 text-xs space-y-2"
                  style={{ backgroundColor: '#3B2324', color: '#F2B8B5' }}
                >
                  <p className="font-medium">{sheetError}</p>
                </div>
              )}

              {inspectedVideo && !sheetLoading && (
                <>
                  <div
                    className="rounded-[18px] p-3 flex gap-3 items-center"
                    style={{ backgroundColor: palette.surface }}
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
                              : palette.surface,
                            color: active ? palette.onPrimaryContainer : palette.onSurface,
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

                  <button
                    type="button"
                    onClick={handleStartDownload}
                    className="w-full min-h-[48px] rounded-[16px] text-sm font-semibold flex items-center justify-center gap-2 transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: palette.primary,
                      color: palette.onPrimary,
                    }}
                  >
                    <Download className="w-4 h-4" />
                    <span>Скачать в галерею</span>
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Gallery Video Preview Modal */}
        {galleryPreview && (
          <div className="absolute inset-0 z-40 flex flex-col justify-center bg-black/80 p-4">
            <div
              className="rounded-[24px] overflow-hidden shadow-2xl"
              style={{ backgroundColor: palette.surfaceHigh }}
            >
              <div className="relative aspect-video">
                <img
                  src={galleryPreview.thumbnailUrl}
                  alt={galleryPreview.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setGalleryPreview(null)}
                  aria-label="Закрыть просмотр"
                  className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-black/60 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 space-y-2">
                <p className="text-sm font-semibold leading-snug">{galleryPreview.title}</p>
                <p
                  className="text-xs tabular-nums"
                  style={{ color: palette.onSurfaceVariant }}
                >
                  {PLATFORM_LABELS[galleryPreview.platform]} · {galleryPreview.qualityLabel} ·{' '}
                  {galleryPreview.sizeLabel}
                </p>
                <p className="text-[11px] font-mono break-all" style={{ color: palette.primary }}>
                  {galleryPreview.albumPath}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Material 3 NavigationBar */}
      <nav
        aria-label="Навигация приложения"
        className="grid grid-cols-3 border-t px-2 pt-2 pb-4"
        style={{
          backgroundColor: palette.surfaceLow,
          borderColor: palette.outline,
        }}
      >
        {[
          { id: 'downloads' as const, label: 'Загрузки', icon: Download },
          { id: 'gallery' as const, label: 'Галерея', icon: FolderOpen },
          { id: 'settings' as const, label: 'Тема', icon: SlidersHorizontal },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className="flex flex-col items-center justify-center gap-1 min-h-[48px]"
            >
              <span
                className="px-4 py-1 rounded-full transition-colors"
                style={{
                  backgroundColor: active ? palette.secondaryContainer : 'transparent',
                  color: active ? palette.onSecondaryContainer : palette.onSurfaceVariant,
                }}
              >
                <Icon className="w-4 h-4" />
              </span>
              <span
                className="text-[11px] font-medium whitespace-nowrap"
                style={{
                  color: active ? palette.onSurface : palette.onSurfaceVariant,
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
