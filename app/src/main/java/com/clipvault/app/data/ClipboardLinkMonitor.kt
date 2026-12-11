package com.clipvault.app.data

import android.content.ClipboardManager
import android.content.Context
import android.net.Uri

enum class VideoPlatform(val displayName: String, val folderName: String) {
    YOUTUBE("YouTube", "YouTube"),
    INSTAGRAM("Instagram", "Instagram"),
    TIKTOK("TikTok", "TikTok"),
    VK("VK Видео", "VK"),
    X("X (Twitter)", "X"),
    RUTUBE("Rutube", "Rutube"),
    PINTEREST("Pinterest", "Pinterest"),
    REDDIT("Reddit", "Reddit"),
    TWITCH("Twitch", "Twitch")
}

data class DetectedVideoLink(
    val rawUrl: String,
    val canonicalUrl: String,
    val platform: VideoPlatform,
    val videoId: String,
    val playlistId: String? = null,
    val playlistUrl: String? = null
) {
    val isPurePlaylist: Boolean
        get() = playlistId != null && (videoId == playlistId || videoId == "pl_$playlistId")
}

sealed interface ClipboardInspectResult {
    data class Found(val link: DetectedVideoLink) : ClipboardInspectResult
    data class FoundBatch(val links: List<DetectedVideoLink>) : ClipboardInspectResult
    data class Unsupported(val text: String) : ClipboardInspectResult
    data object Empty : ClipboardInspectResult
}

class ClipboardLinkMonitor(private val context: Context) {

    private var lastHandledUrl: String? = null

    fun inspectClipboardIfFresh(): ClipboardInspectResult? {
        val result = readAndParseClipboard()
        return when (result) {
            is ClipboardInspectResult.Found -> {
                if (result.link.canonicalUrl == lastHandledUrl) return null
                lastHandledUrl = result.link.canonicalUrl
                result
            }
            is ClipboardInspectResult.FoundBatch -> {
                val signature = result.links.joinToString("|") { it.canonicalUrl }
                if (signature == lastHandledUrl) return null
                lastHandledUrl = signature
                result
            }
            else -> null
        }
    }

    fun inspectClipboardForce(): ClipboardInspectResult {
        val result = readAndParseClipboard()
        when (result) {
            is ClipboardInspectResult.Found -> lastHandledUrl = result.link.canonicalUrl
            is ClipboardInspectResult.FoundBatch -> {
                lastHandledUrl = result.links.joinToString("|") { it.canonicalUrl }
            }
            else -> Unit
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

        val allLinks = candidates
            .flatMap { extractAllSupportedLinks(it) }
            .distinctBy { it.canonicalUrl }

        if (allLinks.size >= 2) {
            return ClipboardInspectResult.FoundBatch(allLinks)
        }
        if (allLinks.size == 1) {
            return ClipboardInspectResult.Found(allLinks.first())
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
            """(?:https?://)?(?:www\.|m\.|music\.|vm\.|vt\.|mobile\.|old\.|new\.|ru\.|v\.|clips\.)?(?:youtube\.com|youtu\.be|instagram\.com|rutube\.ru|tiktok\.com|vk\.com|vk\.ru|vkvideo\.ru|x\.com|twitter\.com|fxtwitter\.com|vxtwitter\.com|pinterest\.com|pinterest\.[a-z]{2,3}|pin\.it|reddit\.com|redd\.it|v\.redd\.it|twitch\.tv)/[^\s"<>]+""",
            RegexOption.IGNORE_CASE
        )

        private val VK_ID_REGEX = Regex("""(video|clip)(-?\d+_\d+)""", RegexOption.IGNORE_CASE)
        private val VK_PLAYLIST_ID_REGEX = Regex("""^-?\d+(?:_-?\d+)?$""")
        private val VK_Z_PLAYLIST_REGEX = Regex("""(?:pl|album)_?(-?\d+_-?\d+)""", RegexOption.IGNORE_CASE)
        private val VK_ALBUM_SECTION_REGEX = Regex("""album_(\d+)""", RegexOption.IGNORE_CASE)
        private val PLAYLIST_ID_REGEX = Regex("""^[a-zA-Z0-9_-]{4,80}$""")

        private fun sanitizePlaylistParam(rawList: String?, allowShort: Boolean): String? {
            val cleaned = rawList?.trim()?.takeIf { PLAYLIST_ID_REGEX.matches(it) } ?: return null
            if (!allowShort && (cleaned.length < 8 || cleaned.equals("WL", ignoreCase = true))) {
                return null
            }
            return cleaned
        }

        fun extractAllSupportedLinks(input: String): List<DetectedVideoLink> {
            return URL_REGEX.findAll(input)
                .mapNotNull { parseMatchedUrl(it.value) }
                .distinctBy { it.canonicalUrl }
                .toList()
        }

        fun extractSupportedLink(input: String): DetectedVideoLink? {
            val rawMatch = URL_REGEX.find(input)?.value ?: return null
            return parseMatchedUrl(rawMatch)
        }

        private fun parseMatchedUrl(rawMatch: String): DetectedVideoLink? {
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
                    val listId = sanitizePlaylistParam(uri.getQueryParameter("list"), allowShort = false)
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id,
                        playlistId = listId,
                        playlistUrl = listId?.let { "https://www.youtube.com/playlist?list=$it" }
                    )
                }
                host.endsWith("youtube.com") -> {
                    val segs = uri.pathSegments
                    val rawList = uri.getQueryParameter("list")
                    if (segs.firstOrNull() == "playlist") {
                        val listId = sanitizePlaylistParam(rawList, allowShort = true) ?: return null
                        val plUrl = "https://www.youtube.com/playlist?list=$listId"
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = plUrl,
                            platform = VideoPlatform.YOUTUBE,
                            videoId = listId,
                            playlistId = listId,
                            playlistUrl = plUrl
                        )
                    }
                    val vId = uri.getQueryParameter("v")?.takeIf { it.length in 6..20 }
                    val pathId = if (segs.size >= 2 && segs[0] in listOf("shorts", "embed", "live", "v")) {
                        segs[1]
                    } else null
                    val id = vId ?: pathId ?: run {
                        val listOnly = sanitizePlaylistParam(rawList, allowShort = true) ?: return null
                        val plUrl = "https://www.youtube.com/playlist?list=$listOnly"
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = plUrl,
                            platform = VideoPlatform.YOUTUBE,
                            videoId = listOnly,
                            playlistId = listOnly,
                            playlistUrl = plUrl
                        )
                    }
                    val listId = sanitizePlaylistParam(rawList, allowShort = false)
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id,
                        playlistId = listId,
                        playlistUrl = listId?.let { "https://www.youtube.com/playlist?list=$it" }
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
                    val domain = if (host.endsWith("vkvideo.ru")) "vkvideo.ru" else "vk.com"
                    val segs = uri.pathSegments
                    val zParam = uri.getQueryParameter("z")
                    val sectionParam = uri.getQueryParameter("section")

                    val plSegIdx = segs.indexOf("playlist")
                    val pathPlaylistId = if (plSegIdx >= 0 && plSegIdx + 1 < segs.size) {
                        segs[plSegIdx + 1].takeIf { VK_PLAYLIST_ID_REGEX.matches(it) }
                    } else null

                    val zPlaylistId = zParam?.let { VK_Z_PLAYLIST_REGEX.find(it)?.groupValues?.getOrNull(1) }

                    val videosSeg = segs.firstOrNull { it.startsWith("videos") && it.length > 6 }
                    val ownerFromVideos = videosSeg?.removePrefix("videos")?.takeIf { Regex("""^-?\d+$""").matches(it) }
                    val albumFromSection = sectionParam?.let { VK_ALBUM_SECTION_REGEX.find(it)?.groupValues?.getOrNull(1) }
                    val albumPlaylistId = if (ownerFromVideos != null && albumFromSection != null) {
                        "${ownerFromVideos}_$albumFromSection"
                    } else null

                    val resolvedPlaylistId = pathPlaylistId ?: zPlaylistId ?: albumPlaylistId
                    val resolvedPlaylistUrl = when {
                        pathPlaylistId != null || zPlaylistId != null -> {
                            val id = pathPlaylistId ?: zPlaylistId!!
                            "https://$domain/playlist/$id"
                        }
                        albumPlaylistId != null -> "https://$domain/videos$ownerFromVideos?section=album_$albumFromSection"
                        else -> null
                    }

                    val match = (zParam?.let { VK_ID_REGEX.find(it) }) ?: VK_ID_REGEX.find(normalized)
                    if (match != null) {
                        val kind = match.groupValues[1].lowercase()
                        val numericId = match.groupValues[2]
                        DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = "https://$domain/$kind$numericId",
                            platform = VideoPlatform.VK,
                            videoId = "${kind}$numericId",
                            playlistId = resolvedPlaylistId,
                            playlistUrl = resolvedPlaylistUrl
                        )
                    } else {
                        val oid = uri.getQueryParameter("oid")
                        val vid = uri.getQueryParameter("id")
                        if (!oid.isNullOrBlank() && !vid.isNullOrBlank()) {
                            DetectedVideoLink(
                                rawUrl = normalized,
                                canonicalUrl = "https://$domain/video${oid}_$vid",
                                platform = VideoPlatform.VK,
                                videoId = "video${oid}_$vid",
                                playlistId = resolvedPlaylistId,
                                playlistUrl = resolvedPlaylistUrl
                            )
                        } else if (resolvedPlaylistId != null && resolvedPlaylistUrl != null) {
                            DetectedVideoLink(
                                rawUrl = normalized,
                                canonicalUrl = resolvedPlaylistUrl,
                                platform = VideoPlatform.VK,
                                videoId = "pl_$resolvedPlaylistId",
                                playlistId = resolvedPlaylistId,
                                playlistUrl = resolvedPlaylistUrl
                            )
                        } else {
                            val handle = when {
                                segs.size >= 2 && segs[0] == "video" && segs[1].startsWith("@") -> segs[1]
                                host.endsWith("vkvideo.ru") && segs.firstOrNull()?.startsWith("@") == true -> segs[0]
                                else -> null
                            }
                            when {
                                handle != null -> {
                                    val channelUrl = "https://$domain/video/$handle/all"
                                    val plKey = "pl_${handle.removePrefix("@")}"
                                    DetectedVideoLink(
                                        rawUrl = normalized,
                                        canonicalUrl = channelUrl,
                                        platform = VideoPlatform.VK,
                                        videoId = plKey,
                                        playlistId = plKey,
                                        playlistUrl = channelUrl
                                    )
                                }
                                ownerFromVideos != null -> {
                                    val channelUrl = "https://$domain/videos$ownerFromVideos"
                                    val plKey = "pl_$ownerFromVideos"
                                    DetectedVideoLink(
                                        rawUrl = normalized,
                                        canonicalUrl = channelUrl,
                                        platform = VideoPlatform.VK,
                                        videoId = plKey,
                                        playlistId = plKey,
                                        playlistUrl = channelUrl
                                    )
                                }
                                else -> null
                            }
                        }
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
                host == "pin.it" || host.contains("pinterest.") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    if (host == "pin.it") {
                        val code = segs.firstOrNull()?.takeIf { it.isNotBlank() } ?: return null
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = "https://pin.it/$code",
                            platform = VideoPlatform.PINTEREST,
                            videoId = code
                        )
                    }
                    val pinIdx = segs.indexOf("pin")
                    val pinId = if (pinIdx >= 0 && pinIdx + 1 < segs.size) segs[pinIdx + 1] else return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.pinterest.com/pin/$pinId/",
                        platform = VideoPlatform.PINTEREST,
                        videoId = pinId
                    )
                }
                host == "redd.it" || host == "v.redd.it" || host.endsWith("reddit.com") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    if (host == "redd.it" || host == "v.redd.it") {
                        val id = segs.firstOrNull()?.takeIf { it.isNotBlank() } ?: return null
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = "https://$host/$id",
                            platform = VideoPlatform.REDDIT,
                            videoId = id
                        )
                    }
                    val commentsIdx = segs.indexOf("comments")
                    val shareIdx = segs.indexOf("s")
                    val id = when {
                        commentsIdx >= 0 && commentsIdx + 1 < segs.size -> segs[commentsIdx + 1]
                        shareIdx >= 0 && shareIdx + 1 < segs.size -> segs[shareIdx + 1]
                        else -> return null
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = normalized.substringBefore("?"),
                        platform = VideoPlatform.REDDIT,
                        videoId = id
                    )
                }
                host == "clips.twitch.tv" || host.endsWith("twitch.tv") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    val clipIdx = segs.indexOf("clip")
                    val slug = when {
                        host == "clips.twitch.tv" -> segs.firstOrNull()
                        clipIdx >= 0 && clipIdx + 1 < segs.size -> segs[clipIdx + 1]
                        else -> null
                    }?.takeIf { it.isNotBlank() } ?: return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://clips.twitch.tv/$slug",
                        platform = VideoPlatform.TWITCH,
                        videoId = slug
                    )
                }
                else -> null
            }
        }
    }
}
