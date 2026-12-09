package com.clipvault.app.data

import android.content.Context
import android.net.Uri
import com.clipvault.app.ClipVaultApp
import com.yausername.youtubedl_android.YoutubeDL
import com.yausername.youtubedl_android.YoutubeDLRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.net.URLEncoder
import java.util.concurrent.TimeUnit

enum class VideoQuality(val id: String, val label: String, val maxHeight: Int?) {
    UHD_4K("2160p", "2160p · 4K UHD", 2160),
    FHD_1080("1080p", "1080p · Full HD", 1080),
    HD_720("720p", "720p · HD", 720),
    AUDIO_M4A("audio", "Audio · M4A 256 kbps", null)
}

data class VideoMetadata(
    val title: String,
    val author: String,
    val description: String,
    val durationSec: Long,
    val thumbnailUrl: String?
)

data class DownloadProgressUpdate(
    val progress: Float,
    val stageLabel: String,
    val speedText: String,
    val etaText: String
)

class VideoExtractorRepository(
    private val context: Context,
    private val gallerySaver: GalleryMediaSaver
) {
    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .followRedirects(true)
        .followSslRedirects(true)
        .build()

    private val json = Json { ignoreUnknownKeys = true }
    private val speedRegex = Regex("""(\d+(?:\.\d+)?\s*[KMG]i?B/s)""")

    suspend fun fetchMetadata(link: DetectedVideoLink): VideoMetadata = withContext(Dispatchers.IO) {
        val targetUrl = resolveTargetUrl(link)

        if (link.platform == VideoPlatform.RUTUBE) {
            runCatching { fetchRutubeMetadata(link.videoId) }.getOrNull()?.let { return@withContext it }
        }

        if (link.platform == VideoPlatform.TIKTOK) {
            runCatching { fetchTikTokOEmbed(targetUrl) }.getOrNull()?.let { return@withContext it }
        }

        val youtubeFallbackThumb = if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg"
        } else null

        val info = runCatching {
            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            val request = YoutubeDLRequest(targetUrl).apply {
                addOption("--skip-download")
                addOption("--no-playlist")
                addOption("--no-warnings")
            }
            YoutubeDL.getInstance().getInfo(request)
        }.getOrNull()

        val ytOEmbed = if (info == null && link.platform == VideoPlatform.YOUTUBE) {
            runCatching { fetchYoutubeOEmbed(targetUrl) }.getOrNull()
        } else null

        val title = info?.title
            ?: ytOEmbed?.first
            ?: "${link.platform.displayName} · ${link.videoId}"
        val author = info?.uploader
            ?: ytOEmbed?.second
            ?: link.platform.displayName
        val description = info?.description?.takeIf { it.isNotBlank() }
            ?: "$title\nАвтор: $author\nИсточник: $targetUrl"
        val thumb = info?.thumbnail?.takeIf { it.isNotBlank() }
            ?: ytOEmbed?.third
            ?: youtubeFallbackThumb

        VideoMetadata(
            title = title,
            author = author,
            description = description,
            durationSec = (info?.duration ?: 0).toLong(),
            thumbnailUrl = thumb
        )
    }

    suspend fun downloadAndSaveToGallery(
        link: DetectedVideoLink,
        quality: VideoQuality,
        folderSubdir: String? = null,
        onProgress: (DownloadProgressUpdate) -> Unit
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            onProgress(
                DownloadProgressUpdate(
                    progress = 0.03f,
                    stageLabel = "Подготовка движка...",
                    speedText = "Старт",
                    etaText = ""
                )
            )

            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            val targetUrl = resolveTargetUrl(link)

            val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
            val safePrefix = "cv_${link.platform.name.lowercase()}_${System.currentTimeMillis()}"
            val outputTemplate = File(cacheDir, "$safePrefix.%(ext)s").absolutePath

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.04f,
                    stageLabel = "Анализ потоков ${link.platform.displayName}...",
                    speedText = "Поиск...",
                    etaText = ""
                )
            )

            var lastErrorLine: String? = null
            val firstAttempt = runCatching {
                val request = buildDownloadRequest(
                    link = link,
                    targetUrl = targetUrl,
                    outputTemplate = outputTemplate,
                    quality = quality,
                    compatibilityFallback = false
                )
                executeWithProgress(request, safePrefix, onProgress) { line ->
                    if (line.contains("ERROR:", ignoreCase = true)) {
                        lastErrorLine = line.substringAfter("ERROR:", line).trim()
                    }
                }
            }

            if (firstAttempt.isFailure) {
                cacheDir.listFiles()
                    ?.filter { it.name.startsWith(safePrefix) }
                    ?.forEach { it.delete() }

                onProgress(
                    DownloadProgressUpdate(
                        progress = 0.05f,
                        stageLabel = "Обновление правил и повтор...",
                        speedText = "Повтор",
                        etaText = ""
                    )
                )

                ClipVaultApp.forceUpdateExtractor(context)

                val fallbackAttempt = runCatching {
                    val fallbackRequest = buildDownloadRequest(
                        link = link,
                        targetUrl = targetUrl,
                        outputTemplate = outputTemplate,
                        quality = quality,
                        compatibilityFallback = true
                    )
                    executeWithProgress(fallbackRequest, "${safePrefix}_fb", onProgress) { line ->
                        if (line.contains("ERROR:", ignoreCase = true)) {
                            lastErrorLine = line.substringAfter("ERROR:", line).trim()
                        }
                    }
                }

                fallbackAttempt.getOrElse { err ->
                    val detail = lastErrorLine
                        ?: err.localizedMessage
                        ?: firstAttempt.exceptionOrNull()?.localizedMessage
                        ?: "Не удалось скачать видео"
                    throw IllegalStateException(formatReadableError(detail))
                }
            }

            val downloadedFile = cacheDir.listFiles()
                ?.firstOrNull {
                    it.name.startsWith(safePrefix) &&
                        !it.name.endsWith(".part") &&
                        !it.name.endsWith(".ytdl") &&
                        it.length() > 0
                }
                ?: error("Итоговый медиафайл не найден после обработки")

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.96f,
                    stageLabel = "Сохранение в галерею...",
                    speedText = "MediaStore",
                    etaText = ""
                )
            )

            val isAudio = quality == VideoQuality.AUDIO_M4A
            val savedUri = gallerySaver.saveToPublicGallery(
                sourceFile = downloadedFile,
                displayName = downloadedFile.name,
                isAudio = isAudio,
                folderSubdir = folderSubdir
            )

            downloadedFile.delete()
            onProgress(
                DownloadProgressUpdate(
                    progress = 1f,
                    stageLabel = "Сохранено в галерею",
                    speedText = "Готово",
                    etaText = ""
                )
            )
            savedUri
        }
    }

    private fun buildDownloadRequest(
        link: DetectedVideoLink,
        targetUrl: String,
        outputTemplate: String,
        quality: VideoQuality,
        compatibilityFallback: Boolean
    ): YoutubeDLRequest = YoutubeDLRequest(targetUrl).apply {
        addOption("--no-playlist")
        addOption("--no-mtime")
        addOption("--no-part")
        addOption("--retries", "5")
        addOption("--fragment-retries", "5")
        addOption("--geo-bypass")
        if (!compatibilityFallback) {
            addOption("--concurrent-fragments", "4")
            addOption("--http-chunk-size", "10M")
            addOption("--buffer-size", "16K")
        }
        addOption("-o", outputTemplate)

        if (quality == VideoQuality.AUDIO_M4A) {
            addOption("-x")
            addOption("--audio-format", "m4a")
            addOption("--audio-quality", "0")
        } else {
            val h = quality.maxHeight ?: 1080
            val formatSpec = when {
                compatibilityFallback -> "bestvideo+bestaudio/best"
                link.platform == VideoPlatform.TIKTOK -> {
                    // Предпочитаем чистый поток без водяного знака TikTok
                    "best[format_id!*=-watermark][vcodec^=avc1][height<=$h]/" +
                        "best[format_id!*=-watermark][height<=$h]/" +
                        "bestvideo[height<=$h]+bestaudio/best[height<=$h]/best"
                }
                else -> {
                    "bestvideo[height<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                        "bestvideo[width<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                        "bestvideo[height<=$h]+bestaudio/" +
                        "bestvideo[width<=$h]+bestaudio/" +
                        "best[height<=$h]/best[width<=$h]/bestvideo+bestaudio/best"
                }
            }
            addOption("-f", formatSpec)
            addOption("--merge-output-format", "mp4")
            if (!compatibilityFallback) {
                addOption("--embed-metadata")
            }
        }
    }

    private fun executeWithProgress(
        request: YoutubeDLRequest,
        processId: String,
        onProgress: (DownloadProgressUpdate) -> Unit,
        onLogLine: (String) -> Unit
    ) {
        YoutubeDL.getInstance().execute(request, processId) { progress, etaInSeconds, line ->
            onLogLine(line)
            val normalized = (progress / 100f).coerceIn(0.05f, 0.94f)
            val speed = speedRegex.find(line)?.value ?: ""
            val eta = if (etaInSeconds > 0) "~${etaInSeconds}с" else ""
            val stage = if (progress >= 98f) "Сборка MP4 (FFmpeg)..." else "Загрузка видеопотока..."
            onProgress(
                DownloadProgressUpdate(
                    progress = normalized,
                    stageLabel = stage,
                    speedText = speed,
                    etaText = eta
                )
            )
        }
    }

    private fun resolveTargetUrl(link: DetectedVideoLink): String {
        val shouldFollowShortLink =
            (link.platform == VideoPlatform.INSTAGRAM && link.canonicalUrl.contains("/share/")) ||
                (link.platform == VideoPlatform.TIKTOK && (link.canonicalUrl.contains("vm.tiktok.com") || link.canonicalUrl.contains("vt.tiktok.com") || link.canonicalUrl.contains("/t/")))

        if (shouldFollowShortLink) {
            val resolved = runCatching {
                val req = Request.Builder()
                    .url(link.canonicalUrl)
                    .header("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
                    .build()
                httpClient.newCall(req).execute().use { resp ->
                    resp.request.url.toString().substringBefore("?")
                }
            }.getOrNull()
            if (!resolved.isNullOrBlank()) {
                return resolved
            }
        }
        return link.canonicalUrl
    }

    private fun formatReadableError(raw: String): String {
        val clean = raw.replace("com.yausername.youtubedl_android.YoutubeDLException:", "").trim()
        return when {
            clean.contains("Sign in to confirm", ignoreCase = true) ||
                clean.contains("login required", ignoreCase = true) ->
                "Видео требует авторизации на площадке"
            clean.contains("Requested format is not available", ignoreCase = true) ->
                "Нужное качество недоступно для этого ролика"
            clean.contains("Unable to download webpage", ignoreCase = true) ||
                clean.contains("Failed to resolve", ignoreCase = true) ->
                "Нет доступа к площадке (проверьте интернет или VPN)"
            else -> clean.take(180)
        }
    }

    private fun fetchRutubeMetadata(videoId: String): VideoMetadata? {
        val req = Request.Builder()
            .url("https://rutube.ru/api/video/$videoId/?format=json")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content ?: "Rutube Видео"
            val author = root["author"]?.jsonObject?.get("name")?.jsonPrimitive?.content ?: "Rutube"
            val desc = root["description"]?.jsonPrimitive?.content?.takeIf { it.isNotBlank() }
                ?: "$title\nАвтор: $author"
            return VideoMetadata(
                title = title,
                author = author,
                description = desc,
                durationSec = root["duration"]?.jsonPrimitive?.content?.toLongOrNull() ?: 0L,
                thumbnailUrl = root["thumbnail_url"]?.jsonPrimitive?.content
            )
        }
    }

    private fun fetchTikTokOEmbed(canonicalUrl: String): VideoMetadata? {
        val encoded = URLEncoder.encode(canonicalUrl, "UTF-8")
        val req = Request.Builder()
            .url("https://www.tiktok.com/oembed?url=$encoded")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content?.takeIf { it.isNotBlank() } ?: "TikTok Видео"
            val author = root["author_name"]?.jsonPrimitive?.content ?: "TikTok"
            val thumb = root["thumbnail_url"]?.jsonPrimitive?.content
            return VideoMetadata(
                title = title,
                author = author,
                description = "$title\nАвтор: @$author\nИсточник: $canonicalUrl",
                durationSec = 0L,
                thumbnailUrl = thumb
            )
        }
    }

    private fun fetchYoutubeOEmbed(canonicalUrl: String): Triple<String, String, String?>? {
        val encoded = URLEncoder.encode(canonicalUrl, "UTF-8")
        val req = Request.Builder()
            .url("https://www.youtube.com/oembed?url=$encoded&format=json")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content ?: return null
            val author = root["author_name"]?.jsonPrimitive?.content ?: "YouTube"
            val thumb = root["thumbnail_url"]?.jsonPrimitive?.content
            return Triple(title, author, thumb)
        }
    }
}
