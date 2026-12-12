package com.clipvault.app.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.IntentSender
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clipvault.app.ClipVaultApp
import com.clipvault.app.data.ClipboardInspectResult
import com.clipvault.app.data.ClipboardLinkMonitor
import com.clipvault.app.data.DeleteMediaResult
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.DownloadForegroundService
import com.clipvault.app.data.GalleryMediaSaver
import com.clipvault.app.data.LocalMediaStats
import com.clipvault.app.data.MediaToolAction
import com.clipvault.app.data.MediaToolsProcessor
import com.clipvault.app.data.StudioClipSpec
import com.clipvault.app.data.StudioProjectSpec
import com.clipvault.app.data.StudioTextOverlaySpec
import com.clipvault.app.data.VideoExtractorRepository
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoPlaylistInfo
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.theme.ThemeSeed
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Semaphore
import kotlinx.coroutines.sync.withPermit
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.Locale
import java.util.UUID
import java.util.concurrent.atomic.AtomicInteger

data class DownloadTaskUi(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val author: String = "",
    val description: String = "",
    val platform: VideoPlatform,
    val quality: VideoQuality,
    val progress: Float = 0f,
    val stageLabel: String = "Подготовка...",
    val speedText: String = "",
    val etaText: String = "",
    val isCompleted: Boolean = false,
    val isPaused: Boolean = false,
    val error: String? = null,
    val galleryUri: Uri? = null,
    val thumbnailUrl: String? = null,
    val sourceLink: DetectedVideoLink? = null,
    val folderSubdir: String? = null
)

@Serializable
private data class PersistedTaskRecord(
    val id: String,
    val title: String,
    val author: String,
    val description: String,
    val platformName: String,
    val qualityId: String,
    val galleryUriString: String?,
    val thumbnailUrl: String?,
    val rawUrl: String?,
    val canonicalUrl: String?,
    val videoId: String?
)

data class MainUiState(
    val inputUrl: String = "",
    val clipboardPromptLink: DetectedVideoLink? = null,
    val clipboardMetadata: VideoMetadata? = null,
    val isLoadingMetadata: Boolean = false,
    val duplicateMatchTask: DownloadTaskUi? = null,
    val selectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val autoDetectClipboard: Boolean = true,
    val organizeByPlatform: Boolean = false,
    val vkCompatibilityMode: Boolean = true,
    val themeSeed: ThemeSeed = ThemeSeed.NEON_TRIAD,
    val tasks: List<DownloadTaskUi> = emptyList(),
    val activePlayerTask: DownloadTaskUi? = null,
    val mediaToolTargetTask: DownloadTaskUi? = null,
    val mediaToolStats: LocalMediaStats? = null,
    val isProcessingMediaTool: Boolean = false,
    val mediaToolProgress: Float = 0f,
    val mediaToolLabel: String = "",
    val isSavingExtraAsset: Boolean = false,
    val studioProject: StudioProjectSpec = StudioProjectSpec(),
    val studioSelectedClipId: String? = null,
    val isExportingStudio: Boolean = false,
    val studioExportProgress: Float = 0f,
    val batchQueueLinks: List<DetectedVideoLink> = emptyList(),
    val batchDuplicateUrls: Set<String> = emptySet(),
    val batchSelectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val activePlaylistLink: DetectedVideoLink? = null,
    val playlistInfo: VideoPlaylistInfo? = null,
    val isLoadingPlaylist: Boolean = false,
    val playlistError: String? = null,
    val playlistSelectedIds: Set<String> = emptySet(),
    val playlistDuplicateIds: Set<String> = emptySet(),
    val playlistSelectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val playlistSubfolderEnabled: Boolean = true,
    val ytdlVersion: String? = null,
    val isUpdatingYtdl: Boolean = false,
    val ytdlUpdateStatus: String? = null,
    val clipboardNotice: String? = null,
    val pendingDeleteIntentSender: IntentSender? = null
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val clipboardMonitor = ClipboardLinkMonitor(application)
    private val gallerySaver = GalleryMediaSaver(application)
    private val mediaTools = MediaToolsProcessor(application, gallerySaver)
    private val repository = VideoExtractorRepository(application, gallerySaver, mediaTools)
    private val prefs = application.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val historyJson = Json { ignoreUnknownKeys = true }

    private val activeJobs = mutableMapOf<String, Job>()
    private val downloadSemaphore = Semaphore(2)
    private var mediaToolJob: Job? = null
    private var playlistEnrichJob: Job? = null
    private var pendingPermissionDeleteTask: DownloadTaskUi? = null
    private val pendingBulkDeleteQueue = ArrayDeque<DownloadTaskUi>()

    val mediaToolsEngine: MediaToolsProcessor
        get() = mediaTools

    private val _uiState = MutableStateFlow(
        MainUiState(
            organizeByPlatform = prefs.getBoolean(KEY_ORGANIZE_BY_PLATFORM, false),
            vkCompatibilityMode = prefs.getBoolean(KEY_VK_COMPAT_MODE, true)
        )
    )
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    init {
        loadPersistedHistory()
        refreshEngineVersion()
    }

    private fun refreshEngineVersion() {
        viewModelScope.launch(Dispatchers.IO) {
            val ver = ClipVaultApp.getEngineVersion(getApplication())
            if (!ver.isNullOrBlank()) {
                _uiState.update { it.copy(ytdlVersion = ver) }
            }
        }
    }

    fun updateExtractorEngine(preferNightly: Boolean = true) {
        if (_uiState.value.isUpdatingYtdl) return
        _uiState.update {
            it.copy(
                isUpdatingYtdl = true,
                ytdlUpdateStatus = "Проверка обновлений yt-dlp..."
            )
        }
        viewModelScope.launch(Dispatchers.IO) {
            val res = ClipVaultApp.forceUpdateExtractorWithResult(getApplication(), preferNightly)
            _uiState.update { state ->
                state.copy(
                    isUpdatingYtdl = false,
                    ytdlVersion = res.version ?: state.ytdlVersion,
                    ytdlUpdateStatus = res.message,
                    clipboardNotice = res.message
                )
            }
        }
    }

    fun onUrlInputChange(value: String) {
        _uiState.update { it.copy(inputUrl = value) }
    }

    fun onWindowFocusGained() {
        if (!_uiState.value.autoDetectClipboard) return
        if (_uiState.value.clipboardPromptLink != null ||
            _uiState.value.batchQueueLinks.isNotEmpty() ||
            _uiState.value.activePlaylistLink != null
        ) return
        when (val fresh = clipboardMonitor.inspectClipboardIfFresh()) {
            is ClipboardInspectResult.Found -> {
                if (fresh.link.isPurePlaylist) {
                    openPlaylist(fresh.link)
                } else {
                    presentDownloadPrompt(fresh.link)
                }
            }
            is ClipboardInspectResult.FoundBatch -> presentBatchPrompt(fresh.links)
            else -> Unit
        }
    }

    fun checkClipboardManually() {
        when (val result = clipboardMonitor.inspectClipboardForce()) {
            is ClipboardInspectResult.Found -> {
                _uiState.update { it.copy(inputUrl = result.link.canonicalUrl) }
                if (result.link.isPurePlaylist) {
                    openPlaylist(result.link)
                } else {
                    presentDownloadPrompt(result.link)
                }
            }
            is ClipboardInspectResult.FoundBatch -> {
                _uiState.update {
                    it.copy(inputUrl = result.links.joinToString("\n") { l -> l.canonicalUrl })
                }
                presentBatchPrompt(result.links)
            }
            is ClipboardInspectResult.Unsupported -> {
                _uiState.update {
                    it.copy(
                        inputUrl = result.text.take(300),
                        clipboardNotice = "В буфере нет ссылки поддерживаемой площадки"
                    )
                }
            }
            ClipboardInspectResult.Empty -> {
                _uiState.update {
                    it.copy(clipboardNotice = "Буфер обмена пуст — вставьте ссылку вручную или через «Поделиться»")
                }
            }
        }
    }

    fun clearClipboardNotice() {
        _uiState.update { it.copy(clipboardNotice = null) }
    }

    fun onSharedTextReceived(sharedText: String) {
        val links = ClipboardLinkMonitor.extractAllSupportedLinks(sharedText)
        when {
            links.size >= 2 -> {
                clipboardMonitor.markHandled(links.joinToString("|") { it.canonicalUrl })
                presentBatchPrompt(links)
            }
            links.size == 1 -> {
                val link = links.first()
                clipboardMonitor.markHandled(link.canonicalUrl)
                if (link.isPurePlaylist) {
                    openPlaylist(link)
                } else {
                    presentDownloadPrompt(link)
                }
            }
        }
    }

    fun inspectManualUrl() {
        val links = ClipboardLinkMonitor.extractAllSupportedLinks(_uiState.value.inputUrl)
        when {
            links.size >= 2 -> presentBatchPrompt(links)
            links.size == 1 -> {
                val link = links.first()
                if (link.isPurePlaylist) {
                    openPlaylist(link)
                } else {
                    presentDownloadPrompt(link)
                }
            }
            else -> {
                _uiState.update {
                    it.copy(clipboardNotice = "Укажите ссылку YouTube/VK (ролик или плейлист), Instagram, TikTok, X, Rutube, Pinterest, Reddit или Twitch")
                }
            }
        }
    }

    fun openPlaylist(link: DetectedVideoLink) {
        playlistEnrichJob?.cancel()
        playlistEnrichJob = null
        val targetPlaylistUrl = link.playlistUrl ?: link.canonicalUrl
        val targetPlaylistId = link.playlistId ?: link.videoId
        val targetLink = link.copy(
            canonicalUrl = targetPlaylistUrl,
            playlistId = targetPlaylistId,
            playlistUrl = targetPlaylistUrl
        )
        _uiState.update { state ->
            state.copy(
                clipboardPromptLink = null,
                clipboardMetadata = null,
                isLoadingMetadata = false,
                duplicateMatchTask = null,
                batchQueueLinks = emptyList(),
                batchDuplicateUrls = emptySet(),
                activePlaylistLink = targetLink,
                playlistInfo = null,
                isLoadingPlaylist = true,
                playlistError = null,
                playlistSelectedIds = emptySet(),
                playlistDuplicateIds = emptySet(),
                playlistSelectedQuality = state.selectedQuality
            )
        }
        viewModelScope.launch {
            val result = repository.fetchPlaylist(targetLink)
            result.onSuccess { info ->
                val dupes = withContext(Dispatchers.IO) {
                    info.entries
                        .filter { findDuplicateMatch(it.link) != null }
                        .map { it.link.videoId }
                        .toSet()
                }
                val initialSelection = info.entries
                    .map { it.link.videoId }
                    .filterNot { it in dupes }
                    .toSet()
                    .ifEmpty { info.entries.map { it.link.videoId }.toSet() }

                _uiState.update { state ->
                    if (state.activePlaylistLink?.canonicalUrl != targetLink.canonicalUrl) return@update state
                    state.copy(
                        playlistInfo = info,
                        isLoadingPlaylist = false,
                        playlistError = null,
                        playlistDuplicateIds = dupes,
                        playlistSelectedIds = initialSelection
                    )
                }

                if (info.entries.any { it.needsMetadata }) {
                    playlistEnrichJob = viewModelScope.launch(Dispatchers.IO) {
                        enrichPlaylistEntries(targetLink.canonicalUrl, info)
                    }
                }
            }.onFailure { err ->
                _uiState.update { state ->
                    if (state.activePlaylistLink?.canonicalUrl != targetLink.canonicalUrl) return@update state
                    state.copy(
                        isLoadingPlaylist = false,
                        playlistError = err.localizedMessage ?: "Не удалось загрузить список видео плейлиста"
                    )
                }
            }
        }
    }

    private suspend fun enrichPlaylistEntries(expectedCanonicalUrl: String, info: VideoPlaylistInfo) {
        val targets = info.entries.filter { it.needsMetadata }
        if (targets.isEmpty()) return
        val cursor = AtomicInteger(0)
        coroutineScope {
            repeat(3) {
                launch {
                    while (isActive && _uiState.value.activePlaylistLink?.canonicalUrl == expectedCanonicalUrl) {
                        val idx = cursor.getAndIncrement()
                        if (idx >= targets.size) break
                        val entry = targets[idx]
                        val meta = runCatching { repository.fetchMetadata(entry.link) }.getOrNull() ?: continue
                        val hasRealTitle = !isPlaceholderTitle(meta.title, entry.link)
                        if (!hasRealTitle && meta.thumbnailUrl == null) continue

                        _uiState.update { state ->
                            if (state.activePlaylistLink?.canonicalUrl != expectedCanonicalUrl) return@update state
                            val currentPl = state.playlistInfo ?: return@update state
                            val updatedEntries = currentPl.entries.map { item ->
                                if (item.link.videoId == entry.link.videoId) {
                                    item.copy(
                                        title = if (hasRealTitle) meta.title else item.title,
                                        author = meta.author.takeIf { it.isNotBlank() } ?: item.author,
                                        durationSec = if (meta.durationSec > 0L) meta.durationSec else item.durationSec,
                                        thumbnailUrl = meta.thumbnailUrl ?: item.thumbnailUrl,
                                        needsMetadata = !hasRealTitle
                                    )
                                } else item
                            }
                            val updatedPlThumb = currentPl.thumbnailUrl ?: meta.thumbnailUrl
                            state.copy(
                                playlistInfo = currentPl.copy(
                                    thumbnailUrl = updatedPlThumb,
                                    entries = updatedEntries
                                )
                            )
                        }
                    }
                }
            }
        }
    }

    fun togglePlaylistVideoSelection(videoId: String) {
        _uiState.update { state ->
            val next = if (videoId in state.playlistSelectedIds) {
                state.playlistSelectedIds - videoId
            } else {
                state.playlistSelectedIds + videoId
            }
            state.copy(playlistSelectedIds = next)
        }
    }

    fun selectAllPlaylistVideos(skipDuplicates: Boolean = false) {
        _uiState.update { state ->
            val entries = state.playlistInfo?.entries.orEmpty()
            val next = entries
                .map { it.link.videoId }
                .filter { !skipDuplicates || it !in state.playlistDuplicateIds }
                .toSet()
            state.copy(playlistSelectedIds = next)
        }
    }

    fun clearPlaylistSelection() {
        _uiState.update { it.copy(playlistSelectedIds = emptySet()) }
    }

    fun selectPlaylistQuality(quality: VideoQuality) {
        _uiState.update { it.copy(playlistSelectedQuality = quality) }
    }

    fun setPlaylistSubfolderEnabled(enabled: Boolean) {
        _uiState.update { it.copy(playlistSubfolderEnabled = enabled) }
    }

    fun dismissPlaylistPrompt() {
        playlistEnrichJob?.cancel()
        playlistEnrichJob = null
        _uiState.update {
            it.copy(
                activePlaylistLink = null,
                playlistInfo = null,
                isLoadingPlaylist = false,
                playlistError = null,
                playlistSelectedIds = emptySet(),
                playlistDuplicateIds = emptySet()
            )
        }
    }

    fun startPlaylistDownloads() {
        val state = _uiState.value
        val info = state.playlistInfo ?: return
        val selectedIds = state.playlistSelectedIds
        val targets = info.entries.filter { it.link.videoId in selectedIds }
        if (targets.isEmpty()) return

        val quality = state.playlistSelectedQuality
        val customSubdir = if (state.playlistSubfolderEnabled) {
            if (state.organizeByPlatform) {
                "${info.platform.folderName}/${info.title}"
            } else {
                info.title
            }
        } else {
            null
        }

        dismissPlaylistPrompt()

        val newTasks = targets.map { entry ->
            DownloadTaskUi(
                title = entry.title,
                author = entry.author,
                description = "${entry.title}\nПлейлист: ${info.title}\nАвтор: ${entry.author}\nСсылка: ${entry.link.canonicalUrl}",
                platform = info.platform,
                quality = quality,
                stageLabel = "В очереди (плейлист)...",
                speedText = "Ожидание",
                thumbnailUrl = entry.thumbnailUrl,
                sourceLink = entry.link,
                folderSubdir = customSubdir
            )
        }

        _uiState.update {
            it.copy(
                tasks = newTasks + it.tasks,
                inputUrl = "",
                clipboardNotice = "Из плейлиста добавлено в очередь: ${newTasks.size}"
            )
        }

        newTasks.forEach { task ->
            val link = task.sourceLink ?: return@forEach
            launchDownloadTask(
                taskId = task.id,
                link = link,
                quality = quality,
                notificationTitle = task.title,
                customFolderSubdir = customSubdir
            )
        }
    }

    fun selectBatchQuality(quality: VideoQuality) {
        _uiState.update { it.copy(batchSelectedQuality = quality) }
    }

    fun removeLinkFromBatch(canonicalUrl: String) {
        _uiState.update { state ->
            val nextLinks = state.batchQueueLinks.filterNot { it.canonicalUrl == canonicalUrl }
            state.copy(
                batchQueueLinks = nextLinks,
                batchDuplicateUrls = state.batchDuplicateUrls - canonicalUrl
            )
        }
    }

    fun dismissBatchPrompt() {
        _uiState.update {
            it.copy(batchQueueLinks = emptyList(), batchDuplicateUrls = emptySet())
        }
    }

    fun startBatchDownloads(skipDuplicates: Boolean = true) {
        val state = _uiState.value
        val links = state.batchQueueLinks
        if (links.isEmpty()) return

        val dupes = state.batchDuplicateUrls
        val targets = if (skipDuplicates) {
            links.filterNot { it.canonicalUrl in dupes }
        } else {
            links
        }

        dismissBatchPrompt()
        if (targets.isEmpty()) {
            _uiState.update { it.copy(clipboardNotice = "Все ссылки из списка уже есть в галерее") }
            return
        }

        val quality = state.batchSelectedQuality
        val newTasks = targets.map { link ->
            val thumb = if (link.platform == VideoPlatform.YOUTUBE) {
                "https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg"
            } else null
            DownloadTaskUi(
                title = "${link.platform.displayName} · ${link.videoId}",
                author = link.platform.displayName,
                description = link.canonicalUrl,
                platform = link.platform,
                quality = quality,
                stageLabel = "В очереди...",
                speedText = "Ожидание",
                thumbnailUrl = thumb,
                sourceLink = link
            )
        }

        _uiState.update {
            it.copy(
                tasks = newTasks.reversed() + it.tasks,
                inputUrl = "",
                clipboardNotice = "В очередь добавлено роликов: ${newTasks.size}"
            )
        }

        newTasks.forEach { task ->
            val link = task.sourceLink ?: return@forEach
            viewModelScope.launch {
                val meta = runCatching { repository.fetchMetadata(link) }.getOrNull()
                if (meta != null) {
                    _uiState.update { curr ->
                        curr.copy(
                            tasks = curr.tasks.map { item ->
                                if (item.id == task.id) {
                                    item.copy(
                                        title = meta.title,
                                        author = meta.author,
                                        description = meta.description,
                                        thumbnailUrl = meta.thumbnailUrl ?: item.thumbnailUrl
                                    )
                                } else item
                            }
                        )
                    }
                    persistCompletedHistory()
                }
            }
            launchDownloadTask(task.id, link, quality, task.title)
        }
    }

    private fun presentBatchPrompt(links: List<DetectedVideoLink>) {
        viewModelScope.launch {
            val dupes = withContext(Dispatchers.IO) {
                links.filter { findDuplicateMatch(it) != null }
                    .map { it.canonicalUrl }
                    .toSet()
            }
            _uiState.update {
                it.copy(
                    clipboardPromptLink = null,
                    batchQueueLinks = links,
                    batchDuplicateUrls = dupes,
                    batchSelectedQuality = it.selectedQuality
                )
            }
        }
    }

    fun dismissClipboardPrompt() {
        _uiState.update {
            it.copy(
                clipboardPromptLink = null,
                clipboardMetadata = null,
                isLoadingMetadata = false,
                duplicateMatchTask = null
            )
        }
    }

    fun openPlayer(task: DownloadTaskUi) {
        _uiState.update { it.copy(activePlayerTask = task) }
    }

    fun closePlayer() {
        _uiState.update { it.copy(activePlayerTask = null) }
    }

    fun openMediaTools(task: DownloadTaskUi) {
        if (task.galleryUri == null) return
        _uiState.update {
            it.copy(
                activePlayerTask = null,
                mediaToolTargetTask = task,
                mediaToolStats = null,
                isProcessingMediaTool = false,
                mediaToolProgress = 0f,
                mediaToolLabel = ""
            )
        }
        viewModelScope.launch {
            val stats = mediaTools.inspectLocalMedia(task.galleryUri)
            _uiState.update { state ->
                if (state.mediaToolTargetTask?.id == task.id) {
                    state.copy(mediaToolStats = stats)
                } else state
            }
        }
    }

    fun closeMediaTools() {
        mediaToolJob?.cancel()
        mediaToolJob = null
        _uiState.update {
            it.copy(
                mediaToolTargetTask = null,
                mediaToolStats = null,
                isProcessingMediaTool = false,
                mediaToolProgress = 0f,
                mediaToolLabel = ""
            )
        }
    }

    fun runMediaTool(
        task: DownloadTaskUi,
        action: MediaToolAction,
        trimStartMs: Long = 0L,
        trimEndMs: Long = 0L,
        speedMultiplier: Float = 1.5f,
        extraClipUris: List<Uri> = emptyList()
    ) {
        val sourceUri = task.galleryUri ?: return
        if (_uiState.value.isProcessingMediaTool) return

        val actionTitle = when (action) {
            MediaToolAction.COMPRESS_MESSENGER -> "Сжатие для отправки (720p H.264)..."
            MediaToolAction.TRIM -> "Обрезка видео..."
            MediaToolAction.MUTE_AUDIO -> "Удаление звуковой дорожки..."
            MediaToolAction.CHANGE_SPEED -> String.format(Locale.US, "Изменение скорости (%.2fx)...", speedMultiplier)
            MediaToolAction.CONCAT_CLIPS -> "Склейка ${extraClipUris.size + 1} клипов..."
            MediaToolAction.EXTRACT_AUDIO -> "Извлечение аудиодорожки M4A..."
        }
        val subdir = if (_uiState.value.organizeByPlatform) task.platform.folderName else null

        _uiState.update {
            it.copy(
                isProcessingMediaTool = true,
                mediaToolProgress = 0.04f,
                mediaToolLabel = actionTitle
            )
        }

        mediaToolJob = viewModelScope.launch {
            val result = mediaTools.processSavedMedia(
                sourceUri = sourceUri,
                baseName = task.title,
                action = action,
                trimStartMs = trimStartMs,
                trimEndMs = trimEndMs,
                speedMultiplier = speedMultiplier,
                extraClipUris = extraClipUris,
                folderSubdir = subdir,
                onProgress = { progress ->
                    _uiState.update { state ->
                        state.copy(mediaToolProgress = progress)
                    }
                }
            )

            result.onSuccess { savedUri ->
                val suffix = when (action) {
                    MediaToolAction.COMPRESS_MESSENGER -> " · Сжато"
                    MediaToolAction.TRIM -> " · Обрезано"
                    MediaToolAction.MUTE_AUDIO -> " · Без звука"
                    MediaToolAction.CHANGE_SPEED -> String.format(Locale.US, " · %.2fx", speedMultiplier)
                    MediaToolAction.CONCAT_CLIPS -> " · Склейка (${extraClipUris.size + 1})"
                    MediaToolAction.EXTRACT_AUDIO -> " · Аудио M4A"
                }
                val newQuality = when (action) {
                    MediaToolAction.COMPRESS_MESSENGER -> VideoQuality.HD_720
                    MediaToolAction.EXTRACT_AUDIO -> VideoQuality.AUDIO_M4A
                    else -> task.quality
                }
                val folderLabel = if (action == MediaToolAction.EXTRACT_AUDIO) {
                    if (subdir != null) "Music/ClipVault/$subdir" else "Music/ClipVault"
                } else {
                    if (subdir != null) "Movies/ClipVault/$subdir" else "Movies/ClipVault"
                }

                val newTask = DownloadTaskUi(
                    title = "${task.title}$suffix",
                    author = task.author,
                    description = task.description,
                    platform = task.platform,
                    quality = newQuality,
                    progress = 1f,
                    stageLabel = "Сохранено в $folderLabel",
                    speedText = "Готово",
                    isCompleted = true,
                    galleryUri = savedUri,
                    thumbnailUrl = task.thumbnailUrl,
                    sourceLink = null
                )

                _uiState.update { state ->
                    state.copy(
                        tasks = listOf(newTask) + state.tasks,
                        mediaToolTargetTask = null,
                        mediaToolStats = null,
                        isProcessingMediaTool = false,
                        mediaToolProgress = 0f,
                        mediaToolLabel = "",
                        clipboardNotice = "Готово! Сохранено в $folderLabel"
                    )
                }
                persistCompletedHistory()
            }.onFailure { err ->
                _uiState.update { state ->
                    state.copy(
                        isProcessingMediaTool = false,
                        mediaToolProgress = 0f,
                        mediaToolLabel = "",
                        clipboardNotice = "Ошибка обработки: ${err.localizedMessage ?: "неизвестный сбой"}"
                    )
                }
            }
        }
    }

    fun openTaskInStudio(task: DownloadTaskUi) {
        val uri = task.galleryUri ?: return
        _uiState.update { it.copy(activePlayerTask = null, mediaToolTargetTask = null) }
        viewModelScope.launch {
            val stats = mediaTools.inspectLocalMedia(uri)
            val duration = stats.durationMs.coerceAtLeast(2000L)
            val clip = StudioClipSpec(
                id = "clip-${UUID.randomUUID()}",
                uri = uri,
                title = task.title,
                thumbnailUrl = task.thumbnailUrl,
                originalDurationMs = duration,
                trimStartMs = 0L,
                trimEndMs = duration
            )
            _uiState.update { state ->
                state.copy(
                    studioProject = StudioProjectSpec(
                        title = "${task.title.take(28)} · Монтаж",
                        clips = listOf(clip)
                    ),
                    studioSelectedClipId = clip.id
                )
            }
        }
    }

    fun selectStudioClip(clipId: String) {
        _uiState.update { it.copy(studioSelectedClipId = clipId) }
    }

    fun addGalleryClipToStudio(task: DownloadTaskUi) {
        val uri = task.galleryUri ?: return
        viewModelScope.launch {
            val stats = mediaTools.inspectLocalMedia(uri)
            val duration = stats.durationMs.coerceAtLeast(2000L)
            val clip = StudioClipSpec(
                id = "clip-${UUID.randomUUID()}",
                uri = uri,
                title = task.title,
                thumbnailUrl = task.thumbnailUrl,
                originalDurationMs = duration,
                trimStartMs = 0L,
                trimEndMs = duration
            )
            _uiState.update { state ->
                val updatedClips = state.studioProject.clips + clip
                state.copy(
                    studioProject = state.studioProject.copy(clips = updatedClips),
                    studioSelectedClipId = clip.id
                )
            }
        }
    }

    fun addPhoneVideoToStudio(uri: Uri) {
        viewModelScope.launch {
            val stats = mediaTools.inspectLocalMedia(uri)
            val duration = stats.durationMs.coerceAtLeast(2000L)
            val displayName = withContext(Dispatchers.IO) {
                runCatching {
                    getApplication<Application>().contentResolver.query(
                        uri,
                        arrayOf(android.provider.OpenableColumns.DISPLAY_NAME),
                        null,
                        null,
                        null
                    )?.use { cursor ->
                        if (cursor.moveToFirst()) cursor.getString(0) else null
                    }
                }.getOrNull()
            } ?: "Видео с телефона"
            val clip = StudioClipSpec(
                id = "clip-${UUID.randomUUID()}",
                uri = uri,
                title = displayName.substringBeforeLast('.'),
                originalDurationMs = duration,
                trimStartMs = 0L,
                trimEndMs = duration
            )
            _uiState.update { state ->
                state.copy(
                    studioProject = state.studioProject.copy(clips = state.studioProject.clips + clip),
                    studioSelectedClipId = clip.id
                )
            }
        }
    }

    fun updateStudioClip(updated: StudioClipSpec) {
        _uiState.update { state ->
            state.copy(
                studioProject = state.studioProject.copy(
                    clips = state.studioProject.clips.map { if (it.id == updated.id) updated else it }
                )
            )
        }
    }

    fun splitStudioClipAt(clipId: String, splitSourceMs: Long) {
        _uiState.update { state ->
            val clips = state.studioProject.clips
            val idx = clips.indexOfFirst { it.id == clipId }
            if (idx < 0) return@update state
            val target = clips[idx]
            val safeSplit = splitSourceMs.coerceIn(target.trimStartMs + 500L, target.trimEndMs - 500L)
            if (safeSplit <= target.trimStartMs + 400L || safeSplit >= target.trimEndMs - 400L) {
                return@update state
            }
            val firstHalf = target.copy(trimEndMs = safeSplit)
            val secondHalf = target.copy(
                id = "clip-${UUID.randomUUID()}",
                title = "${target.title} (ч.2)",
                trimStartMs = safeSplit
            )
            val nextClips = clips.toMutableList().apply {
                set(idx, firstHalf)
                add(idx + 1, secondHalf)
            }
            state.copy(
                studioProject = state.studioProject.copy(clips = nextClips),
                studioSelectedClipId = secondHalf.id,
                clipboardNotice = "Клип разрезан на 2 части"
            )
        }
    }

    fun moveStudioClip(clipId: String, delta: Int) {
        _uiState.update { state ->
            val clips = state.studioProject.clips.toMutableList()
            val idx = clips.indexOfFirst { it.id == clipId }
            val targetIdx = idx + delta
            if (idx < 0 || targetIdx !in clips.indices) return@update state
            val item = clips.removeAt(idx)
            clips.add(targetIdx, item)
            state.copy(studioProject = state.studioProject.copy(clips = clips))
        }
    }

    fun removeStudioClip(clipId: String) {
        _uiState.update { state ->
            val nextClips = state.studioProject.clips.filterNot { it.id == clipId }
            val nextSelected = if (state.studioSelectedClipId == clipId) {
                nextClips.firstOrNull()?.id
            } else state.studioSelectedClipId
            state.copy(
                studioProject = state.studioProject.copy(clips = nextClips),
                studioSelectedClipId = nextSelected
            )
        }
    }

    fun updateStudioProject(transform: (StudioProjectSpec) -> StudioProjectSpec) {
        _uiState.update { state ->
            state.copy(studioProject = transform(state.studioProject))
        }
    }

    fun addStudioTextOverlay(overlay: StudioTextOverlaySpec) {
        _uiState.update { state ->
            state.copy(
                studioProject = state.studioProject.copy(
                    textOverlays = state.studioProject.textOverlays + overlay
                )
            )
        }
    }

    fun removeStudioTextOverlay(overlayId: String) {
        _uiState.update { state ->
            state.copy(
                studioProject = state.studioProject.copy(
                    textOverlays = state.studioProject.textOverlays.filterNot { it.id == overlayId }
                )
            )
        }
    }

    fun setStudioBgAudio(uri: Uri?, title: String) {
        _uiState.update { state ->
            state.copy(
                studioProject = state.studioProject.copy(
                    bgAudioUri = uri,
                    bgAudioTitle = title
                )
            )
        }
    }

    fun exportStudioProject() {
        val currentProject = _uiState.value.studioProject
        if (currentProject.clips.isEmpty() || _uiState.value.isExportingStudio) return

        val subdir = if (_uiState.value.organizeByPlatform) "Studio" else null
        _uiState.update { it.copy(isExportingStudio = true, studioExportProgress = 0.04f) }

        viewModelScope.launch {
            val result = mediaTools.exportStudioProject(
                project = currentProject,
                folderSubdir = subdir,
                onProgress = { progress ->
                    _uiState.update { it.copy(studioExportProgress = progress) }
                }
            )
            result.onSuccess { savedUri ->
                val folderLabel = if (subdir != null) "Movies/ClipVault/$subdir" else "Movies/ClipVault"
                val quality = if (currentProject.exportQuality.targetHeight <= 720) {
                    VideoQuality.HD_720
                } else {
                    VideoQuality.FHD_1080
                }
                val newTask = DownloadTaskUi(
                    title = currentProject.title.ifBlank { "Монтаж ClipVault" },
                    author = "ClipVault Студия",
                    description = "Смонтировано в локальной видеостудии ClipVault (${currentProject.clips.size} клип.)",
                    platform = VideoPlatform.VK,
                    quality = quality,
                    progress = 1f,
                    stageLabel = "Сохранено в $folderLabel",
                    speedText = "Готово",
                    isCompleted = true,
                    galleryUri = savedUri,
                    thumbnailUrl = currentProject.clips.firstOrNull()?.thumbnailUrl
                )
                _uiState.update { state ->
                    state.copy(
                        tasks = listOf(newTask) + state.tasks,
                        isExportingStudio = false,
                        studioExportProgress = 0f,
                        clipboardNotice = "Экспорт готов! Видео сохранено в $folderLabel"
                    )
                }
                persistCompletedHistory()
            }.onFailure { err ->
                _uiState.update { state ->
                    state.copy(
                        isExportingStudio = false,
                        studioExportProgress = 0f,
                        clipboardNotice = "Ошибка экспорта: ${err.localizedMessage ?: "неизвестный сбой"}"
                    )
                }
            }
        }
    }

    fun saveCoverFromPrompt() {
        val link = _uiState.value.clipboardPromptLink ?: return
        val meta = _uiState.value.clipboardMetadata
        val thumb = meta?.thumbnailUrl ?: if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg"
        } else null
        if (thumb.isNullOrBlank()) {
            _uiState.update { it.copy(clipboardNotice = "У этого ролика нет доступной обложки") }
            return
        }
        saveCoverImage(thumb, meta?.title ?: link.videoId, link.platform)
    }

    fun saveCoverImage(thumbnailUrl: String?, title: String, platform: VideoPlatform) {
        if (thumbnailUrl.isNullOrBlank() || _uiState.value.isSavingExtraAsset) return
        val subdir = if (_uiState.value.organizeByPlatform) platform.folderName else null
        _uiState.update { it.copy(isSavingExtraAsset = true) }
        viewModelScope.launch {
            val result = repository.downloadCoverImage(thumbnailUrl, title, subdir)
            _uiState.update { state ->
                val msg = if (result.isSuccess) {
                    val folder = if (subdir != null) "Pictures/ClipVault/$subdir" else "Pictures/ClipVault"
                    "Обложка сохранена в $folder"
                } else {
                    "Не удалось скачать обложку"
                }
                state.copy(isSavingExtraAsset = false, clipboardNotice = msg)
            }
        }
    }

    fun saveSubtitlesFromPrompt() {
        val link = _uiState.value.clipboardPromptLink ?: return
        val title = _uiState.value.clipboardMetadata?.title ?: link.videoId
        saveSubtitles(link, title)
    }

    fun saveSubtitles(link: DetectedVideoLink, title: String) {
        if (_uiState.value.isSavingExtraAsset) return
        val subdir = if (_uiState.value.organizeByPlatform) link.platform.folderName else null
        _uiState.update { it.copy(isSavingExtraAsset = true) }
        viewModelScope.launch {
            val result = repository.downloadSubtitles(link, title, subdir)
            _uiState.update { state ->
                val msg = result.fold(
                    onSuccess = {
                        val folder = if (subdir != null) "Downloads/ClipVault/$subdir" else "Downloads/ClipVault"
                        "Субтитры (.srt) сохранены в $folder"
                    },
                    onFailure = { err ->
                        err.localizedMessage ?: "Субтитры не найдены"
                    }
                )
                state.copy(isSavingExtraAsset = false, clipboardNotice = msg)
            }
        }
    }

    fun selectQuality(quality: VideoQuality) {
        _uiState.update { it.copy(selectedQuality = quality) }
    }

    fun setAutoDetectClipboard(enabled: Boolean) {
        _uiState.update { it.copy(autoDetectClipboard = enabled) }
    }

    fun setOrganizeByPlatform(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_ORGANIZE_BY_PLATFORM, enabled).apply()
        _uiState.update { it.copy(organizeByPlatform = enabled) }
    }

    fun setVkCompatibilityMode(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_VK_COMPAT_MODE, enabled).apply()
        _uiState.update { it.copy(vkCompatibilityMode = enabled) }
    }

    fun setThemeSeed(seed: ThemeSeed) {
        _uiState.update { it.copy(themeSeed = seed) }
    }

    private fun findDuplicateMatch(link: DetectedVideoLink): DownloadTaskUi? {
        return _uiState.value.tasks.firstOrNull { task ->
            if (task.error != null) return@firstOrNull false
            val existing = task.sourceLink ?: return@firstOrNull false
            val sameId = existing.platform == link.platform && existing.videoId == link.videoId
            val sameUrl = existing.canonicalUrl == link.canonicalUrl
            if (!sameId && !sameUrl) return@firstOrNull false
            if (task.isCompleted && task.galleryUri != null) {
                gallerySaver.exists(task.galleryUri)
            } else {
                !task.isCompleted
            }
        }
    }

    private fun presentDownloadPrompt(link: DetectedVideoLink) {
        viewModelScope.launch {
            val duplicate = withContext(Dispatchers.IO) { findDuplicateMatch(link) }
            _uiState.update {
                it.copy(
                    clipboardPromptLink = link,
                    clipboardMetadata = null,
                    isLoadingMetadata = true,
                    duplicateMatchTask = duplicate
                )
            }
            val meta = runCatching { repository.fetchMetadata(link) }.getOrNull()
            _uiState.update {
                it.copy(clipboardMetadata = meta, isLoadingMetadata = false)
            }
        }
    }

    fun openDuplicateInPlayer(task: DownloadTaskUi) {
        dismissClipboardPrompt()
        openPlayer(task)
    }

    fun startDownloadFromPrompt() {
        val link = _uiState.value.clipboardPromptLink ?: return
        val meta = _uiState.value.clipboardMetadata
        val quality = _uiState.value.selectedQuality
        dismissClipboardPrompt()

        val initialThumb = meta?.thumbnailUrl ?: if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/${link.videoId}/hqdefault.jpg"
        } else null

        val task = DownloadTaskUi(
            title = meta?.title ?: "${link.platform.displayName} · ${link.videoId}",
            author = meta?.author ?: link.platform.displayName,
            description = meta?.description ?: link.canonicalUrl,
            platform = link.platform,
            quality = quality,
            thumbnailUrl = initialThumb,
            sourceLink = link
        )

        _uiState.update { it.copy(tasks = listOf(task) + it.tasks, inputUrl = "") }

        if (meta == null) {
            viewModelScope.launch {
                val lateMeta = runCatching { repository.fetchMetadata(link) }.getOrNull() ?: return@launch
                _uiState.update { state ->
                    state.copy(
                        tasks = state.tasks.map { item ->
                            if (item.id == task.id) {
                                item.copy(
                                    title = lateMeta.title,
                                    author = lateMeta.author,
                                    description = lateMeta.description,
                                    thumbnailUrl = lateMeta.thumbnailUrl ?: item.thumbnailUrl
                                )
                            } else item
                        }
                    )
                }
                persistCompletedHistory()
            }
        }

        launchDownloadTask(task.id, link, quality, task.title)
    }

    fun retryTask(task: DownloadTaskUi) {
        val link = task.sourceLink ?: return
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id == task.id) {
                        item.copy(
                            progress = 0f,
                            error = null,
                            isCompleted = false,
                            stageLabel = "Повторная попытка...",
                            speedText = "Старт"
                        )
                    } else item
                }
            )
        }
        launchDownloadTask(task.id, link, task.quality, task.title)
    }

    fun pauseDownloadTask(task: DownloadTaskUi) {
        if (task.isCompleted || task.error != null || task.isPaused) return
        repository.pauseTaskProcess(task.id)
        activeJobs.remove(task.id)?.cancel()
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id == task.id) {
                        item.copy(
                            isPaused = true,
                            stageLabel = "На паузе",
                            speedText = "Пауза",
                            etaText = ""
                        )
                    } else item
                },
                clipboardNotice = "Пауза: ${task.title.take(24)}"
            )
        }
        if (_uiState.value.tasks.none { !it.isCompleted && !it.isPaused && it.error == null }) {
            runCatching {
                getApplication<Application>().stopService(Intent(getApplication(), DownloadForegroundService::class.java))
            }
        }
    }

    fun resumeDownloadTask(task: DownloadTaskUi) {
        val link = task.sourceLink ?: return
        if (task.isCompleted || !task.isPaused) return
        repository.clearTaskStopFlags(task.id)
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id == task.id) {
                        item.copy(
                            isPaused = false,
                            error = null,
                            stageLabel = "Возобновление...",
                            speedText = "Докачка"
                        )
                    } else item
                }
            )
        }
        launchDownloadTask(task.id, link, task.quality, task.title, customFolderSubdir = task.folderSubdir)
    }

    fun pauseAllDownloads() {
        val activeRunning = _uiState.value.tasks.filter { !it.isCompleted && !it.isPaused && it.error == null }
        if (activeRunning.isEmpty()) return
        val runningIds = activeRunning.map { it.id }.toSet()
        activeRunning.forEach { task ->
            repository.pauseTaskProcess(task.id)
            activeJobs.remove(task.id)?.cancel()
        }
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id in runningIds) {
                        item.copy(
                            isPaused = true,
                            stageLabel = "На паузе",
                            speedText = "Пауза",
                            etaText = ""
                        )
                    } else item
                },
                clipboardNotice = "На паузе загрузок: ${activeRunning.size}"
            )
        }
        runCatching {
            getApplication<Application>().stopService(Intent(getApplication(), DownloadForegroundService::class.java))
        }
    }

    fun resumeAllDownloads() {
        val pausedTasks = _uiState.value.tasks.filter { !it.isCompleted && it.isPaused && it.error == null && it.sourceLink != null }
        if (pausedTasks.isEmpty()) return
        val pausedIds = pausedTasks.map { it.id }.toSet()
        pausedTasks.forEach { repository.clearTaskStopFlags(it.id) }
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id in pausedIds) {
                        item.copy(
                            isPaused = false,
                            error = null,
                            stageLabel = "Возобновление...",
                            speedText = "Докачка"
                        )
                    } else item
                },
                clipboardNotice = "Возобновлено загрузок: ${pausedTasks.size}"
            )
        }
        pausedTasks.forEach { task ->
            val link = task.sourceLink ?: return@forEach
            launchDownloadTask(task.id, link, task.quality, task.title, customFolderSubdir = task.folderSubdir)
        }
    }

    fun cancelDownloadTask(task: DownloadTaskUi) {
        repository.cancelTaskProcess(task.id)
        activeJobs.remove(task.id)?.cancel()
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.filterNot { it.id == task.id },
                clipboardNotice = "Загрузка отменена: ${task.title.take(24)}"
            )
        }
        if (_uiState.value.tasks.none { !it.isCompleted && !it.isPaused && it.error == null }) {
            runCatching {
                getApplication<Application>().stopService(Intent(getApplication(), DownloadForegroundService::class.java))
            }
        }
    }

    fun cancelAllDownloads() {
        val incomplete = _uiState.value.tasks.filter { !it.isCompleted && it.error == null }
        if (incomplete.isEmpty()) return
        incomplete.forEach { task ->
            repository.cancelTaskProcess(task.id)
            activeJobs.remove(task.id)?.cancel()
        }
        val activeIds = incomplete.map { it.id }.toSet()
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.filterNot { it.id in activeIds },
                clipboardNotice = "Отменено загрузок: ${incomplete.size}"
            )
        }
        runCatching {
            getApplication<Application>().stopService(Intent(getApplication(), DownloadForegroundService::class.java))
        }
    }

    fun deleteTask(task: DownloadTaskUi) {
        deleteTasks(listOf(task))
    }

    fun deleteTasks(targets: List<DownloadTaskUi>) {
        if (targets.isEmpty()) return
        targets.forEach {
            repository.cancelTaskProcess(it.id)
            activeJobs.remove(it.id)?.cancel()
        }

        viewModelScope.launch {
            val removedIds = mutableSetOf<String>()
            var needsPermissionTask: DownloadTaskUi? = null
            var needsIntentSender: IntentSender? = null

            for (index in targets.indices) {
                val target = targets[index]
                val uri = target.galleryUri
                if (uri == null) {
                    removedIds += target.id
                    continue
                }
                val result = withContext(Dispatchers.IO) {
                    gallerySaver.deleteFromGallery(uri)
                }
                when (result) {
                    is DeleteMediaResult.NeedsPermission -> {
                        needsPermissionTask = target
                        needsIntentSender = result.intentSender
                        for (j in (index + 1) until targets.size) {
                            pendingBulkDeleteQueue.addLast(targets[j])
                        }
                        break
                    }
                    DeleteMediaResult.Deleted,
                    DeleteMediaResult.Failed -> {
                        removedIds += target.id
                    }
                }
            }

            if (removedIds.isNotEmpty()) {
                val msg = if (removedIds.size > 1) {
                    "Удалено файлов: ${removedIds.size}"
                } else {
                    "Файл удалён из приложения и галереи"
                }
                removeTasksFromState(removedIds, if (needsIntentSender == null) msg else null)
            }

            if (needsPermissionTask != null && needsIntentSender != null) {
                pendingPermissionDeleteTask = needsPermissionTask
                _uiState.update { it.copy(pendingDeleteIntentSender = needsIntentSender) }
            }
        }
    }

    fun onDeletePermissionResult(granted: Boolean) {
        val task = pendingPermissionDeleteTask
        pendingPermissionDeleteTask = null
        _uiState.update { it.copy(pendingDeleteIntentSender = null) }

        if (task != null) {
            if (granted) {
                removeTasksFromState(setOf(task.id), "Файл удалён из галереи")
            } else {
                _uiState.update { it.copy(clipboardNotice = "Удаление файла отменено") }
            }
        }

        if (pendingBulkDeleteQueue.isNotEmpty()) {
            val remaining = buildList {
                while (pendingBulkDeleteQueue.isNotEmpty()) {
                    add(pendingBulkDeleteQueue.removeFirst())
                }
            }
            deleteTasks(remaining)
        }
    }

    private fun removeTasksFromState(taskIds: Set<String>, notice: String?) {
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.filterNot { it.id in taskIds },
                activePlayerTask = if (state.activePlayerTask?.id in taskIds) null else state.activePlayerTask,
                mediaToolTargetTask = if (state.mediaToolTargetTask?.id in taskIds) null else state.mediaToolTargetTask,
                clipboardNotice = notice ?: state.clipboardNotice
            )
        }
        persistCompletedHistory()
    }

    private fun isPlaceholderTitle(title: String, link: DetectedVideoLink): Boolean {
        val t = title.trim()
        return t.isBlank() ||
            t.startsWith("${link.platform.displayName} #") ||
            t == "${link.platform.displayName} · ${link.videoId}" ||
            t == link.videoId
    }

    private fun applyResolvedTaskMetadata(taskId: String, link: DetectedVideoLink, meta: VideoMetadata) {
        val hasRealTitle = !isPlaceholderTitle(meta.title, link)
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id == taskId) {
                        item.copy(
                            title = if (hasRealTitle) meta.title else item.title,
                            author = meta.author.takeIf { it.isNotBlank() } ?: item.author,
                            description = meta.description.takeIf { it.isNotBlank() } ?: item.description,
                            thumbnailUrl = meta.thumbnailUrl ?: item.thumbnailUrl
                        )
                    } else item
                }
            )
        }
    }

    private fun launchDownloadTask(
        taskId: String,
        link: DetectedVideoLink,
        quality: VideoQuality,
        notificationTitle: String,
        customFolderSubdir: String? = null
    ) {
        val subdir = customFolderSubdir
            ?: if (_uiState.value.organizeByPlatform) link.platform.folderName else null
        val vkCompat = _uiState.value.vkCompatibilityMode
        val job = viewModelScope.launch {
            val app = getApplication<Application>()
            downloadSemaphore.withPermit {
                var activeTitle = _uiState.value.tasks.firstOrNull { it.id == taskId }?.title ?: notificationTitle
                val existingTask = _uiState.value.tasks.firstOrNull { it.id == taskId }
                if (isPlaceholderTitle(activeTitle, link) || existingTask?.thumbnailUrl == null) {
                    val earlyMeta = runCatching { repository.fetchMetadata(link) }.getOrNull()
                    if (earlyMeta != null) {
                        applyResolvedTaskMetadata(taskId, link, earlyMeta)
                        if (!isPlaceholderTitle(earlyMeta.title, link)) {
                            activeTitle = earlyMeta.title
                        }
                    }
                }

                val serviceIntent = Intent(app, DownloadForegroundService::class.java).apply {
                    putExtra(DownloadForegroundService.EXTRA_TITLE, activeTitle)
                    putExtra(DownloadForegroundService.EXTRA_PROGRESS, 0)
                }
                runCatching { ContextCompat.startForegroundService(app, serviceIntent) }
                var lastNotifiedPercent = -1

                try {
                    val result = repository.downloadAndSaveToGallery(
                        link = link,
                        quality = quality,
                        folderSubdir = subdir,
                        vkCompatibilityMode = vkCompat,
                        taskKey = taskId,
                        preferredTitle = activeTitle,
                        onMetadataResolved = { meta ->
                            applyResolvedTaskMetadata(taskId, link, meta)
                            if (!isPlaceholderTitle(meta.title, link)) {
                                activeTitle = meta.title
                            }
                        }
                    ) { update ->
                        val percent = (update.progress * 100).toInt().coerceIn(0, 100)
                        if (percent - lastNotifiedPercent >= 3 || percent >= 99) {
                            lastNotifiedPercent = percent
                            runCatching {
                                app.startService(
                                    Intent(app, DownloadForegroundService::class.java).apply {
                                        putExtra(DownloadForegroundService.EXTRA_TITLE, activeTitle)
                                        putExtra(DownloadForegroundService.EXTRA_PROGRESS, percent)
                                    }
                                )
                            }
                        }
                        _uiState.update { state ->
                            state.copy(
                                tasks = state.tasks.map { item ->
                                    if (item.id == taskId && !item.isPaused) {
                                        val smoothProgress = if (update.progress < 0.06f && item.progress > 0.06f) {
                                            item.progress
                                        } else {
                                            update.progress
                                        }
                                        item.copy(
                                            progress = smoothProgress,
                                            stageLabel = update.stageLabel,
                                            speedText = update.speedText,
                                            etaText = update.etaText
                                        )
                                    } else item
                                }
                            )
                        }
                    }

                    result.onSuccess { uri ->
                        val savedPath = if (quality == VideoQuality.AUDIO_M4A) {
                            if (subdir != null) "Music/ClipVault/$subdir" else "Music/ClipVault"
                        } else {
                            if (subdir != null) "Movies/ClipVault/$subdir" else "Movies/ClipVault"
                        }
                        _uiState.update { state ->
                            state.copy(
                                tasks = state.tasks.map { item ->
                                    if (item.id == taskId) {
                                        item.copy(
                                            progress = 1f,
                                            isCompleted = true,
                                            isPaused = false,
                                            error = null,
                                            stageLabel = "Сохранено в $savedPath",
                                            speedText = "Готово",
                                            etaText = "",
                                            galleryUri = uri
                                        )
                                    } else item
                                }
                            )
                        }
                        persistCompletedHistory()
                    }.onFailure { err ->
                        if (err is CancellationException) throw err
                        _uiState.update { state ->
                            state.copy(
                                tasks = state.tasks.map { item ->
                                    if (item.id == taskId) {
                                        item.copy(
                                            isPaused = false,
                                            error = err.localizedMessage ?: "Ошибка загрузки",
                                            stageLabel = "Сбой загрузки"
                                        )
                                    } else item
                                }
                            )
                        }
                    }
                } catch (ce: CancellationException) {
                    throw ce
                } finally {
                    activeJobs.remove(taskId)
                    if (_uiState.value.tasks.none { !it.isCompleted && !it.isPaused && it.error == null }) {
                        app.stopService(Intent(app, DownloadForegroundService::class.java))
                    }
                }
            }
        }
        activeJobs[taskId] = job
    }

    private fun loadPersistedHistory() {
        viewModelScope.launch(Dispatchers.IO) {
            val raw = prefs.getString(KEY_HISTORY, null) ?: return@launch
            val records = runCatching {
                historyJson.decodeFromString<List<PersistedTaskRecord>>(raw)
            }.getOrDefault(emptyList())

            val validTasks = records.mapNotNull { rec ->
                val uri = rec.galleryUriString?.let { runCatching { Uri.parse(it) }.getOrNull() }
                if (uri != null && !gallerySaver.exists(uri)) {
                    return@mapNotNull null
                }
                val platform = VideoPlatform.entries.firstOrNull { it.name == rec.platformName }
                    ?: return@mapNotNull null
                val quality = VideoQuality.entries.firstOrNull { it.id == rec.qualityId }
                    ?: VideoQuality.FHD_1080
                val sourceLink = if (!rec.canonicalUrl.isNullOrBlank() && !rec.videoId.isNullOrBlank()) {
                    DetectedVideoLink(
                        rawUrl = rec.rawUrl ?: rec.canonicalUrl,
                        canonicalUrl = rec.canonicalUrl,
                        platform = platform,
                        videoId = rec.videoId
                    )
                } else null

                DownloadTaskUi(
                    id = rec.id,
                    title = rec.title,
                    author = rec.author,
                    description = rec.description,
                    platform = platform,
                    quality = quality,
                    progress = 1f,
                    stageLabel = "Сохранено в галерее",
                    speedText = "Готово",
                    isCompleted = true,
                    galleryUri = uri,
                    thumbnailUrl = rec.thumbnailUrl,
                    sourceLink = sourceLink
                )
            }

            if (validTasks.isNotEmpty()) {
                _uiState.update { state ->
                    val currentIds = state.tasks.map { it.id }.toSet()
                    state.copy(tasks = state.tasks + validTasks.filterNot { it.id in currentIds })
                }
            }
            if (validTasks.size != records.size) {
                persistCompletedHistory()
            }
        }
    }

    private fun persistCompletedHistory() {
        val completed = _uiState.value.tasks.filter { it.isCompleted }.take(500)
        viewModelScope.launch(Dispatchers.IO) {
            val records = completed.map { task ->
                PersistedTaskRecord(
                    id = task.id,
                    title = task.title,
                    author = task.author,
                    description = task.description,
                    platformName = task.platform.name,
                    qualityId = task.quality.id,
                    galleryUriString = task.galleryUri?.toString(),
                    thumbnailUrl = task.thumbnailUrl,
                    rawUrl = task.sourceLink?.rawUrl,
                    canonicalUrl = task.sourceLink?.canonicalUrl,
                    videoId = task.sourceLink?.videoId
                )
            }
            prefs.edit().putString(KEY_HISTORY, historyJson.encodeToString(records)).apply()
        }
    }

    private companion object {
        const val PREFS_NAME = "clipvault_history_prefs"
        const val KEY_HISTORY = "completed_tasks_json"
        const val KEY_ORGANIZE_BY_PLATFORM = "organize_by_platform"
        const val KEY_VK_COMPAT_MODE = "vk_compat_mode"
    }
}
