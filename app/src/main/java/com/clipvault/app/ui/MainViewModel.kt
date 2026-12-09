package com.clipvault.app.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.IntentSender
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clipvault.app.data.ClipboardInspectResult
import com.clipvault.app.data.ClipboardLinkMonitor
import com.clipvault.app.data.DeleteMediaResult
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.DownloadForegroundService
import com.clipvault.app.data.GalleryMediaSaver
import com.clipvault.app.data.VideoExtractorRepository
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.theme.ThemeSeed
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import java.util.UUID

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
    val error: String? = null,
    val galleryUri: Uri? = null,
    val thumbnailUrl: String? = null,
    val sourceLink: DetectedVideoLink? = null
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
    val themeSeed: ThemeSeed = ThemeSeed.NEON_TRIAD,
    val tasks: List<DownloadTaskUi> = emptyList(),
    val activePlayerTask: DownloadTaskUi? = null,
    val clipboardNotice: String? = null,
    val pendingDeleteIntentSender: IntentSender? = null
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val clipboardMonitor = ClipboardLinkMonitor(application)
    private val gallerySaver = GalleryMediaSaver(application)
    private val repository = VideoExtractorRepository(application, gallerySaver)
    private val prefs = application.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val historyJson = Json { ignoreUnknownKeys = true }

    private val activeJobs = mutableMapOf<String, Job>()
    private var pendingPermissionDeleteTask: DownloadTaskUi? = null

    private val _uiState = MutableStateFlow(MainUiState())
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    init {
        loadPersistedHistory()
    }

    fun onUrlInputChange(value: String) {
        _uiState.update { it.copy(inputUrl = value) }
    }

    fun onWindowFocusGained() {
        if (!_uiState.value.autoDetectClipboard) return
        if (_uiState.value.clipboardPromptLink != null) return
        val freshLink = clipboardMonitor.inspectClipboardIfFresh() ?: return
        presentDownloadPrompt(freshLink)
    }

    fun checkClipboardManually() {
        when (val result = clipboardMonitor.inspectClipboardForce()) {
            is ClipboardInspectResult.Found -> {
                _uiState.update { it.copy(inputUrl = result.link.canonicalUrl) }
                presentDownloadPrompt(result.link)
            }
            is ClipboardInspectResult.Unsupported -> {
                _uiState.update {
                    it.copy(
                        inputUrl = result.text.take(300),
                        clipboardNotice = "В буфере нет поддерживаемой ссылки YouTube, Instagram или Rutube"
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
        val link = ClipboardLinkMonitor.extractSupportedLink(sharedText) ?: return
        clipboardMonitor.markHandled(link.canonicalUrl)
        presentDownloadPrompt(link)
    }

    fun inspectManualUrl() {
        val link = ClipboardLinkMonitor.extractSupportedLink(_uiState.value.inputUrl)
        if (link == null) {
            _uiState.update {
                it.copy(clipboardNotice = "Укажите ссылку YouTube, Instagram Reels или Rutube")
            }
            return
        }
        presentDownloadPrompt(link)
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

    fun selectQuality(quality: VideoQuality) {
        _uiState.update { it.copy(selectedQuality = quality) }
    }

    fun setAutoDetectClipboard(enabled: Boolean) {
        _uiState.update { it.copy(autoDetectClipboard = enabled) }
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

    fun deleteTask(task: DownloadTaskUi) {
        activeJobs.remove(task.id)?.cancel()

        viewModelScope.launch {
            val uri = task.galleryUri
            if (uri != null) {
                val deleteResult = withContext(Dispatchers.IO) {
                    gallerySaver.deleteFromGallery(uri)
                }
                when (deleteResult) {
                    is DeleteMediaResult.NeedsPermission -> {
                        pendingPermissionDeleteTask = task
                        _uiState.update {
                            it.copy(pendingDeleteIntentSender = deleteResult.intentSender)
                        }
                        return@launch
                    }
                    DeleteMediaResult.Deleted -> {
                        removeTaskFromState(task.id, "Видео удалено из приложения и галереи")
                    }
                    DeleteMediaResult.Failed -> {
                        removeTaskFromState(task.id, "Удалено из списка приложения")
                    }
                }
            } else {
                removeTaskFromState(task.id, "Запись удалена")
            }
        }
    }

    fun onDeletePermissionResult(granted: Boolean) {
        val task = pendingPermissionDeleteTask
        pendingPermissionDeleteTask = null
        _uiState.update { it.copy(pendingDeleteIntentSender = null) }

        if (task == null) return
        if (granted) {
            removeTaskFromState(task.id, "Видео удалено из галереи")
        } else {
            _uiState.update { it.copy(clipboardNotice = "Удаление из галереи отменено") }
        }
    }

    private fun removeTaskFromState(taskId: String, notice: String) {
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.filterNot { it.id == taskId },
                activePlayerTask = if (state.activePlayerTask?.id == taskId) null else state.activePlayerTask,
                clipboardNotice = notice
            )
        }
        persistCompletedHistory()
    }

    private fun launchDownloadTask(
        taskId: String,
        link: DetectedVideoLink,
        quality: VideoQuality,
        notificationTitle: String
    ) {
        val job = viewModelScope.launch {
            val app = getApplication<Application>()
            val serviceIntent = Intent(app, DownloadForegroundService::class.java).apply {
                putExtra(DownloadForegroundService.EXTRA_TITLE, notificationTitle)
                putExtra(DownloadForegroundService.EXTRA_PROGRESS, 0)
            }
            runCatching { ContextCompat.startForegroundService(app, serviceIntent) }
            var lastNotifiedPercent = -1

            try {
                val result = repository.downloadAndSaveToGallery(link, quality) { update ->
                    val percent = (update.progress * 100).toInt().coerceIn(0, 100)
                    if (percent - lastNotifiedPercent >= 3 || percent >= 99) {
                        lastNotifiedPercent = percent
                        runCatching {
                            app.startService(
                                Intent(app, DownloadForegroundService::class.java).apply {
                                    putExtra(DownloadForegroundService.EXTRA_TITLE, notificationTitle)
                                    putExtra(DownloadForegroundService.EXTRA_PROGRESS, percent)
                                }
                            )
                        }
                    }
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
                                    item.copy(
                                        progress = update.progress,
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
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
                                    item.copy(
                                        progress = 1f,
                                        isCompleted = true,
                                        error = null,
                                        stageLabel = "Сохранено в Movies/ClipVault",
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
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
                                    item.copy(
                                        error = err.localizedMessage ?: "Ошибка загрузки",
                                        stageLabel = "Сбой загрузки"
                                    )
                                } else item
                            }
                        )
                    }
                }
            } finally {
                activeJobs.remove(taskId)
                app.stopService(Intent(app, DownloadForegroundService::class.java))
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
                    stageLabel = "Сохранено в Movies/ClipVault",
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
        val completed = _uiState.value.tasks.filter { it.isCompleted }.take(80)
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
    }
}
