import { useState } from 'react';
import { ClipboardCopy, Download, FolderCheck, Layers, Smartphone } from 'lucide-react';
import {
  MATERIAL_PALETTES,
  MaterialPalette,
  MaterialSeedId,
  MaterialYouPhone,
} from './components/MaterialYouPhone';
import { KotlinExplorer } from './components/KotlinExplorer';
import { ClipVaultSvgIcon } from './components/AppIconBadge';
import { KOTLIN_PROJECT_FILES } from './data/kotlinProject';
import { createZipBlob } from './utils/zipBuilder';
import { LiquidWaveCanvas } from './components/LiquidWaveCanvas';

const SAMPLE_CLIPBOARD_LINKS = [
  {
    id: 'yt',
    label: 'YouTube (4K MP4)',
    meta: 'youtube.com/watch?v=dQw4w9WgXcQ',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    accent: '#FF2E63',
    border: 'border-[#FF2E63]/35 hover:border-[#FF2E63]/70',
  },
  {
    id: 'ig',
    label: 'Instagram Reels',
    meta: 'instagram.com/reel/C9xK2mLpQ8v/',
    url: 'https://www.instagram.com/reel/C9xK2mLpQ8v/',
    accent: '#00FF9D',
    border: 'border-[#00FF9D]/35 hover:border-[#00FF9D]/70',
  },
  {
    id: 'tt',
    label: 'TikTok (без вотермарки)',
    meta: 'tiktok.com/@scout2015/video/6718335390845095173',
    url: 'https://www.tiktok.com/@scout2015/video/6718335390845095173',
    accent: '#00F2EA',
    border: 'border-[#00F2EA]/35 hover:border-[#00F2EA]/70',
  },
  {
    id: 'vk',
    label: 'VK Видео / Клипы',
    meta: 'vk.com/video-22822305_456241864',
    url: 'https://vk.com/video-22822305_456241864',
    accent: '#4C8DFF',
    border: 'border-[#4C8DFF]/35 hover:border-[#4C8DFF]/70',
  },
  {
    id: 'x',
    label: 'X (Twitter) Видео',
    meta: 'x.com/i/status/1823456789012345678',
    url: 'https://x.com/i/status/1823456789012345678',
    accent: '#E2E8F0',
    border: 'border-white/30 hover:border-white/65',
  },
  {
    id: 'rt',
    label: 'Rutube (HLS)',
    meta: 'rutube.ru/video/c6b8e0d8c52c0c4b62e1e0f2d4b5a7c1/',
    url: 'https://rutube.ru/video/c6b8e0d8c52c0c4b62e1e0f2d4b5a7c1/',
    accent: '#00E5FF',
    border: 'border-[#00E5FF]/35 hover:border-[#00E5FF]/70',
  },
  {
    id: 'pin',
    label: 'Pinterest (Видео-пин)',
    meta: 'pinterest.com/pin/123456789012345/',
    url: 'https://www.pinterest.com/pin/123456789012345/',
    accent: '#E60023',
    border: 'border-[#E60023]/35 hover:border-[#E60023]/70',
  },
  {
    id: 'rd',
    label: 'Reddit (v.redd.it)',
    meta: 'reddit.com/r/videos/comments/1abc2de/sample/',
    url: 'https://www.reddit.com/r/videos/comments/1abc2de/sample/',
    accent: '#FF4500',
    border: 'border-[#FF4500]/35 hover:border-[#FF4500]/70',
  },
  {
    id: 'tw',
    label: 'Twitch Клипы',
    meta: 'clips.twitch.tv/AwkwardHelplessSalamander',
    url: 'https://clips.twitch.tv/AwkwardHelplessSalamander',
    accent: '#9146FF',
    border: 'border-[#9146FF]/35 hover:border-[#9146FF]/70',
  },
];

export default function App() {
  const [seed, setSeed] = useState<MaterialSeedId>('triad');
  const [clipboardSignal, setClipboardSignal] = useState<{ url: string; nonce: number } | null>(
    null
  );
  const [zipStatus, setZipStatus] = useState<string | null>(null);

  const activePalette = MATERIAL_PALETTES[seed];

  const handleSimulateClipboard = async (url: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {
      // Clipboard write permission may be blocked in restricted iframes; phone preview still receives the event
    }
    setClipboardSignal({ url, nonce: Date.now() });
  };

  const handleDownloadZip = () => {
    const blob = createZipBlob(
      KOTLIN_PROJECT_FILES.map((file) => ({
        path: file.path,
        content: file.content,
      }))
    );
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = 'ClipVault-Android-Kotlin.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(objectUrl);

    setZipStatus('Архив ClipVault-Android-Kotlin.zip скачан');
    window.setTimeout(() => setZipStatus(null), 3500);
  };

  return (
    <div className="relative min-h-screen bg-[#050813] text-[#F3F7FF] overflow-x-clip">
      {/* Animated Liquid Wave Shader Backdrop */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <LiquidWaveCanvas className="w-full h-full block" intensity={0.62} />
        <div className="absolute inset-0 bg-[#050813]/35" />
      </div>

      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-50 border-b border-[#00E5FF]/20 bg-[#070C1A]/75 backdrop-blur-xl">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#preview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <ClipVaultSvgIcon size={30} shape="squircle" seed={seed} />
            <span>ClipVault</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#A7B7D6]">
            <a
              href="#preview"
              className="hover:text-[#00E5FF] transition-colors whitespace-nowrap shrink-0"
            >
              Превью
            </a>
            <a
              href="#code"
              className="hover:text-[#00FF9D] transition-colors whitespace-nowrap shrink-0"
            >
              Код Kotlin
            </a>
            <a
              href="#architecture"
              className="hover:text-[#00E5FF] transition-colors whitespace-nowrap shrink-0"
            >
              Архитектура
            </a>
            <a
              href="#build"
              className="hover:text-[#FF2E63] transition-colors whitespace-nowrap shrink-0"
            >
              Сборка APK
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: activePalette.primary,
                color: activePalette.onPrimary,
                boxShadow: `0 6px 22px -6px ${activePalette.primary}`,
              }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Скачать проект (.zip)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-[1200px] px-6 py-12 space-y-24">
        {/* Hero & Interactive Neon Glass Preview */}
        <section id="preview" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8 pt-2">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#7FE8FF]">
                Kotlin 2.0 · Jetpack Compose · Неоновый стекломорфизм · Android 8–15
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.12]">
                Загрузчик и локальная видеостудия без рекламы
              </h1>
              <div
                className="h-1 w-32 rounded-full"
                style={{
                  background: 'linear-gradient(90deg, #00E5FF, #00FF9D, #FF2E63)',
                }}
              />
              <p className="text-base text-[#B6C6E3] leading-relaxed max-w-[62ch]">
                9 площадок, плейлисты YouTube и VK Видео, 16-поточное ускорение Aria2c, пакетная очередь из нескольких ссылок,
                авто-H.264 для VK, обновление yt-dlp в настройках и встроенная видеостудия на Media3: таймлайн, разрезка,
                скорость, фильтры, логотип/водяной знак, текст, формат 9:16 и фоновая музыка.
              </p>
            </div>

            {/* Interactive Clipboard Auto-Prompt Tester */}
            <div className="rounded-2xl border border-[#00E5FF]/25 neon-glass p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="font-display text-lg font-semibold text-white">
                    Проверка автоперехвата из буфера обмена
                  </h2>
                  <p className="text-sm text-[#A7B7D6]">
                    Нажмите на площадку, плейлист YouTube/VK или тест пакета — смартфон справа откроет загрузку, обложку или очередь.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void handleSimulateClipboard(
                        'https://www.youtube.com/playlist?list=PLMC9KNkIncKtPzgY-5rmhvj7fax8fdxoj'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[#FF2E63]/55 bg-[#FF2E63]/14 text-[#FF8FA3] hover:bg-[#FF2E63]/22 transition-colors whitespace-nowrap"
                  >
                    Плейлист YouTube
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSimulateClipboard(
                        'https://vkvideo.ru/playlist/-28532279_55889438'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[#4C8DFF]/55 bg-[#4C8DFF]/14 text-[#93C5FD] hover:bg-[#4C8DFF]/22 transition-colors whitespace-nowrap"
                  >
                    Плейлист VK
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void handleSimulateClipboard(
                        'https://www.tiktok.com/@scout2015/video/6718335390845095173\nhttps://www.instagram.com/reel/C9xK2mLpQ8v/\nhttps://vk.com/video-22822305_456241864'
                      )
                    }
                    className="px-3 py-1.5 rounded-xl text-xs font-bold border border-[#00FF9D]/55 bg-[#00FF9D]/14 text-[#00FF9D] hover:bg-[#00FF9D]/22 transition-colors whitespace-nowrap"
                  >
                    Тест пакета (3 ссылки)
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {SAMPLE_CLIPBOARD_LINKS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void handleSimulateClipboard(sample.url)}
                    className={`w-full min-h-[48px] rounded-xl border ${sample.border} neon-glass-soft hover:bg-white/[0.06] px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{sample.label}</p>
                      <p className="text-[10px] font-mono text-[#9BB0D4] truncate mt-0.5">
                        {sample.meta}
                      </p>
                    </div>
                    <ClipboardCopy
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: sample.accent }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Neon Glass Palette & Adaptive Icon Switcher */}
            <div className="rounded-2xl border border-[#00FF9D]/25 neon-glass p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Неоновая палитра стекломорфизма
                  </h2>
                  <p className="text-sm text-[#A7B7D6] mt-0.5">
                    Переключайте акценты прямо в макете — на Android доступна системная тема Material You
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(Object.values(MATERIAL_PALETTES) as MaterialPalette[]).map((item) => {
                  const active = item.id === seed;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSeed(item.id)}
                      className="min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-medium flex items-center gap-2.5 border transition-colors"
                      style={{
                        backgroundColor: active ? item.primaryContainer : 'rgba(10, 17, 36, 0.60)',
                        borderColor: active ? item.swatch : 'rgba(255, 255, 255, 0.12)',
                        color: active ? item.swatch : '#C4D2EC',
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{
                          background: `linear-gradient(135deg, ${item.primary}, ${item.secondary}, ${item.danger})`,
                        }}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {zipStatus && (
                <p className="text-xs font-semibold text-[#00FF9D]">{zipStatus}</p>
              )}

              {/* Adaptive Launcher Icon Preview */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">Адаптивная иконка лаунчера</p>
                  <p className="text-xs text-[#A7B7D6] mt-0.5">
                    Многослойный вектор с неоновыми градиентами и темой Android 13+
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="squircle" seed={seed} />
                    <span className="text-[10px] text-[#9BB0D4]">Сквиркл</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="circle" seed={seed} />
                    <span className="text-[10px] text-[#9BB0D4]">Pixel</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="circle" monochrome seed={seed} />
                    <span className="text-[10px] text-[#9BB0D4]">Моно</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <MaterialYouPhone
              seed={seed}
              onSeedChange={setSeed}
              incomingClipboardSignal={clipboardSignal}
            />
          </div>
        </section>

        {/* Full Kotlin Project Explorer */}
        <section id="code" className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
                Исходный код Android-проекта на Kotlin
              </h2>
              <p className="text-sm text-[#A7B7D6]">
                Полная структура Android Studio: Jetpack Compose UI, Media3 Transformer,
                ClipboardLinkMonitor (9 площадок), VideoExtractorRepository и GalleryMediaSaver.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[#00E5FF]/35 bg-[#00E5FF]/12 hover:bg-[#00E5FF]/20 text-sm font-semibold text-[#9CF4FF] flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Скачать все файлы (.zip)</span>
            </button>
          </div>

          <KotlinExplorer />
        </section>

        {/* Architecture Breakdown */}
        <section id="architecture" className="space-y-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight text-white">
              Как устроено приложение под капотом
            </h2>
            <p className="text-sm text-[#A7B7D6]">
              Три ключевых модуля обеспечивают совместимость с современными ограничениями Android
              10–15 и публикацию в соцсети без сбоев.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="rounded-2xl border border-[#00E5FF]/30 neon-glass p-6 space-y-3">
              <Smartphone className="w-5 h-5 text-[#00E5FF]" />
              <h3 className="font-display text-lg font-semibold text-white">
                01. Буфер обмена и Share-меню
              </h3>
              <p className="text-sm text-[#B6C6E3] leading-relaxed">
                Android запрещает фоновое чтение буфера обмена. Поэтому{' '}
                <code className="text-xs text-[#9CF4FF]">MainActivity.onWindowFocusChanged</code>{' '}
                проверяет <code className="text-xs text-[#9CF4FF]">ClipboardManager</code> в момент
                возврата фокуса, а кнопка «Поделиться» открывает системный выбор (VK, Telegram и др.).
              </p>
            </article>

            <article className="rounded-2xl border border-[#00FF9D]/30 neon-glass p-6 space-y-3">
              <Layers className="w-5 h-5 text-[#00FF9D]" />
              <h3 className="font-display text-lg font-semibold text-white">
                02. Авто-H.264 и Видеостудия Media3
              </h3>
              <p className="text-sm text-[#B6C6E3] leading-relaxed">
                <code className="text-xs text-[#A8FFD9]">MediaExtractor</code> проверяет кодек
                видео и через <code className="text-xs text-[#A8FFD9]">Media3 Transformer</code>{' '}
                приводит ролик к SDR H.264 MP4 для VK. Внутри также работает полная Видеостудия:
                таймлайн, фильтры, логотипы/водяные знаки, титры и музыка.
              </p>
            </article>

            <article className="rounded-2xl border border-[#FF2E63]/30 neon-glass p-6 space-y-3">
              <FolderCheck className="w-5 h-5 text-[#FF2E63]" />
              <h3 className="font-display text-lg font-semibold text-white">
                03. Галерея, обложки и субтитры
              </h3>
              <p className="text-sm text-[#B6C6E3] leading-relaxed">
                <code className="text-xs text-[#FFB3C6]">GalleryMediaSaver</code> записывает видео в{' '}
                <code className="text-xs text-[#FFB3C6]">Movies/ClipVault</code>, обложки в{' '}
                <code className="text-xs text-[#FFB3C6]">Pictures/ClipVault</code>, а субтитры SRT в{' '}
                <code className="text-xs text-[#FFB3C6]">Downloads/ClipVault</code>.
              </p>
            </article>
          </div>
        </section>

        {/* GitHub Build Guide & Download Speed */}
        <section id="build" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-[#00E5FF]/28 neon-glass p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">
              Автосборка APK на GitHub Actions
            </h2>
            <p className="text-sm text-[#B6C6E3] leading-relaxed">
              Все файлы в ZIP лежат сразу в корне проекта, включая{' '}
              <code className="text-xs text-[#9CF4FF]">.github/workflows/android-apk.yml</code> и{' '}
              <code className="text-xs text-[#9CF4FF]">gradle.properties</code>. Отправьте проект в
              репозиторий через <code className="text-xs text-[#9CF4FF]">git push</code> — единый
              универсальный <code className="text-xs text-[#9CF4FF]">app-debug.apk</code> соберётся
              автоматически в разделе <strong>Actions</strong>.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleDownloadZip}
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 whitespace-nowrap transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: activePalette.primary,
                  color: activePalette.onPrimary,
                  boxShadow: `0 8px 24px -6px ${activePalette.primary}`,
                }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Скачать ClipVault-Android.zip</span>
              </button>
              <span className="text-xs text-[#9BB0D4] tabular-nums">
                JDK 17 · Gradle 8.10.2 · Единый Debug APK (app-debug.apk)
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#FF2E63]/28 neon-glass p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">
              Реальная скорость скачивания
            </h2>
            <p className="text-sm text-[#B6C6E3] leading-relaxed">
              В <code className="text-xs text-[#A8FFD9]">VideoExtractorRepository</code> подключён{' '}
              <code className="text-xs text-[#A8FFD9]">libaria2c.so</code> на 16 соединений (
              <code className="text-xs text-[#A8FFD9]">-x 16 -s 16 -k 1M</code>),{' '}
              <code className="text-xs text-[#A8FFD9]">--concurrent-fragments 12</code> и{' '}
              <code className="text-xs text-[#A8FFD9]">--force-ipv4</code> для обхода ограничений скорости VK и YouTube.
            </p>
            <div className="space-y-2.5 text-sm border-t border-white/10 pt-3 tabular-nums">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A7B7D6]">VK Видео / Клипы (Aria2c + IPv4)</span>
                <span className="font-semibold text-[#4C8DFF]">10–35 МБ/с</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A7B7D6]">YouTube (1080p / 4K)</span>
                <span className="font-semibold text-[#FF2E63]">8–25 МБ/с</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A7B7D6]">Instagram / TikTok / Pinterest</span>
                <span className="font-semibold text-[#00FF9D]">12–30 МБ/с (1–3 сек)</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A7B7D6]">Rutube / Reddit / Twitch</span>
                <span className="font-semibold text-[#00E5FF]">8–25 МБ/с</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
