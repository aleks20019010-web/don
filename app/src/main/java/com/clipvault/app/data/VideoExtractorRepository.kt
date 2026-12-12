package com.clipvault.app.data

import android.content.Context
import android.media.MediaExtractor
import android.media.MediaFormat
import android.net.Uri
import android.os.Build
import com.clipvault.app.ClipVaultApp
import com.yausername.youtubedl_android.YoutubeDL
import com.yausername.youtubedl_android.YoutubeDLRequest
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonNull
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.contentOrNull
import kotlinx.serialization.json.doubleOrNull
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.net.URLEncoder
import java.util.concurrent.ConcurrentHashMap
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

data class PlaylistVideoEntry(
    val index: Int,
    val link: DetectedVideoLink,
    val title: String,
    val author: String,
    val durationSec: Long,
    val thumbnailUrl: String?,
    val needsMetadata: Boolean = false
)

data class VideoPlaylistInfo(
    val platform: VideoPlatform,
    val playlistId: String,
    val playlistUrl: String,
    val title: String,
    val author: String,
    val thumbnailUrl: String?,
    val entries: List<PlaylistVideoEntry>
)

data class DownloadProgressUpdate(
    val progress: Float,
    val stageLabel: String,
    val speedText: String,
    val etaText: String
)

class VideoExtractorRepository(
    private val context: Context,
    private val gallerySaver: GalleryMediaSaver,
    private val mediaTools: MediaToolsProcessor
) {
    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .followRedirects(true)
        .followSslRedirects(true)
        .build()

    private val json = Json { ignoreUnknownKeys = true }
    private val speedRegex = Regex("""(\d+(?:\.\d+)?\s*[KMG]i?B/s)""")
    private val aria2cSpeedRegex = Regex("""DL:(\d+(?:\.\d+)?)\s*([KMG]i?B)""", RegexOption.IGNORE_CASE)
    private val aria2cPercentRegex = Regex("""\((\d{1,3})%\)""")
    private val vkEntryIdRegex = Regex("""(video|clip)(-?\d+_\d+)""", RegexOption.IGNORE_CASE)
    private val vkPairIdRegex = Regex("""^-?\d+_\d+$""")
    private val pausedTaskKeys = ConcurrentHashMap.newKeySet<String>()
    private val cancelledTaskKeys = ConcurrentHashMap.newKeySet<String>()

    private fun buildPrefix(taskKey: String): String {
        val clean = taskKey.replace(Regex("[^a-zA-Z0-9_-]"), "").take(28).ifBlank { "task" }
        return "cv_$clean"
    }

    fun clearTaskStopFlags(taskKey: String) {
        val prefix = buildPrefix(taskKey)
        pausedTaskKeys.remove(prefix)
        cancelledTaskKeys.remove(prefix)
    }

    fun pauseTaskProcess(taskKey: String) {
        val prefix = buildPrefix(taskKey)
        pausedTaskKeys.add(prefix)
        runCatching { YoutubeDL.getInstance().destroyProcessById(prefix) }
        runCatching { YoutubeDL.getInstance().destroyProcessById("${prefix}_fb") }
    }

    fun cancelTaskProcess(taskKey: String) {
        val prefix = buildPrefix(taskKey)
        cancelledTaskKeys.add(prefix)
        pausedTaskKeys.remove(prefix)
        runCatching { YoutubeDL.getInstance().destroyProcessById(prefix) }
        runCatching { YoutubeDL.getInstance().destroyProcessById("${prefix}_fb") }
        val cacheDir = File(context.cacheDir, "clipvault_tmp")
        cacheDir.listFiles()
            ?.filter { it.name.startsWith(prefix) }
            ?.forEach { it.delete() }
    }

    suspend fun fetchMetadata(link: DetectedVideoLink): VideoMetadata = withContext(Dispatchers.IO) {
        val targetUrl = resolveTargetUrl(link)

        if (link.platform == VideoPlatform.RUTUBE) {
            runCatching { fetchRutubeMetadata(link.videoId) }.getOrNull()?.let { return@withContext it }
        }

        if (link.platform == VideoPlatform.TIKTOK) {
            runCatching { fetchTikTokOEmbed(targetUrl) }.getOrNull()?.let { return@withContext it }
        }

        if (link.platform == VideoPlatform.REDDIT) {
            runCatching { fetchRedditMetadata(targetUrl) }.getOrNull()?.let { return@withContext it }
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
                addOption("--force-ipv4")
            }
            YoutubeDL.getInstance().getInfo(request)
        }.getOrNull()

        val ytOEmbed = if (info == null && link.platform == VideoPlatform.YOUTUBE) {
            runCatching { fetchYoutubeOEmbed(targetUrl) }.getOrNull()
        } else null

        val title = cleanMetaString(info?.title)
            ?: cleanMetaString(ytOEmbed?.first)
            ?: "${link.platform.displayName} · ${link.videoId}"
        val author = cleanMetaString(info?.uploader)
            ?: cleanMetaString(ytOEmbed?.second)
            ?: link.platform.displayName
        val description = cleanMetaString(info?.description)
            ?: "$title\nАвтор: $author\nИсточник: $targetUrl"
        val thumb = cleanMetaString(info?.thumbnail)?.takeIf { it.startsWith("http") }
            ?: ytOEmbed?.third
            ?: youtubeFallbackThumb

        VideoMetadata(
            title = title,
            author = author,
            description = description,
            durationSec = (info?.duration ?: 0).toLong().coerceAtLeast(0L),
            thumbnailUrl = thumb
        )
    }

    suspend fun fetchPlaylist(link: DetectedVideoLink): Result<VideoPlaylistInfo> =
        withContext(Dispatchers.IO) {
            runCatching {
                ClipVaultApp.ensureInitialized(context, tryUpdate = false)
                val playlistId = link.playlistId ?: link.videoId
                val playlistUrl = link.playlistUrl ?: when (link.platform) {
                    VideoPlatform.YOUTUBE -> "https://www.youtube.com/playlist?list=$playlistId"
                    else -> link.canonicalUrl
                }
                val safeTag = playlistId.replace(Regex("[^a-zA-Z0-9_-]"), "").take(16).ifBlank { "pl" }

                val firstAttempt = runCatching {
                    executeFlatPlaylistJson(playlistUrl, "pl_$safeTag")
                }

                val rawOutput = if (firstAttempt.isSuccess) {
                    firstAttempt.getOrThrow()
                } else {
                    ClipVaultApp.forceUpdateExtractor(context)
                    executeFlatPlaylistJson(playlistUrl, "pl_fb_$safeTag")
                }

                val parsed = parsePlaylistJson(
                    platform = link.platform,
                    playlistId = playlistId,
                    playlistUrl = playlistUrl,
                    rawOutput = rawOutput
                )

                val needsPlaylistHeaderEnrich = isGenericPlaylistTitle(parsed.title, playlistId, link.platform) ||
                    parsed.thumbnailUrl.isNullOrBlank() ||
                    parsed.entries.firstOrNull()?.needsMetadata == true

                if (needsPlaylistHeaderEnrich) {
                    val itemOneRaw = runCatching {
                        executeFirstPlaylistItemJson(playlistUrl, "pl1_$safeTag")
                    }.getOrNull()
                    if (!itemOneRaw.isNullOrBlank()) {
                        mergePlaylistHeadMetadata(parsed, itemOneRaw)
                    } else {
                        parsed
                    }
                } else {
                    parsed
                }
            }
        }

    private fun executeFlatPlaylistJson(playlistUrl: String, processId: String): String {
        val request = YoutubeDLRequest(playlistUrl).apply {
            addOption("--flat-playlist")
            addOption("--dump-single-json")
            addOption("--no-warnings")
            addOption("--ignore-errors")
            addOption("--force-ipv4")
            addOption("--playlist-end", "500")
        }
        val response = YoutubeDL.getInstance().execute(request, processId)
        val out = response.out?.trim().orEmpty()
        if (out.isBlank()) {
            error("Не удалось получить список видео плейлиста")
        }
        return out
    }

    private fun executeFirstPlaylistItemJson(playlistUrl: String, processId: String): String {
        val request = YoutubeDLRequest(playlistUrl).apply {
            addOption("--dump-single-json")
            addOption("--skip-download")
            addOption("--no-warnings")
            addOption("--ignore-errors")
            addOption("--force-ipv4")
            addOption("--playlist-items", "1")
        }
        val response = YoutubeDL.getInstance().execute(request, processId)
        return response.out?.trim().orEmpty()
    }

    private fun cleanMetaString(value: String?): String? {
        val trimmed = value?.trim() ?: return null
        if (trimmed.isBlank() || trimmed.equals("NA", ignoreCase = true) || trimmed.equals("null", ignoreCase = true)) {
            return null
        }
        return trimmed
    }

    private fun isGenericPlaylistTitle(title: String?, playlistId: String, platform: VideoPlatform): Boolean {
        val t = cleanMetaString(title) ?: return true
        if (t.equals("Плейлист VK Видео", ignoreCase = true) ||
            t.equals("Плейлист YouTube", ignoreCase = true) ||
            t.equals(platform.displayName, ignoreCase = true) ||
            t.equals(playlistId, ignoreCase = true) ||
            t.equals("pl_$playlistId", ignoreCase = true)
        ) {
            return true
        }
        return Regex("""^(?:playlist|album|videos?)[_\s:-]*-?\d+(?:_-?\d+)?$""", RegexOption.IGNORE_CASE).matches(t)
    }

    private fun mergePlaylistHeadMetadata(base: VideoPlaylistInfo, rawOneJson: String): VideoPlaylistInfo {
        val jsonStart = rawOneJson.indexOf('{')
        if (jsonStart < 0) return base
        val root = runCatching { json.parseToJsonElement(rawOneJson.substring(jsonStart)).jsonObject }.getOrNull()
            ?: return base

        val entriesArr = root["entries"]?.jsonArray
        val firstObj = entriesArr
            ?.firstOrNull { it !is JsonNull }
            ?.let { it as? JsonObject }
            ?: root

        val resolvedPlTitle = cleanMetaString(root["playlist_title"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["playlist_title"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["playlist"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["title"]?.jsonPrimitive?.contentOrNull)
                ?.takeUnless { isGenericPlaylistTitle(it, base.playlistId, base.platform) }
            ?: base.title

        val resolvedPlAuthor = cleanMetaString(root["playlist_uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["playlist_uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["channel"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["uploader"]?.jsonPrimitive?.contentOrNull)
            ?: base.author

        val firstTitle = cleanMetaString(firstObj["title"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["fulltitle"]?.jsonPrimitive?.contentOrNull)
        val firstAuthor = cleanMetaString(firstObj["uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(firstObj["channel"]?.jsonPrimitive?.contentOrNull)
            ?: resolvedPlAuthor
        val firstDuration = firstObj["duration"]?.jsonPrimitive?.doubleOrNull?.toLong()?.coerceAtLeast(0L)
        val firstThumb = extractThumbFromObject(firstObj)
        val firstId = cleanMetaString(firstObj["id"]?.jsonPrimitive?.contentOrNull)

        val updatedEntries = base.entries.mapIndexed { idx, entry ->
            val matchesFirst = idx == 0 || (firstId != null && (entry.link.videoId == firstId || entry.link.videoId.endsWith(firstId)))
            if (matchesFirst && entry.needsMetadata) {
                entry.copy(
                    title = firstTitle ?: entry.title,
                    author = firstAuthor,
                    durationSec = firstDuration ?: entry.durationSec,
                    thumbnailUrl = firstThumb ?: entry.thumbnailUrl,
                    needsMetadata = firstTitle == null
                )
            } else {
                entry
            }
        }

        val resolvedPlThumb = base.thumbnailUrl
            ?: extractThumbFromObject(root)
            ?: firstThumb
            ?: updatedEntries.firstOrNull()?.thumbnailUrl

        return base.copy(
            title = resolvedPlTitle,
            author = resolvedPlAuthor,
            thumbnailUrl = resolvedPlThumb,
            entries = updatedEntries
        )
    }

    private fun extractThumbFromObject(obj: JsonObject): String? {
        val direct = cleanMetaString(obj["thumbnail"]?.jsonPrimitive?.contentOrNull)?.takeIf { it.startsWith("http") }
        if (direct != null) return direct
        return (obj["thumbnails"] as? kotlinx.serialization.json.JsonArray)
            ?.lastOrNull()
            ?.let { it as? JsonObject }
            ?.get("url")?.jsonPrimitive?.contentOrNull
            ?.let { cleanMetaString(it) }
            ?.takeIf { it.startsWith("http") }
    }

    private fun parsePlaylistJson(
        platform: VideoPlatform,
        playlistId: String,
        playlistUrl: String,
        rawOutput: String
    ): VideoPlaylistInfo {
        val jsonStart = rawOutput.indexOf('{')
        if (jsonStart < 0) {
            error("${platform.displayName} не вернул данные плейлиста")
        }
        val root = json.parseToJsonElement(rawOutput.substring(jsonStart)).jsonObject
        val defaultTitle = if (platform == VideoPlatform.VK) "Плейлист VK Видео" else "Плейлист YouTube"
        val candidateTitle = cleanMetaString(root["playlist_title"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["title"]?.jsonPrimitive?.contentOrNull)
        val playlistTitle = candidateTitle
            ?.takeUnless { isGenericPlaylistTitle(it, playlistId, platform) }
            ?: defaultTitle
        val playlistAuthor = cleanMetaString(root["playlist_uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["uploader"]?.jsonPrimitive?.contentOrNull)
            ?: cleanMetaString(root["channel"]?.jsonPrimitive?.contentOrNull)
            ?: platform.displayName

        val entriesArray = root["entries"]?.jsonArray ?: emptyList()
        val parsedEntries = mutableListOf<PlaylistVideoEntry>()
        val seenIds = mutableSetOf<String>()
        val vkDomain = if (playlistUrl.contains("vkvideo.ru", ignoreCase = true)) "vkvideo.ru" else "vk.com"

        entriesArray.forEach { elem ->
            if (elem is JsonNull) return@forEach
            val obj = (elem as? JsonObject) ?: return@forEach

            val rawTitle = cleanMetaString(obj["title"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["fulltitle"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["alt_title"]?.jsonPrimitive?.contentOrNull)
                ?: ""
            if (rawTitle.equals("[Deleted video]", ignoreCase = true) ||
                rawTitle.equals("[Private video]", ignoreCase = true)
            ) {
                return@forEach
            }

            val rawId = cleanMetaString(obj["id"]?.jsonPrimitive?.contentOrNull).orEmpty()
            val rawUrl = cleanMetaString(obj["webpage_url"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["url"]?.jsonPrimitive?.contentOrNull).orEmpty()

            val entryLink: DetectedVideoLink
            val fallbackThumb: String?

            if (platform == VideoPlatform.VK) {
                val vkMatch = vkEntryIdRegex.find(rawUrl) ?: vkEntryIdRegex.find(rawId)
                val vkVideoId = when {
                    vkMatch != null -> "${vkMatch.groupValues[1].lowercase()}${vkMatch.groupValues[2]}"
                    vkPairIdRegex.matches(rawId) -> "video$rawId"
                    else -> rawId.takeIf { it.isNotBlank() } ?: return@forEach
                }
                if (!seenIds.add(vkVideoId)) return@forEach

                val videoUrl = if (rawUrl.startsWith("http", ignoreCase = true) && vkEntryIdRegex.containsMatchIn(rawUrl)) {
                    rawUrl
                } else {
                    "https://$vkDomain/$vkVideoId"
                }
                entryLink = DetectedVideoLink(
                    rawUrl = videoUrl,
                    canonicalUrl = videoUrl,
                    platform = VideoPlatform.VK,
                    videoId = vkVideoId,
                    playlistId = playlistId,
                    playlistUrl = playlistUrl
                )
                fallbackThumb = null
            } else {
                val ytId = rawId.ifBlank {
                    rawUrl.substringAfter("v=").substringBefore("&")
                }
                if (ytId.length !in 6..20 || !seenIds.add(ytId)) return@forEach
                if (rawTitle.isBlank()) return@forEach

                val videoUrl = "https://www.youtube.com/watch?v=$ytId"
                entryLink = DetectedVideoLink(
                    rawUrl = videoUrl,
                    canonicalUrl = videoUrl,
                    platform = VideoPlatform.YOUTUBE,
                    videoId = ytId,
                    playlistId = playlistId,
                    playlistUrl = playlistUrl
                )
                fallbackThumb = "https://i.ytimg.com/vi/$ytId/hqdefault.jpg"
            }

            val looksLikeRawId = rawTitle.equals(entryLink.videoId, ignoreCase = true) ||
                rawTitle.equals(rawId, ignoreCase = true)
            val hasRealTitle = rawTitle.isNotBlank() && !looksLikeRawId
            val entryTitle = if (hasRealTitle) rawTitle else "${platform.displayName} #${parsedEntries.size + 1}"
            val entryAuthor = cleanMetaString(obj["uploader"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["channel"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["creator"]?.jsonPrimitive?.contentOrNull)
                ?: playlistAuthor
            val durationSec = obj["duration"]?.jsonPrimitive?.doubleOrNull?.toLong()?.coerceAtLeast(0L) ?: 0L
            val thumb = extractThumbFromObject(obj) ?: fallbackThumb

            parsedEntries += PlaylistVideoEntry(
                index = parsedEntries.size + 1,
                link = entryLink,
                title = entryTitle,
                author = entryAuthor,
                durationSec = durationSec,
                thumbnailUrl = thumb,
                needsMetadata = !hasRealTitle || thumb == null
            )
        }

        if (parsedEntries.isEmpty()) {
            error("В плейлисте нет доступных видео (возможно, он приватный или пустой)")
        }

        val playlistThumb = extractThumbFromObject(root) ?: parsedEntries.firstOrNull()?.thumbnailUrl

        return VideoPlaylistInfo(
            platform = platform,
            playlistId = playlistId,
            playlistUrl = playlistUrl,
            title = playlistTitle,
            author = playlistAuthor,
            thumbnailUrl = playlistThumb,
            entries = parsedEntries
        )
    }

    suspend fun downloadAndSaveToGallery(
        link: DetectedVideoLink,
        quality: VideoQuality,
        folderSubdir: String? = null,
        vkCompatibilityMode: Boolean = true,
        taskKey: String? = null,
        preferredTitle: String? = null,
        onMetadataResolved: ((VideoMetadata) -> Unit)? = null,
        onProgress: (DownloadProgressUpdate) -> Unit
    ): Result<Uri> = withContext(Dispatchers.IO) {
        val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
        val safePrefix = if (taskKey != null) {
            buildPrefix(taskKey)
        } else {
            "cv_${link.platform.name.lowercase()}_${System.currentTimeMillis()}"
        }

        runCatching {
            pausedTaskKeys.remove(safePrefix)
            cancelledTaskKeys.remove(safePrefix)

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.03f,
                    stageLabel = "Подготовка движка...",
                    speedText = "Старт",
                    etaText = ""
                )
            )

            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            currentCoroutineContext().ensureActive()
            val targetUrl = resolveTargetUrl(link)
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
                if (pausedTaskKeys.remove(safePrefix)) {
                    throw CancellationException("Paused by user")
                }
                if (cancelledTaskKeys.remove(safePrefix)) {
                    cacheDir.listFiles()?.filter { it.name.startsWith(safePrefix) }?.forEach { it.delete() }
                    throw CancellationException("Cancelled by user")
                }
                currentCoroutineContext().ensureActive()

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
                currentCoroutineContext().ensureActive()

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

                if (fallbackAttempt.isFailure) {
                    if (pausedTaskKeys.remove(safePrefix)) {
                        throw CancellationException("Paused by user")
                    }
                    if (cancelledTaskKeys.remove(safePrefix)) {
                        cacheDir.listFiles()?.filter { it.name.startsWith(safePrefix) }?.forEach { it.delete() }
                        throw CancellationException("Cancelled by user")
                    }
                    currentCoroutineContext().ensureActive()
                }

                fallbackAttempt.getOrElse { err ->
                    val detail = lastErrorLine
                        ?: err.localizedMessage
                        ?: firstAttempt.exceptionOrNull()?.localizedMessage
                        ?: "Не удалось скачать видео"
                    throw IllegalStateException(formatReadableError(detail))
                }
            }

            if (pausedTaskKeys.remove(safePrefix)) {
                throw CancellationException("Paused by user")
            }
            if (cancelledTaskKeys.remove(safePrefix)) {
                cacheDir.listFiles()?.filter { it.name.startsWith(safePrefix) }?.forEach { it.delete() }
                throw CancellationException("Cancelled by user")
            }
            currentCoroutineContext().ensureActive()

            val infoJsonFile = cacheDir.listFiles()
                ?.firstOrNull {
                    it.name.startsWith(safePrefix) &&
                        it.name.endsWith(".info.json", ignoreCase = true) &&
                        it.length() > 0L
                }
            val resolvedMeta = infoJsonFile?.let { parseInfoJsonMetadata(it, link) }
            if (resolvedMeta != null) {
                onMetadataResolved?.invoke(resolvedMeta)
            }
            cacheDir.listFiles()
                ?.filter { it.name.startsWith(safePrefix) && it.name.endsWith(".info.json", ignoreCase = true) }
                ?.forEach { it.delete() }

            var downloadedFile = cacheDir.listFiles()
                ?.firstOrNull {
                    it.name.startsWith(safePrefix) &&
                        !it.name.endsWith(".part", ignoreCase = true) &&
                        !it.name.contains(".part-", ignoreCase = true) &&
                        !it.name.endsWith(".ytdl", ignoreCase = true) &&
                        !it.name.endsWith(".aria2", ignoreCase = true) &&
                        !it.name.endsWith(".json", ignoreCase = true) &&
                        it.length() > 0
                }
                ?: error("Итоговый медиафайл не найден после обработки")

            val isAudio = quality == VideoQuality.AUDIO_M4A
            if (!isAudio && vkCompatibilityMode && needsVkH264Normalization(downloadedFile)) {
                onProgress(
                    DownloadProgressUpdate(
                        progress = 0.84f,
                        stageLabel = "Оптимизация H.264 для VK...",
                        speedText = "Media3",
                        etaText = ""
                    )
                )
                val normalizedFile = File(cacheDir, "${safePrefix}_vk_h264.mp4")
                val normalizedResult = mediaTools.normalizeFileToVkH264(
                    sourceFile = downloadedFile,
                    outputFile = normalizedFile,
                    onProgress = { p ->
                        onProgress(
                            DownloadProgressUpdate(
                                progress = 0.84f + (p * 0.11f),
                                stageLabel = "Перекодировка H.264 (VK)...",
                                speedText = "H.264",
                                etaText = ""
                            )
                        )
                    }
                )
                if (normalizedResult.isSuccess && normalizedFile.exists() && normalizedFile.length() > 0L) {
                    downloadedFile.delete()
                    downloadedFile = normalizedFile
                } else {
                    normalizedFile.delete()
                }
            }

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.96f,
                    stageLabel = "Сохранение в галерею...",
                    speedText = "MediaStore",
                    etaText = ""
                )
            )

            val ext = downloadedFile.extension.lowercase().ifBlank { if (isAudio) "m4a" else "mp4" }
            val candidateTitle = resolvedMeta?.title
                ?: preferredTitle?.takeUnless { isPlaceholderTitle(it, link) }
            val displayFileName = buildSafeDisplayFileName(
                title = candidateTitle,
                fallbackBase = "${link.platform.folderName}_${link.videoId}",
                extension = ext
            )

            val savedUri = gallerySaver.saveToPublicGallery(
                sourceFile = downloadedFile,
                displayName = displayFileName,
                isAudio = isAudio,
                folderSubdir = folderSubdir
            )

            cacheDir.listFiles()
                ?.filter { it.name.startsWith(safePrefix) }
                ?.forEach { it.delete() }

            onProgress(
                DownloadProgressUpdate(
                    progress = 1f,
                    stageLabel = "Сохранено в галерею",
                    speedText = "Готово",
                    etaText = ""
                )
            )
            savedUri
        }.onFailure { err ->
            if (err is CancellationException) throw err
        }
    }

    private fun isPlaceholderTitle(title: String, link: DetectedVideoLink): Boolean {
        val t = title.trim()
        return t.isBlank() ||
            t.startsWith("${link.platform.displayName} #") ||
            t == "${link.platform.displayName} · ${link.videoId}" ||
            t == link.videoId
    }

    private fun buildSafeDisplayFileName(
        title: String?,
        fallbackBase: String,
        extension: String
    ): String {
        val base = (title ?: "")
            .replace(Regex("""[\\/:*?"<>|\r\n\t]+"""), " ")
            .replace(Regex("""\s+"""), " ")
            .trim('.', ' ')
            .take(80)
            .trim('.', ' ')
            .ifBlank {
                fallbackBase
                    .replace(Regex("""[\\/:*?"<>|\r\n\t]+"""), "_")
                    .take(48)
                    .ifBlank { "ClipVault_Video" }
            }
        return "$base.$extension"
    }

    private fun parseInfoJsonMetadata(infoFile: File, link: DetectedVideoLink): VideoMetadata? {
        return runCatching {
            val raw = infoFile.readText()
            val obj = json.parseToJsonElement(raw).jsonObject
            val title = cleanMetaString(obj["title"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["fulltitle"]?.jsonPrimitive?.contentOrNull)
                ?: return@runCatching null
            val author = cleanMetaString(obj["uploader"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["channel"]?.jsonPrimitive?.contentOrNull)
                ?: cleanMetaString(obj["creator"]?.jsonPrimitive?.contentOrNull)
                ?: link.platform.displayName
            val description = cleanMetaString(obj["description"]?.jsonPrimitive?.contentOrNull)
                ?: "$title\nАвтор: $author\nИсточник: ${link.canonicalUrl}"
            val durationSec = obj["duration"]?.jsonPrimitive?.doubleOrNull?.toLong()?.coerceAtLeast(0L) ?: 0L
            val thumb = extractThumbFromObject(obj)
            VideoMetadata(
                title = title,
                author = author,
                description = description,
                durationSec = durationSec,
                thumbnailUrl = thumb
            )
        }.getOrNull()
    }

    suspend fun downloadCoverImage(
        thumbnailUrl: String,
        baseName: String,
        folderSubdir: String? = null
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
            val cleanBase = baseName
                .replace(Regex("[^a-zA-Z0-9а-яА-Я_-]"), "_")
                .take(36)
                .ifBlank { "cover" }
            val outFile = File(cacheDir, "${cleanBase}_cover_${System.currentTimeMillis()}.jpg")

            val req = Request.Builder()
                .url(thumbnailUrl)
                .header("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
                .build()
            httpClient.newCall(req).execute().use { resp ->
                if (!resp.isSuccessful) error("Сервер не отдал обложку (${resp.code})")
                val bytes = resp.body?.bytes() ?: error("Пустой ответ при загрузке обложки")
                outFile.writeBytes(bytes)
            }

            gallerySaver.saveImageToPictures(
                sourceFile = outFile,
                displayName = outFile.name,
                folderSubdir = folderSubdir
            ).also {
                outFile.delete()
            }
        }
    }

    suspend fun downloadSubtitles(
        link: DetectedVideoLink,
        baseName: String,
        folderSubdir: String? = null
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            val targetUrl = resolveTargetUrl(link)
            val cacheDir = File(context.cacheDir, "clipvault_subs").apply { mkdirs() }
            val safePrefix = "sub_${System.currentTimeMillis()}"
            val outputTemplate = File(cacheDir, "$safePrefix.%(ext)s").absolutePath

            val request = YoutubeDLRequest(targetUrl).apply {
                addOption("--skip-download")
                addOption("--no-playlist")
                addOption("--write-subs")
                addOption("--write-auto-subs")
                addOption("--sub-langs", "ru,en,ru.*,en.*")
                addOption("--sub-format", "srt/vtt/best")
                addOption("--convert-subs", "srt")
                addOption("-o", outputTemplate)
            }
            YoutubeDL.getInstance().execute(request, safePrefix)

            val subFile = cacheDir.listFiles()
                ?.firstOrNull {
                    it.name.startsWith(safePrefix) &&
                        (it.name.endsWith(".srt", true) || it.name.endsWith(".vtt", true)) &&
                        it.length() > 0L
                }
                ?: error("Для этого видео нет доступных субтитров")

            val cleanBase = baseName
                .replace(Regex("[^a-zA-Z0-9а-яА-Я_-]"), "_")
                .take(36)
                .ifBlank { "subtitles" }
            val ext = subFile.extension.lowercase().ifBlank { "srt" }
            val displayName = "${cleanBase}_${System.currentTimeMillis()}.$ext"

            gallerySaver.saveDocumentToDownloads(
                sourceFile = subFile,
                displayName = displayName,
                mimeType = "text/plain",
                folderSubdir = folderSubdir
            ).also {
                cacheDir.listFiles()
                    ?.filter { it.name.startsWith(safePrefix) }
                    ?.forEach { it.delete() }
            }
        }
    }

    private fun needsVkH264Normalization(file: File): Boolean {
        val extractor = MediaExtractor()
        return try {
            extractor.setDataSource(file.absolutePath)
            var hasVideo = false
            var needsTranscode = false
            for (i in 0 until extractor.trackCount) {
                val format = extractor.getTrackFormat(i)
                val mime = format.getString(MediaFormat.KEY_MIME)?.lowercase().orEmpty()
                if (mime.startsWith("video/")) {
                    hasVideo = true
                    if (mime != MediaFormat.MIMETYPE_VIDEO_AVC) {
                        needsTranscode = true
                        break
                    }
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N &&
                        format.containsKey(MediaFormat.KEY_COLOR_TRANSFER)
                    ) {
                        val transfer = format.getInteger(MediaFormat.KEY_COLOR_TRANSFER)
                        if (transfer == MediaFormat.COLOR_TRANSFER_ST2084 ||
                            transfer == MediaFormat.COLOR_TRANSFER_HLG
                        ) {
                            needsTranscode = true
                            break
                        }
                    }
                } else if (mime.startsWith("audio/")) {
                    if (mime != MediaFormat.MIMETYPE_AUDIO_AAC) {
                        needsTranscode = true
                        break
                    }
                }
            }
            hasVideo && needsTranscode
        } catch (_: Throwable) {
            false
        } finally {
            runCatching { extractor.release() }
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
        addOption("--continue")
        addOption("--retries", "5")
        addOption("--fragment-retries", "5")
        addOption("--geo-bypass")
        if (!compatibilityFallback) {
            addOption("--force-ipv4")
            addOption("--concurrent-fragments", "12")
            addOption("--buffer-size", "64K")
            if (ClipVaultApp.isAria2cReady) {
                addOption("--downloader", "libaria2c.so")
                addOption(
                    "--external-downloader-args",
                    "aria2c:--summary-interval=1 --file-allocation=none -c -x 16 -s 16 -k 1M --max-tries=5"
                )
            } else if (link.platform == VideoPlatform.YOUTUBE) {
                addOption("--http-chunk-size", "10M")
            }
        }
        addOption("--write-info-json")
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
            addOption("--remux-video", "mp4")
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
            val effectiveProgress = if (progress > 0f) {
                progress
            } else {
                aria2cPercentRegex.find(line)?.groupValues?.getOrNull(1)?.toFloatOrNull() ?: progress
            }
            val normalized = (effectiveProgress / 100f).coerceIn(0.05f, 0.82f)
            val speed = speedRegex.find(line)?.value
                ?: aria2cSpeedRegex.find(line)?.let { m ->
                    "${m.groupValues[1]} ${m.groupValues[2]}/s"
                }
                ?: ""
            val eta = if (etaInSeconds > 0) "~${etaInSeconds}с" else ""
            val stage = if (effectiveProgress >= 98f) "Сборка MP4 (FFmpeg)..." else "Загрузка видеопотока..."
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
                (link.platform == VideoPlatform.TIKTOK && (link.canonicalUrl.contains("vm.tiktok.com") || link.canonicalUrl.contains("vt.tiktok.com") || link.canonicalUrl.contains("/t/"))) ||
                (link.platform == VideoPlatform.PINTEREST && link.canonicalUrl.contains("pin.it")) ||
                (link.platform == VideoPlatform.REDDIT && link.canonicalUrl.contains("/s/"))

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

    private fun fetchRedditMetadata(canonicalUrl: String): VideoMetadata? {
        if (!canonicalUrl.contains("reddit.com/r/")) return null
        val jsonUrl = canonicalUrl.trimEnd('/') + ".json"
        val req = Request.Builder()
            .url(jsonUrl)
            .header("User-Agent", "android:com.clipvault.app:v1.0.0")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val arr = json.parseToJsonElement(body).jsonArray
            val postData = arr.firstOrNull()?.jsonObject
                ?.get("data")?.jsonObject
                ?.get("children")?.jsonArray
                ?.firstOrNull()?.jsonObject
                ?.get("data")?.jsonObject ?: return null
            val title = postData["title"]?.jsonPrimitive?.content ?: return null
            val subreddit = postData["subreddit_name_prefixed"]?.jsonPrimitive?.content ?: "Reddit"
            val thumb = postData["thumbnail"]?.jsonPrimitive?.content?.takeIf { it.startsWith("http") }
            return VideoMetadata(
                title = title,
                author = subreddit,
                description = "$title\nСообщество: $subreddit\nИсточник: $canonicalUrl",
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
