# ClipVault — Android Video Downloader

Локальный загрузчик видео для Android (**Kotlin · Jetpack Compose · Android 8–15**) без рекламы, подписок, серверов-посредников и аналитики. Скачивает ролики с **YouTube**, **Instagram** (Reels, Posts, `/share/`) и **Rutube** напрямую с устройства на максимальной скорости интернет-канала и сохраняет их в системную галерею (`Movies/ClipVault`).

---

## Возможности

- **Полностью локально и без рекламы** — извлечение потоков и сборка MP4 происходят прямо на телефоне через встроенные `youtubedl-android` + `FFmpeg`.
- **Максимальная скорость** — многопоточная загрузка фрагментов (`--concurrent-fragments 4`, `--http-chunk-size 10M`), поддержка разрешений вплоть до `2160p 4K` (включая вертикальные Reels/Shorts) и извлечения аудио `M4A`.
- **Умный перехват ссылок**:
  - автоматическое чтение буфера обмена при открытии/возврате фокуса (`ClipboardManager`, совместимо с ограничениями Android 10–15);
  - ручная кнопка **«Из буфера»** на главном экране;
  - приём ссылок напрямую через системное меню **«Поделиться»** из YouTube, Instagram и Rutube.
- **Защита от дубликатов** — перед повторным скачиванием приложение проверяет историю загрузок и наличие файла в `MediaStore`, показывает предупреждение и запрашивает подтверждение.
- **Встроенный плеер и управление галереей** — просмотр скачанных роликов прямо в приложении (`Media3 ExoPlayer`), копирование описания видео в один тап и прямое удаление файлов из галереи (`ContentResolver.delete` с поддержкой `RecoverableSecurityException` на Android 10+).
- **Неоновый стекломорфизм и живой шейдерный фон** — кастомная стеклянная дизайн-система (`Cyan · Green · Red` и переключатель тем, включая `Material You` на Android 12+) поверх плавного `AGSL RuntimeShader` фона (`LiquidWaveBackgroundView` на Android 13+ и `RadialGradient` fallback для Android 8–12).
- **Устойчивость к сбоям** — автоматический фолбэк селекторов форматов, разрешение редиректов `/share/` и повторная попытка с обновлением экстрактора и подробным отчётом об ошибке при сбое.

---

## Структура проекта

```text
├── .github/workflows/android-apk.yml          # Автосборка app-debug.apk в GitHub Actions
├── app/src/main/java/com/clipvault/app/
│   ├── ClipVaultApp.kt                        # Инициализация YoutubeDL, FFmpeg и автообновления
│   ├── MainActivity.kt                        # Навигация, Share-intent, фокус буфера, MediaStore delete
│   ├── data/
│   │   ├── ClipboardLinkMonitor.kt            # Парсинг и нормализация URL (YT / IG / Rutube)
│   │   ├── VideoExtractorRepository.kt        # Извлечение, многопоточная загрузка, retry-логика
│   │   ├── GalleryMediaSaver.kt               # Запись/удаление в MediaStore и проверка дубликатов
│   │   └── DownloadForegroundService.kt       # Уведомление и прогресс фоновой загрузки
│   └── ui/
│       ├── MainViewModel.kt                   # Состояние очереди, дубликатов, настроек и ошибок
│       ├── screens/HomeScreen.kt              # Главный экран, буфер, сетка загрузок, шторка качества
│       ├── screens/GalleryScreen.kt           # Галерея, настройки тем, встроенный видеоплеер
│       └── theme/
│           ├── Theme.kt                       # Токены неонового стекломорфизма и карточки
│           └── LiquidWaveBackgroundView.kt    # Живой AGSL RuntimeShader фон (Android 13+)
└── gradle/                                    # Конфигурация Gradle 8.10.2 & Kotlin 2.0
```

---

## Сборка APK на GitHub Actions (без Android Studio)

1. Распакуйте скачанный архив в корень репозитория так, чтобы workflow-файл находился по пути `.github/workflows/android-apk.yml`.
   > Если загружаете файлы через веб-интерфейс GitHub, создайте `.github/workflows/android-apk.yml` вручную через **Add file → Create new file**, так как браузер при drag-and-drop часто пропускает скрытые папки с точкой.
2. Отправьте проект в репозиторий:
   ```bash
   git add .
   git commit -m "Initial ClipVault commit"
   git push
   ```
3. Откройте вкладку **Actions → Build Android APK** и скачайте готовый **app-debug.apk** из раздела **Artifacts** (`ClipVault-Debug-APK-...`).
4. При создании тега вида `v1.0.0` готовый `app-debug.apk` автоматически прикрепится к **GitHub Releases**.

---

## Локальная сборка в Android Studio

1. Откройте корневую папку проекта в **Android Studio Ladybug (2024.2)** или новее (JDK 17).
2. Дождитесь завершения синхронизации Gradle.
3. Подключите смартфон по USB/Wi-Fi (или выберите эмулятор) и нажмите **Run** (`Shift + F10`), либо соберите APK из терминала:
   ```bash
   ./gradlew assembleDebug
   ```

---

## Требования

- **Android**: `minSdk 26` (Android 8.0) · `targetSdk 35` (Android 15)
- **JDK**: 17
- **Gradle**: 8.10.2
