package com.clipvault.app.data

import android.content.ClipboardManager
import android.content.Context
import android.net.Uri

enum class VideoPlatform(val displayName: String) {
    YOUTUBE("YouTube"),
    INSTAGRAM("Instagram"),
    RUTUBE("Rutube")
}

data class DetectedVideoLink(
    val rawUrl: String,
    val canonicalUrl: String,
    val platform: VideoPlatform,
    val videoId: String
)

class ClipboardLinkMonitor(private val context: Context) {

    private var lastHandledUrl: String? = null

    fun inspectClipboardIfFresh(): DetectedVideoLink? {
        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            ?: return null
        if (!clipboard.hasPrimaryClip()) return null

        val clipText = clipboard.primaryClip
            ?.getItemAt(0)
            ?.coerceToText(context)
            ?.toString()
            ?.trim()
            ?: return null

        val extracted = extractSupportedLink(clipText) ?: return null
        if (extracted.canonicalUrl == lastHandledUrl) {
            return null
        }
        lastHandledUrl = extracted.canonicalUrl
        return extracted
    }

    fun markHandled(url: String) {
        lastHandledUrl = url
    }

    companion object {
        private val URL_REGEX = Regex("""https?://[^\s"<>]+""")

        fun extractSupportedLink(input: String): DetectedVideoLink? {
            val candidate = URL_REGEX.find(input)?.value ?: return null
            val uri = runCatching { Uri.parse(candidate) }.getOrNull() ?: return null
            val host = uri.host?.lowercase() ?: return null

            return when {
                host == "youtu.be" -> {
                    val id = uri.pathSegments.firstOrNull()?.takeIf { it.length in 6..20 } ?: return null
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("youtube.com") -> {
                    val vId = uri.getQueryParameter("v")?.takeIf { it.length in 6..20 }
                    val segs = uri.pathSegments
                    val pathId = if (segs.size >= 2 && segs[0] in listOf("shorts", "embed", "live")) {
                        segs[1]
                    } else null
                    val id = vId ?: pathId ?: return null
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("instagram.com") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it in listOf("reel", "reels", "p", "tv") }
                    val code = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val kind = if (segs[idx] == "p") "p" else if (segs[idx] == "tv") "tv" else "reel"
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.instagram.com/$kind/$code/",
                        platform = VideoPlatform.INSTAGRAM,
                        videoId = code
                    )
                }
                host.endsWith("rutube.ru") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it == "video" || it == "shorts" }
                    val id = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val type = segs[idx]
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://rutube.ru/$type/$id/",
                        platform = VideoPlatform.RUTUBE,
                        videoId = id
                    )
                }
                else -> null
            }
        }
    }
}
