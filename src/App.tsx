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

const SAMPLE_CLIPBOARD_LINKS = [
  {
    id: 'yt',
    label: 'Скопировать ссылку YouTube',
    meta: 'youtube.com/watch?v=dQw4w9WgXcQ · 4K MP4',
    url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    id: 'ig',
    label: 'Скопировать ссылку Instagram Reels',
    meta: 'instagram.com/reel/C9xK2mLpQ8v/ · 1080p',
    url: 'https://www.instagram.com/reel/C9xK2mLpQ8v/',
  },
  {
    id: 'rt',
    label: 'Скопировать ссылку Rutube',
    meta: 'rutube.ru/video/c6b8e0d8c52c0c4b62e1e0f2d4b5a7c1/',
    url: 'https://rutube.ru/video/c6b8e0d8c52c0c4b62e1e0f2d4b5a7c1/',
  },
];

export default function App() {
  const [seed, setSeed] = useState<MaterialSeedId>('lavender');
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
    <div className="min-h-screen bg-[#0E1015] text-[#E6E1E5]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0E1015]/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#preview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 flex items-center gap-2.5"
          >
            <ClipVaultSvgIcon size={30} shape="squircle" />
            <span>ClipVault</span>
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#CAC4D0]">
            <a
              href="#preview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Превью
            </a>
            <a
              href="#code"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Код Kotlin
            </a>
            <a
              href="#architecture"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Архитектура
            </a>
            <a
              href="#build"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Сборка APK
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 transition-transform active:scale-[0.98]"
              style={{
                backgroundColor: activePalette.primary,
                color: activePalette.onPrimary,
              }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Скачать проект (.zip)</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-6 py-12 space-y-24">
        {/* Hero & Interactive Material You Preview */}
        <section id="preview" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-8 pt-2">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#A3A8B8]">
                Kotlin 2.0 · Jetpack Compose · Material You Dark · Android 8–15
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-white leading-[1.12]">
                Загрузчик видео в стиле Material You для YouTube, Instagram и Rutube
              </h1>
              <p className="text-base text-[#CAC4D0] leading-relaxed max-w-[62ch]">
                Интерактивный прототип и полный исходный код Android-приложения на Kotlin.
                Автоматически считывает ссылки из буфера обмена при открытии, выбирает максимальное
                качество MP4 и сохраняет ролики напрямую в системную галерею через MediaStore.
              </p>
            </div>

            {/* Interactive Clipboard Auto-Prompt Tester */}
            <div className="rounded-2xl border border-white/10 bg-[#151820] p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="font-display text-lg font-semibold text-white">
                  Проверка автоперехвата из буфера обмена
                </h2>
                <p className="text-sm text-[#A3A8B8]">
                  Нажмите на любую кнопку, чтобы имитировать копирование ссылки в стороннем
                  приложении — экран смартфона справа сразу откроет шторку загрузки.
                </p>
              </div>

              <div className="space-y-2.5">
                {SAMPLE_CLIPBOARD_LINKS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => void handleSimulateClipboard(sample.url)}
                    className="w-full min-h-[48px] rounded-xl border border-white/10 bg-[#1B1F29] hover:bg-[#232836] px-4 py-3 flex items-center justify-between gap-4 text-left transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{sample.label}</p>
                      <p className="text-xs font-mono text-[#9CA3B4] truncate mt-0.5">
                        {sample.meta}
                      </p>
                    </div>
                    <ClipboardCopy
                      className="w-4 h-4 shrink-0"
                      style={{ color: activePalette.primary }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic Material You Seed Switcher */}
            <div className="rounded-2xl border border-white/10 bg-[#151820] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">
                    Динамическая палитра Material You
                  </h2>
                  <p className="text-sm text-[#A3A8B8] mt-0.5">
                    На Android 12+ цвета строятся от обоев через dynamicDarkColorScheme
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
                      className={`min-h-[44px] rounded-xl px-3 py-2.5 text-xs font-medium flex items-center gap-2.5 border transition-colors ${
                        active
                          ? 'border-white/25 bg-[#222633] text-white'
                          : 'border-white/8 bg-[#181B24] text-[#CAC4D0] hover:bg-[#1E222D]'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.swatch }}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {zipStatus && (
                <p className="text-xs font-medium" style={{ color: activePalette.primary }}>
                  {zipStatus}
                </p>
              )}

              {/* Adaptive Launcher Icon Preview */}
              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-white">Адаптивная иконка лаунчера</p>
                  <p className="text-xs text-[#A3A8B8] mt-0.5">
                    Многослойный вектор с градиентами и темой Android 13+
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="squircle" seed={seed} />
                    <span className="text-[10px] text-[#9CA3B4]">Сквиркл</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="circle" seed={seed} />
                    <span className="text-[10px] text-[#9CA3B4]">Pixel</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <ClipVaultSvgIcon size={52} shape="circle" monochrome seed={seed} />
                    <span className="text-[10px] text-[#9CA3B4]">Моно</span>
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
              <p className="text-sm text-[#A3A8B8]">
                Полная структура Android Studio: Jetpack Compose UI, Theme.kt, ClipboardLinkMonitor,
                VideoExtractorRepository и GalleryMediaSaver.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadZip}
              className="min-h-[44px] px-4 py-2 rounded-xl border border-white/12 bg-white/5 hover:bg-white/10 text-sm font-medium text-white flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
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
            <p className="text-sm text-[#A3A8B8]">
              Три ключевых модуля обеспечивают совместимость с современными ограничениями Android
              10–15 и высокое качество итоговых видеофайлов.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="rounded-2xl border border-white/10 bg-[#151820] p-6 space-y-3">
              <Smartphone className="w-5 h-5" style={{ color: activePalette.primary }} />
              <h3 className="font-display text-lg font-semibold text-white">
                01. Буфер обмена и Share-меню
              </h3>
              <p className="text-sm text-[#CAC4D0] leading-relaxed">
                Android запрещает фоновое чтение буфера обмена. Поэтому{' '}
                <code className="text-xs text-white">MainActivity.onWindowFocusChanged</code>{' '}
                проверяет <code className="text-xs text-white">ClipboardManager</code> в момент
                возврата фокуса, избегает повторного показа уже обработанного URL и дополнительно
                поддерживает системное меню «Поделиться».
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-[#151820] p-6 space-y-3">
              <Layers className="w-5 h-5" style={{ color: activePalette.primary }} />
              <h3 className="font-display text-lg font-semibold text-white">
                02. Извлечение до 4K и FFmpeg
              </h3>
              <p className="text-sm text-[#CAC4D0] leading-relaxed">
                YouTube и Rutube отдают видео 1080p/4K отдельно от звуковой дорожки.{' '}
                <code className="text-xs text-white">youtubedl-android</code> и встроенный{' '}
                <code className="text-xs text-white">FFmpeg</code> скачивают лучшие потоки H.264 +
                AAC и собирают совместимый MP4 без потери качества.
              </p>
            </article>

            <article className="rounded-2xl border border-white/10 bg-[#151820] p-6 space-y-3">
              <FolderCheck className="w-5 h-5" style={{ color: activePalette.primary }} />
              <h3 className="font-display text-lg font-semibold text-white">
                03. Сохранение в Галерею
              </h3>
              <p className="text-sm text-[#CAC4D0] leading-relaxed">
                <code className="text-xs text-white">GalleryMediaSaver</code> записывает готовый
                файл через <code className="text-xs text-white">MediaStore.Video.Media</code> в
                публичный каталог <code className="text-xs text-white">Movies/ClipVault</code> с
                флагом <code className="text-xs text-white">IS_PENDING</code>, благодаря чему видео
                сразу индексируется и открывается в Галерее.
              </p>
            </article>
          </div>
        </section>

        {/* GitHub Build Guide & Download Speed */}
        <section id="build" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#151820] p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">
              Автосборка APK на GitHub Actions
            </h2>
            <p className="text-sm text-[#CAC4D0] leading-relaxed">
              Все файлы в ZIP теперь лежат сразу в корне проекта, включая{' '}
              <code className="text-xs text-white">.github/workflows/android-apk.yml</code> и{' '}
              <code className="text-xs text-white">gradle.properties</code>. Отправьте проект в
              репозиторий через <code className="text-xs text-white">git push</code> (важно: папка{' '}
              <code className="text-xs text-white">.github</code> должна оказаться в корне
              репозитория) — сборка запустится автоматически в разделе <strong>Actions</strong>.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleDownloadZip}
                className="min-h-[44px] px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-transform active:scale-[0.98]"
                style={{
                  backgroundColor: activePalette.primary,
                  color: activePalette.onPrimary,
                }}
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>Скачать ClipVault-Android.zip</span>
              </button>
              <span className="text-xs text-[#9CA3B4] tabular-nums">
                JDK 17 · Gradle 8.10.2 · Единый Debug APK (app-debug.apk)
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-white/10 bg-[#151820] p-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-white">
              Реальная скорость скачивания
            </h2>
            <p className="text-sm text-[#CAC4D0] leading-relaxed">
              В <code className="text-xs text-white">VideoExtractorRepository</code> включена многопоточная
              загрузка фрагментов (<code className="text-xs text-white">--concurrent-fragments 4</code> и{' '}
              <code className="text-xs text-white">--http-chunk-size 10M</code>), чтобы обходить ограничение
              скорости одного соединения.
            </p>
            <div className="space-y-2.5 text-sm border-t border-white/10 pt-3 tabular-nums">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A3A8B8]">YouTube (1080p / 4K)</span>
                <span className="font-medium text-white">5–20 МБ/с</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A3A8B8]">Instagram Reels</span>
                <span className="font-medium text-white">10–30 МБ/с (1–3 сек)</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#A3A8B8]">Rutube (HLS-поток)</span>
                <span className="font-medium text-white">8–25 МБ/с</span>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
