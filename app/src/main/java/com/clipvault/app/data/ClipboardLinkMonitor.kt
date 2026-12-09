package com.clipvault.app.data

import android.content.ClipboardManager
import android.content.Context
import android.net.Uri

enum class VideoPlatform(val displayName: String, val folderName: String) {
    YOUTUBE("YouTube", "YouTube"),
    INSTAGRAM("Instagram", "Instagram"),
    RUTUBE("Rutube", "Rutube"),
    TIKTOK("TikTok", "TikTok"),
    VK("VK Видео", "VK"),
    X("X (Twitter)", "X")
}

data class DetectedVideoLink(
    val rawUrl: String,
    val canonicalUrl: String,
    val platform: VideoPlatform,
    val videoId: String
)

sealed interface ClipboardInspectResult {
    data class Found(val link: DetectedVideoLink) : ClipboardInspectResult
    data class Unsupported(val text: String) : ClipboardInspectResult
    data object Empty : ClipboardInspectResult
}

class ClipboardLinkMonitor(private val context: Context) {

    private var lastHandledUrl: String? = null

    fun inspectClipboardIfFresh(): DetectedVideoLink? {
        val result = readAndParseClipboard()
        val found = (result as? ClipboardInspectResult.Found)?.link ?: return null
        if (found.canonicalUrl == lastHandledUrl) {
            return null
        }
        lastHandledUrl = found.canonicalUrl
        return found
    }

    fun inspectClipboardForce(): ClipboardInspectResult {
        val result = readAndParseClipboard()
        if (result is ClipboardInspectResult.Found) {
            lastHandledUrl = result.link.canonicalUrl
        }
        return result
    }

    fun markHandled(url: String) {
        lastHandledUrl = url
    }

    private fun readAndParseClipboard(): ClipboardInspectResult {
        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            ?: return ClipboardInspectResult.Empty
        if (!clipboard.hasPrimaryClip()) return ClipboardInspectResult.Empty

        val clip = clipboard.primaryClip ?: return ClipboardInspectResult.Empty
        if (clip.itemCount <= 0) return ClipboardInspectResult.Empty

        val candidates = buildList {
            for (i in 0 until clip.itemCount) {
                val item = clip.getItemAt(i) ?: continue
                item.uri?.toString()?.takeIf { it.isNotBlank() }?.let { add(it) }
                item.text?.toString()?.takeIf { it.isNotBlank() }?.let { add(it) }
                item.htmlText?.takeIf { it.isNotBlank() }?.let { add(it) }
                runCatching { item.coerceToText(context)?.toString() }
                    .getOrNull()
                    ?.takeIf { it.isNotBlank() }
                    ?.let { add(it) }
            }
        }

        if (candidates.isEmpty()) return ClipboardInspectResult.Empty

        for (candidate in candidates) {
            val link = extractSupportedLink(candidate)
            if (link != null) {
                return ClipboardInspectResult.Found(link)
            }
        }

        val firstText = candidates.firstOrNull()?.trim().orEmpty()
        return if (firstText.isBlank()) {
            ClipboardInspectResult.Empty
        } else {
            ClipboardInspectResult.Unsupported(firstText)
        }
    }

    companion object {
        private val URL_REGEX = Regex(
            """(?:https?://)?(?:www\.|m\.|music\.|vm\.|vt\.|mobile\.)?(?:youtube\.com|youtu\.be|instagram\.com|rutube\.ru|tiktok\.com|vk\.com|vk\.ru|vkvideo\.ru|x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com)/[^\s"<>]+""",
            RegexOption.IGNORE_CASE
        )

        private val VK_ID_REGEX = Regex("""(video|clip)(-?\d+_\d+)""", RegexOption.IGNORE_CASE)

        fun extractSupportedLink(input: String): DetectedVideoLink? {
            val rawMatch = URL_REGEX.find(input)?.value ?: return null
            val cleaned = rawMatch.trimEnd('.', ',', ';', '!', '?', ')', ']', '"', '\'')
            val normalized = if (cleaned.startsWith("http://", ignoreCase = true) ||
                cleaned.startsWith("https://", ignoreCase = true)
            ) {
                cleaned
            } else {
                "https://$cleaned"
            }

            val uri = runCatching { Uri.parse(normalized) }.getOrNull() ?: return null
            val host = uri.host?.lowercase() ?: return null

            return when {
                host == "youtu.be" -> {
                    val id = uri.pathSegments.firstOrNull()?.takeIf { it.length in 6..20 } ?: return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("youtube.com") -> {
                    val vId = uri.getQueryParameter("v")?.takeIf { it.length in 6..20 }
                    val segs = uri.pathSegments
                    val pathId = if (segs.size >= 2 && segs[0] in listOf("shorts", "embed", "live", "v")) {
                        segs[1]
                    } else null
                    val id = vId ?: pathId ?: return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("instagram.com") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    if (segs[0] == "share" && segs.size >= 2) {
                        val id = segs.last()
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = normalized.substringBefore("?"),
                            platform = VideoPlatform.INSTAGRAM,
                            videoId = id
                        )
                    }
                    val idx = segs.indexOfFirst { it in listOf("reel", "reels", "p", "tv") }
                    val code = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val kind = when (segs[idx]) {
                        "p" -> "p"
                        "tv" -> "tv"
                        else -> "reel"
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.instagram.com/$kind/$code/",
                        platform = VideoPlatform.INSTAGRAM,
                        videoId = code
                    )
                }
                host.endsWith("rutube.ru") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it == "video" || it == "shorts" }
                    if (idx < 0 || idx + 1 >= segs.size) return null
                    val type = segs[idx]
                    val isPrivate = segs.getOrNull(idx + 1) == "private" && idx + 2 < segs.size
                    val id = if (isPrivate) segs[idx + 2] else segs[idx + 1]
                    val privateKey = uri.getQueryParameter("p")
                    val canonical = if (isPrivate && !privateKey.isNullOrBlank()) {
                        "https://rutube.ru/video/private/$id/?p=$privateKey"
                    } else {
                        "https://rutube.ru/$type/$id/"
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = canonical,
                        platform = VideoPlatform.RUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("tiktok.com") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    val videoIdx = segs.indexOf("video")
                    val id = when {
                        videoIdx >= 0 && videoIdx + 1 < segs.size -> segs[videoIdx + 1]
                        else -> segs.lastOrNull()?.takeIf { it.isNotBlank() } ?: return null
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = normalized.substringBefore("?"),
                        platform = VideoPlatform.TIKTOK,
                        videoId = id
                    )
                }
                host.endsWith("vk.com") || host.endsWith("vk.ru") || host.endsWith("vkvideo.ru") -> {
                    val zParam = uri.getQueryParameter("z")
                    val match = (zParam?.let { VK_ID_REGEX.find(it) }) ?: VK_ID_REGEX.find(normalized)
                    if (match != null) {
                        val kind = match.groupValues[1].lowercase()
                        val numericId = match.groupValues[2]
                        val domain = if (host.endsWith("vkvideo.ru")) "vkvideo.ru" else "vk.com"
                        DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = "https://$domain/$kind$numericId",
                            platform = VideoPlatform.VK,
                            videoId = "${kind}$numericId"
                        )
                    } else {
                        val oid = uri.getQueryParameter("oid")
                        val vid = uri.getQueryParameter("id")
                        if (!oid.isNullOrBlank() && !vid.isNullOrBlank()) {
                            DetectedVideoLink(
                                rawUrl = normalized,
                                canonicalUrl = "https://vk.com/video${oid}_$vid",
                                platform = VideoPlatform.VK,
                                videoId = "video${oid}_$vid"
                            )
                        } else null
                    }
                }
                host.endsWith("x.com") || host.endsWith("twitter.com") ||
                    host == "fxtwitter.com" || host == "vxtwitter.com" -> {
                    val segs = uri.pathSegments
                    val statusIdx = segs.indexOf("status")
                    val statusId = if (statusIdx >= 0 && statusIdx + 1 < segs.size) {
                        segs[statusIdx + 1].takeWhile { it.isDigit() }
                    } else null
                    if (statusId.isNullOrBlank()) return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://x.com/i/status/$statusId",
                        platform = VideoPlatform.X,
                        videoId = statusId
                    )
                }
                else -> null
            }
        }
    }
}
