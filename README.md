# ClipVault — Android Video Downloader

Локальный загрузчик видео для Android (**Kotlin · Jetpack Compose · Android 8–15**) без рекламы, подписок, серверов-посредников и аналитики. Скачивает ролики с **YouTube**, **Instagram** (Reels, Posts, `/share/`), **TikTok** (без водяного знака), **VK Видео / VK Клипы**, **X (Twitter)** и **Rutube** напрямую с устройства на максимальной скорости интернет-канала.

---

## Возможности

- **6 площадок без рекламы и подписок** — локальное извлечение потоков и сборка MP4 прямо на телефоне через встроенные `youtubedl-android` + `FFmpeg`.
- **Максимальная скорость** — многопоточная загрузка фрагментов (`--concurrent-fragments 4`, `--http-chunk-size 10M`), поддержка разрешений вплоть до `2160p 4K` (включая вертикальные Reels/Shorts/TikTok) и извлечения аудио `M4A`.
- **Умный перехват ссылок**:
  - автоматическое чтение буфера обмена при открытии/возврате фокуса (`ClipboardManager`, совместимо с Android 10–15);
  - ручная кнопка **«Из буфера»** на главном экране;
  - приём ссылок через системное меню **«Поделиться»** из любого приложения.
- **Быстрая отправка файла («Поделиться»)** — отправка готового MP4 или M4A напрямую из карточки загрузки, галереи или встроенного плеера в Telegram и другие мессенджеры (`Intent.ACTION_SEND`).
- **Локальная обработка видео (Media3 Transformer)** — сжатие тяжёлого ролика в компактный `720p MP4` для быстрой отправки, обрезка по краям (`Start — End`) и извлечение только аудиодорожки (`M4A` в `Music/ClipVault`) прямо на устройстве.
- **Сортировка по папкам площадок** — опция в настройках позволяет сохранять файлы либо в общую папку `Movies/ClipVault`, либо по подпапкам (`Movies/ClipVault/TikTok`, `Instagram`, `YouTube`, `VK`, `X`, `Rutube`).
- **Защита от дубликатов и управление галереей** — проверка истории и наличия файла в `MediaStore`, встроенный плеер `Media3 ExoPlayer`, копирование описания и удаление роликов прямо из приложения (`RecoverableSecurityException` на Android 10+).
- **Неоновый стекломорфизм и живой шейдерный фон** — плавный `AGSL RuntimeShader` (`LiquidWaveBackgroundView` на Android 13+ и `RadialGradient` fallback для Android 8–12) без резкой точки схождения в центре.

---

## Структура проекта

```text
├── .github/workflows/android-apk.yml          # Автосборка app-debug.apk в GitHub Actions
├── app/src/main/java/com/clipvault/app/
│   ├── ClipVaultApp.kt                        # Инициализация YoutubeDL, FFmpeg и автообновления
│   ├── MainActivity.kt                        # Навигация, Share-intent, экспорт файла, MediaStore delete
│   ├── data/
│   │   ├── ClipboardLinkMonitor.kt            # Парсинг URL (YT, IG, TikTok, VK, X, Rutube)
│   │   ├── VideoExtractorRepository.kt        # Извлечение, многопоточная загрузка, retry-логика
│   │   ├── MediaToolsProcessor.kt             # Локальное сжатие 720p, обрезка и извлечение M4A (Media3)
│   │   ├── GalleryMediaSaver.kt               # Запись/удаление в MediaStore и папки по площадкам
│   │   └── DownloadForegroundService.kt       # Уведомление и прогресс фоновой загрузки
│   └── ui/
│       ├── MainViewModel.kt                   # Состояние очереди, дубликатов, настроек и обработки
│       ├── screens/HomeScreen.kt              # Главный экран, буфер, сетка загрузок, шторка качества
│       ├── screens/GalleryScreen.kt           # Галерея, плеер, инструменты обработки и настройки
│       └── theme/
│           ├── Theme.kt                       # Токены неонового стекломорфизма и карточки
│           └── LiquidWaveBackgroundView.kt    # Живой AGSL RuntimeShader фон (Android 13+)
└── gradle/                                    # Конфигурация Gradle 8.10.2 & Kotlin 2.0
```

---

## Сборка APK на GitHub Actions (без Android Studio)

1. Распакуйте скачанный архив в корень репозитория так, чтобы workflow-файл находился по пути `.github/workflows/android-apk.yml`.
2. Отправьте проект в репозиторий:
   ```bash
   git add .
   git commit -m "Update ClipVault"
   git push
   ```
3. Откройте вкладку **Actions → Build Android APK** и скачайте готовый **app-debug.apk** из раздела **Artifacts** (`ClipVault-Debug-APK-...`).

---

## Локальная сборка в Android Studio

1. Откройте корневую папку проекта в **Android Studio Ladybug (2024.2)** или новее (JDK 17).
2. Дождитесь завершения синхронизации Gradle и нажмите **Run** (`Shift + F10`), либо выполните `./gradlew assembleDebug`.
