# ClipVault — Kotlin Material You Video Downloader

Приложение для Android (Kotlin + Jetpack Compose + Material 3 / Material You), предназначенное для загрузки видео в высоком качестве (до 4K MP4) с **YouTube**, **Instagram (Reels/Posts)** и **Rutube** и автоматического сохранения в системную галерею (`Movies/ClipVault`).

## Ключевые возможности
1. **Material You Dark Theme**: поддержка `dynamicDarkColorScheme` на Android 12+ (цвета адаптируются под обои рабочего стола) и 4 встроенные тональные палитры.
2. **Автоопределение ссылок из буфера обмена**: в `MainActivity.onWindowFocusChanged` выполняется безопасное чтение `ClipboardManager` (совместимо с ограничениями Android 10–15) и автоматическое открытие `ModalBottomSheet` с выбором качества.
3. **Высокое качество и совместимость с галереей**: `youtubedl-android` + `FFmpeg` объединяют лучший поток видео (H.264/HEVC) и аудио (AAC) в контейнер `.mp4`, а `GalleryMediaSaver` записывает файл через `MediaStore` с `IS_PENDING = 1 -> 0`.
4. **Меню «Поделиться»**: можно отправить ссылку напрямую из приложений YouTube, Instagram или Rutube в ClipVault.

## Сборка APK на GitHub Actions (без Android Studio)
1. Распакуйте архив так, чтобы файл `.github/workflows/android-apk.yml` лежал **строго в корне репозитория** (не внутри подпапки).
2. Запушьте код через `git add . && git commit -m "init" && git push` (если загружаете через браузер, перетащите скрытую папку `.github` отдельно или создайте файл `.github/workflows/android-apk.yml` через **Add file → Create new file**, иначе браузер пропускает папки с точкой).
3. Сразу после пуша откройте вкладку **Actions → Build Android APK** и скачайте единый универсальный **app-debug.apk** из секции **Artifacts** (`ClipVault-Debug-APK-...`).
4. При создании тега вида `v1.0.0` файл `app-debug.apk` автоматически прикрепится в **GitHub Releases**.

## Локальная сборка в Android Studio
1. Откройте распакованную папку проекта в **Android Studio Ladybug (2024.2)** или новее.
2. Дождитесь синхронизации Gradle и нажмите **Run** (`Shift + F10`).
