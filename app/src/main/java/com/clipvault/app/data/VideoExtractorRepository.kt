package com.clipvault.app.data

import android.content.Context
import android.net.Uri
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
        .build()

    private val json = Json { ignoreUnknownKeys = true }
    private val speedRegex = Regex("""(\d+(?:\.\d+)?\s*[KMG]i?B/s)""")

    suspend fun fetchMetadata(link: DetectedVideoLink): VideoMetadata = withContext(Dispatchers.IO) {
        if (link.platform == VideoPlatform.RUTUBE) {
            runCatching { fetchRutubeMetadata(link.videoId) }.getOrNull()?.let { return@withContext it }
        }

        val youtubeFallbackThumb = if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg"
        } else null

        val request = YoutubeDLRequest(link.canonicalUrl).apply {
            addOption("--skip-download")
            addOption("--no-playlist")
        }
        val info = runCatching { YoutubeDL.getInstance().getInfo(request) }.getOrNull()
        val ytOEmbed = if (info == null && link.platform == VideoPlatform.YOUTUBE) {
            runCatching { fetchYoutubeOEmbed(link.canonicalUrl) }.getOrNull()
        } else null

        val title = info?.title
            ?: ytOEmbed?.first
            ?: "${link.platform.displayName} · ${link.videoId}"
        val author = info?.uploader
            ?: ytOEmbed?.second
            ?: link.platform.displayName
        val description = info?.description?.takeIf { it.isNotBlank() }
            ?: "$title\nАвтор: $author\nИсточник: ${link.canonicalUrl}"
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
        onProgress: (DownloadProgressUpdate) -> Unit
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
            val safePrefix = "cv_${link.platform.name.lowercase()}_${System.currentTimeMillis()}"
            val outputTemplate = File(cacheDir, "$safePrefix.%(ext)s").absolutePath

            val request = YoutubeDLRequest(link.canonicalUrl).apply {
                addOption("--no-playlist")
                addOption("--no-mtime")
                addOption("--concurrent-fragments", "4")
                addOption("--http-chunk-size", "10M")
                addOption("--buffer-size", "16K")
                addOption("-o", outputTemplate)

                if (quality == VideoQuality.AUDIO_M4A) {
                    addOption("-x")
                    addOption("--audio-format", "m4a")
                    addOption("--audio-quality", "0")
                } else {
                    val h = quality.maxHeight ?: 1080
                    // Приоритет H.264 + AAC внутри MP4 для 100% совместимости со встроенной галереей Android
                    addOption(
                        "-f",
                        "bestvideo[height<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                            "bestvideo[height<=$h]+bestaudio/best[height<=$h]"
                    )
                    addOption("--merge-output-format", "mp4")
                    addOption("--embed-metadata")
                }
            }

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.04f,
                    stageLabel = "Анализ потоков ${link.platform.displayName}...",
                    speedText = "Старт",
                    etaText = ""
                )
            )

            YoutubeDL.getInstance().execute(request, safePrefix) { progress, etaInSeconds, line ->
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

            val downloadedFile = cacheDir.listFiles()
                ?.firstOrNull { it.name.startsWith(safePrefix) && it.length() > 0 }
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
                isAudio = isAudio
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
