package com.clipvault.app.ui

import android.app.Application
import android.content.Intent
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clipvault.app.data.ClipboardInspectResult
import com.clipvault.app.data.ClipboardLinkMonitor
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.DownloadForegroundService
import com.clipvault.app.data.GalleryMediaSaver
import com.clipvault.app.data.VideoExtractorRepository
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.theme.ThemeSeed
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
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

data class MainUiState(
    val inputUrl: String = "",
    val clipboardPromptLink: DetectedVideoLink? = null,
    val clipboardMetadata: VideoMetadata? = null,
    val isLoadingMetadata: Boolean = false,
    val selectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val autoDetectClipboard: Boolean = true,
    val themeSeed: ThemeSeed = ThemeSeed.NEON_TRIAD,
    val tasks: List<DownloadTaskUi> = emptyList(),
    val activePlayerTask: DownloadTaskUi? = null,
    val clipboardNotice: String? = null
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val clipboardMonitor = ClipboardLinkMonitor(application)
    private val gallerySaver = GalleryMediaSaver(application)
    private val repository = VideoExtractorRepository(application, gallerySaver)

    private val _uiState = MutableStateFlow(MainUiState())
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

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
            it.copy(clipboardPromptLink = null, clipboardMetadata = null, isLoadingMetadata = false)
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

    private fun presentDownloadPrompt(link: DetectedVideoLink) {
        _uiState.update {
            it.copy(
                clipboardPromptLink = link,
                clipboardMetadata = null,
                isLoadingMetadata = true
            )
        }
        viewModelScope.launch {
            val meta = runCatching { repository.fetchMetadata(link) }.getOrNull()
            _uiState.update {
                it.copy(clipboardMetadata = meta, isLoadingMetadata = false)
            }
        }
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

    private fun launchDownloadTask(
        taskId: String,
        link: DetectedVideoLink,
        quality: VideoQuality,
        notificationTitle: String
    ) {
        viewModelScope.launch {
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
                app.stopService(Intent(app, DownloadForegroundService::class.java))
            }
        }
    }
}
