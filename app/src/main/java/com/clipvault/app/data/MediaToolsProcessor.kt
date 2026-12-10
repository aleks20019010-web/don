package com.clipvault.app.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.text.Spannable
import android.text.SpannableString
import android.text.style.BackgroundColorSpan
import android.text.style.ForegroundColorSpan
import android.text.style.RelativeSizeSpan
import androidx.annotation.OptIn
import androidx.media3.common.C
import androidx.media3.common.Effect
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.audio.AudioProcessor
import androidx.media3.common.audio.ChannelMixingAudioProcessor
import androidx.media3.common.audio.ChannelMixingMatrix
import androidx.media3.common.audio.SpeedProvider
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.BitmapOverlay
import androidx.media3.effect.Brightness
import androidx.media3.effect.Contrast
import androidx.media3.effect.HslAdjustment
import androidx.media3.effect.OverlayEffect
import androidx.media3.effect.Presentation
import androidx.media3.effect.RgbAdjustment
import androidx.media3.effect.RgbFilter
import androidx.media3.effect.ScaleAndRotateTransformation
import androidx.media3.effect.StaticOverlaySettings
import androidx.media3.effect.TextOverlay
import androidx.media3.effect.TimestampWrapper
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.EditedMediaItemSequence
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.ProgressHolder
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.io.File
import java.util.Locale
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException
import kotlin.math.max
import kotlin.math.roundToInt
import kotlin.math.roundToLong

enum class MediaToolAction {
    COMPRESS_MESSENGER,
    TRIM,
    MUTE_AUDIO,
    CHANGE_SPEED,
    CONCAT_CLIPS,
    EXTRACT_AUDIO
}

enum class EditorAspectRatio(val label: String, val ratio: Float?) {
    ORIGINAL("Исходный", null),
    PORTRAIT_9_16("9:16 Reels", 9f / 16f),
    LANDSCAPE_16_9("16:9 YouTube", 16f / 9f),
    SQUARE_1_1("1:1 Квадрат", 1f),
    POST_4_5("4:5 Пост", 4f / 5f)
}

enum class EditorFilterPreset(val label: String) {
    NONE("Оригинал"),
    WARM("Тёплый"),
    COOL("Холодный"),
    BW("Ч/Б"),
    CINEMA("Кино"),
    VIVID("Яркий")
}

enum class EditorTextPosition(val label: String, val anchorY: Float) {
    TOP("Сверху", 0.72f),
    CENTER("Центр", 0f),
    BOTTOM("Снизу", -0.72f)
}

enum class EditorExportQuality(
    val label: String,
    val targetHeight: Int,
    val bitrate: Int
) {
    HD_720("720p (Telegram / Быстро)", 720, 2_800_000),
    FHD_1080("1080p (VK / Макс)", 1080, 6_000_000)
}

data class StudioClipSpec(
    val id: String,
    val uri: Uri,
    val title: String,
    val thumbnailUrl: String? = null,
    val originalDurationMs: Long,
    val trimStartMs: Long = 0L,
    val trimEndMs: Long = originalDurationMs,
    val speed: Float = 1.0f,
    val volume: Float = 1.0f,
    val rotationDegrees: Int = 0
) {
    val trimmedSourceMs: Long
        get() = (trimEndMs - trimStartMs).coerceAtLeast(300L)

    val outputDurationMs: Long
        get() = (trimmedSourceMs / speed.coerceIn(0.5f, 2.0f)).roundToLong().coerceAtLeast(300L)
}

data class StudioTextOverlaySpec(
    val id: String,
    val text: String,
    val colorArgb: Int = 0xFFFFFFFF.toInt(),
    val hasBackground: Boolean = true,
    val position: EditorTextPosition = EditorTextPosition.BOTTOM,
    val sizeScale: Float = 1.15f,
    val startMs: Long = 0L,
    val endMs: Long = 0L
)

enum class EditorOverlayCorner(
    val label: String,
    val bgAnchorX: Float,
    val bgAnchorY: Float,
    val ovAnchorX: Float,
    val ovAnchorY: Float
) {
    TOP_LEFT("↖ Сл. верх", -0.90f, 0.88f, -1f, 1f),
    TOP_RIGHT("↗ Спр. верх", 0.90f, 0.88f, 1f, 1f),
    CENTER("Центр", 0f, 0f, 0f, 0f),
    BOTTOM_LEFT("↙ Сл. низ", -0.90f, -0.88f, -1f, -1f),
    BOTTOM_RIGHT("↘ Спр. низ", 0.90f, -0.88f, 1f, -1f)
}

data class StudioImageOverlaySpec(
    val uri: Uri,
    val label: String = "Логотип / стикер",
    val corner: EditorOverlayCorner = EditorOverlayCorner.TOP_RIGHT,
    val sizeRatio: Float = 0.24f,
    val alpha: Float = 0.90f
)

data class StudioProjectSpec(
    val title: String = "Монтаж ClipVault",
    val clips: List<StudioClipSpec> = emptyList(),
    val aspectRatio: EditorAspectRatio = EditorAspectRatio.ORIGINAL,
    val filterPreset: EditorFilterPreset = EditorFilterPreset.NONE,
    val brightness: Float = 0f,
    val contrast: Float = 0f,
    val saturation: Float = 0f,
    val textOverlays: List<StudioTextOverlaySpec> = emptyList(),
    val imageOverlay: StudioImageOverlaySpec? = null,
    val bgAudioUri: Uri? = null,
    val bgAudioTitle: String = "",
    val bgAudioVolume: Float = 0.55f,
    val exportQuality: EditorExportQuality = EditorExportQuality.FHD_1080
) {
    val totalDurationMs: Long
        get() = clips.sumOf { it.outputDurationMs }
}

data class LocalMediaStats(
    val durationMs: Long,
    val sizeMb: Float
)

class MediaToolsProcessor(
    private val context: Context,
    private val gallerySaver: GalleryMediaSaver
) {
    suspend fun inspectLocalMedia(uri: Uri): LocalMediaStats = withContext(Dispatchers.IO) {
        val durationMs = runCatching {
            val retriever = MediaMetadataRetriever()
            try {
                retriever.setDataSource(context, uri)
                retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
                    ?.toLongOrNull() ?: 0L
            } finally {
                retriever.release()
            }
        }.getOrDefault(0L)

        val sizeBytes = runCatching {
            context.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length } ?: 0L
        }.getOrDefault(0L)

        LocalMediaStats(
            durationMs = durationMs.coerceAtLeast(0L),
            sizeMb = (sizeBytes.coerceAtLeast(0L) / (1024f * 1024f))
        )
    }

    @OptIn(UnstableApi::class)
    fun buildPreviewEffects(
        project: StudioProjectSpec,
        clipRotationDegrees: Int
    ): List<Effect> {
        return buildColorAndGeometryEffects(
            rotationDegrees = clipRotationDegrees,
            filterPreset = project.filterPreset,
            brightness = project.brightness,
            contrast = project.contrast,
            saturation = project.saturation,
            aspectRatio = project.aspectRatio,
            targetExportHeight = null
        )
    }

    @OptIn(UnstableApi::class)
    suspend fun exportStudioProject(
        project: StudioProjectSpec,
        folderSubdir: String? = null,
        onProgress: (Float) -> Unit
    ): Result<Uri> = runCatching {
        require(project.clips.isNotEmpty()) { "Добавьте хотя бы один клип на таймлайн" }

        val cacheDir = File(context.cacheDir, "clipvault_studio").apply { mkdirs() }
        val cleanBase = project.title
            .replace(Regex("[^a-zA-Z0-9а-яА-Я_-]"), "_")
            .take(32)
            .ifBlank { "studio_edit" }
        val outputFile = File(cacheDir, "${cleanBase}_${System.currentTimeMillis()}.mp4")
        val totalOutputDurationMs = project.totalDurationMs.coerceAtLeast(1000L)
        val hasBgAudio = project.bgAudioUri != null
        val allClipsMuted = project.clips.all { it.volume <= 0.01f }

        val globalVisualTailEffects = buildList<Effect> {
            project.aspectRatio.ratio?.let { ratio ->
                add(Presentation.createForAspectRatio(ratio, Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP))
            }
            add(Presentation.createForHeight(project.exportQuality.targetHeight))
            project.imageOverlay?.let { imgSpec ->
                val bmp = withContext(Dispatchers.IO) {
                    loadScaledOverlayBitmap(
                        uri = imgSpec.uri,
                        targetVideoHeight = project.exportQuality.targetHeight,
                        sizeRatio = imgSpec.sizeRatio
                    )
                }
                if (bmp != null) {
                    val imgSettings = StaticOverlaySettings.Builder()
                        .setBackgroundFrameAnchor(imgSpec.corner.bgAnchorX, imgSpec.corner.bgAnchorY)
                        .setOverlayFrameAnchor(imgSpec.corner.ovAnchorX, imgSpec.corner.ovAnchorY)
                        .setAlphaScale(imgSpec.alpha.coerceIn(0.15f, 1.0f))
                        .build()
                    add(OverlayEffect(listOf(BitmapOverlay.createStaticBitmapOverlay(bmp, imgSettings))))
                }
            }
            project.textOverlays
                .filter { it.text.isNotBlank() }
                .forEach { overlay ->
                    val spannable = SpannableString(overlay.text.trim()).apply {
                        setSpan(
                            ForegroundColorSpan(overlay.colorArgb),
                            0,
                            length,
                            Spannable.SPAN_EXCLUSIVE_EXCLUSIVE
                        )
                        setSpan(
                            RelativeSizeSpan(overlay.sizeScale.coerceIn(0.75f, 1.8f)),
                            0,
                            length,
                            Spannable.SPAN_EXCLUSIVE_EXCLUSIVE
                        )
                        if (overlay.hasBackground) {
                            setSpan(
                                BackgroundColorSpan(0xBA060B18.toInt()),
                                0,
                                length,
                                Spannable.SPAN_EXCLUSIVE_EXCLUSIVE
                            )
                        }
                    }
                    val overlaySettings = StaticOverlaySettings.Builder()
                        .setBackgroundFrameAnchor(0f, overlay.position.anchorY)
                        .setOverlayFrameAnchor(0f, 0f)
                        .build()
                    val textOverlay = TextOverlay.createStaticTextOverlay(spannable, overlaySettings)
                    val overlayEffect = OverlayEffect(listOf(textOverlay))

                    val endMs = if (overlay.endMs > overlay.startMs) overlay.endMs else totalOutputDurationMs
                    val isPartialWindow = overlay.startMs > 150L || endMs < totalOutputDurationMs - 200L
                    if (isPartialWindow) {
                        add(
                            TimestampWrapper(
                                overlayEffect,
                                overlay.startMs.coerceAtLeast(0L) * 1000L,
                                endMs.coerceAtLeast(overlay.startMs + 300L) * 1000L
                            )
                        )
                    } else {
                        add(overlayEffect)
                    }
                }
        }

        val editedVideoItems = project.clips.mapIndexed { index, clip ->
            val itemBuilder = MediaItem.Builder().setUri(clip.uri)
            val fullDur = clip.originalDurationMs.coerceAtLeast(1000L)
            val clipStart = clip.trimStartMs.coerceIn(0L, (fullDur - 400L).coerceAtLeast(0L))
            val clipEnd = clip.trimEndMs.coerceIn((clipStart + 350L).coerceAtMost(fullDur), fullDur)
            if (clipStart > 50L || clipEnd < fullDur - 50L) {
                itemBuilder.setClippingConfiguration(
                    MediaItem.ClippingConfiguration.Builder()
                        .setStartPositionMs(clipStart)
                        .setEndPositionMs(clipEnd)
                        .build()
                )
            }

            val audioProcs = mutableListOf<AudioProcessor>()
            val videoEffects = mutableListOf<Effect>()

            if (kotlin.math.abs(clip.speed - 1.0f) > 0.02f) {
                val safeSpeed = clip.speed.coerceIn(0.5f, 2.0f)
                val speedProvider = object : SpeedProvider {
                    override fun getSpeed(timeUs: Long): Float = safeSpeed
                    override fun getNextSpeedChangeTimeUs(timeUs: Long): Long = C.TIME_UNSET
                }
                val speedPair = Effects.createExperimentalSpeedChangingEffect(speedProvider)
                audioProcs.add(speedPair.first)
                videoEffects.add(speedPair.second)
            }

            if (clip.volume < 0.99f || clip.volume > 1.01f) {
                if (!(allClipsMuted && !hasBgAudio)) {
                    audioProcs.add(createVolumeProcessor(clip.volume))
                }
            }

            videoEffects.addAll(
                buildColorAndGeometryEffects(
                    rotationDegrees = clip.rotationDegrees,
                    filterPreset = project.filterPreset,
                    brightness = project.brightness,
                    contrast = project.contrast,
                    saturation = project.saturation,
                    aspectRatio = EditorAspectRatio.ORIGINAL,
                    targetExportHeight = null
                )
            )
            // Apply crop, scale and text overlays once on each clip (when single) or uniformly
            videoEffects.addAll(globalVisualTailEffects)

            val editedBuilder = EditedMediaItem.Builder(itemBuilder.build())
                .setEffects(Effects(audioProcs, videoEffects))
            if (allClipsMuted && !hasBgAudio) {
                editedBuilder.setRemoveAudio(true)
            }
            if (index >= 0) editedBuilder.build() else editedBuilder.build()
        }

        val videoSequenceBuilder = EditedMediaItemSequence.Builder(editedVideoItems)
        if (hasBgAudio) {
            videoSequenceBuilder.experimentalSetForceAudioTrack(true)
        }
        val sequences = mutableListOf(videoSequenceBuilder.build())

        project.bgAudioUri?.let { audioUri ->
            val bgEdited = EditedMediaItem.Builder(MediaItem.fromUri(audioUri))
                .setRemoveVideo(true)
                .setEffects(
                    Effects(
                        listOf(createVolumeProcessor(project.bgAudioVolume)),
                        emptyList()
                    )
                )
                .build()
            val bgSequence = EditedMediaItemSequence.Builder(listOf(bgEdited))
                .setIsLooping(true)
                .build()
            sequences.add(bgSequence)
        }

        val composition = Composition.Builder(sequences)
            .setHdrMode(Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL)
            .build()

        runTransformerComposition(
            composition = composition,
            outputFile = outputFile,
            forceH264 = true,
            targetVideoBitrate = project.exportQuality.bitrate,
            onProgress = onProgress
        )

        val savedUri = withContext(Dispatchers.IO) {
            gallerySaver.saveToPublicGallery(
                sourceFile = outputFile,
                displayName = outputFile.name,
                isAudio = false,
                folderSubdir = folderSubdir
            ).also {
                outputFile.delete()
            }
        }
        onProgress(1f)
        savedUri
    }

    @OptIn(UnstableApi::class)
    private fun buildColorAndGeometryEffects(
        rotationDegrees: Int,
        filterPreset: EditorFilterPreset,
        brightness: Float,
        contrast: Float,
        saturation: Float,
        aspectRatio: EditorAspectRatio,
        targetExportHeight: Int?
    ): List<Effect> {
        val effects = mutableListOf<Effect>()

        val normalizedRot = ((rotationDegrees % 360) + 360) % 360
        if (normalizedRot != 0) {
            effects.add(
                ScaleAndRotateTransformation.Builder()
                    .setRotationDegrees(normalizedRot.toFloat())
                    .build()
            )
        }

        var extraContrast = 0f
        var extraSaturation = 0f

        when (filterPreset) {
            EditorFilterPreset.NONE -> Unit
            EditorFilterPreset.WARM -> {
                effects.add(
                    RgbAdjustment.Builder()
                        .setRedScale(1.12f)
                        .setGreenScale(1.03f)
                        .setBlueScale(0.88f)
                        .build()
                )
            }
            EditorFilterPreset.COOL -> {
                effects.add(
                    RgbAdjustment.Builder()
                        .setRedScale(0.90f)
                        .setGreenScale(1.02f)
                        .setBlueScale(1.15f)
                        .build()
                )
            }
            EditorFilterPreset.BW -> {
                effects.add(RgbFilter.createGrayscaleFilter())
            }
            EditorFilterPreset.CINEMA -> {
                effects.add(
                    RgbAdjustment.Builder()
                        .setRedScale(1.06f)
                        .setGreenScale(1.01f)
                        .setBlueScale(0.92f)
                        .build()
                )
                extraContrast = 0.16f
            }
            EditorFilterPreset.VIVID -> {
                extraContrast = 0.10f
                extraSaturation = 26f
            }
        }

        val safeBrightness = brightness.coerceIn(-0.85f, 0.85f)
        if (kotlin.math.abs(safeBrightness) > 0.01f) {
            effects.add(Brightness(safeBrightness))
        }

        val totalContrast = (contrast + extraContrast).coerceIn(-0.85f, 0.85f)
        if (kotlin.math.abs(totalContrast) > 0.01f) {
            effects.add(Contrast(totalContrast))
        }

        val totalSat = (saturation + extraSaturation).coerceIn(-100f, 100f)
        if (filterPreset != EditorFilterPreset.BW && kotlin.math.abs(totalSat) > 0.5f) {
            effects.add(
                HslAdjustment.Builder()
                    .adjustSaturation(totalSat)
                    .build()
            )
        }

        aspectRatio.ratio?.let { ratio ->
            effects.add(Presentation.createForAspectRatio(ratio, Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP))
        }
        targetExportHeight?.let { h ->
            effects.add(Presentation.createForHeight(h))
        }

        return effects
    }

    @OptIn(UnstableApi::class)
    private fun createVolumeProcessor(volume: Float): ChannelMixingAudioProcessor {
        val g = volume.coerceIn(0f, 1.5f)
        return ChannelMixingAudioProcessor().apply {
            putChannelMixingMatrix(ChannelMixingMatrix(1, 2, floatArrayOf(g, g)))
            putChannelMixingMatrix(ChannelMixingMatrix(2, 2, floatArrayOf(g, 0f, 0f, g)))
            putChannelMixingMatrix(
                ChannelMixingMatrix.createForConstantPower(6, 2).scaleBy(g)
            )
        }
    }

    @OptIn(UnstableApi::class)
    suspend fun normalizeFileToVkH264(
        sourceFile: File,
        outputFile: File,
        onProgress: (Float) -> Unit
    ): Result<Unit> = runCatching {
        val mediaItem = MediaItem.fromUri(Uri.fromFile(sourceFile))
        val editedItem = EditedMediaItem.Builder(mediaItem).build()
        val sequence = EditedMediaItemSequence.Builder(listOf(editedItem)).build()
        val composition = Composition.Builder(listOf(sequence))
            .setHdrMode(Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL)
            .build()

        runTransformerComposition(
            composition = composition,
            outputFile = outputFile,
            forceH264 = true,
            targetVideoBitrate = null,
            onProgress = onProgress
        )
    }

    @OptIn(UnstableApi::class)
    suspend fun processSavedMedia(
        sourceUri: Uri,
        baseName: String,
        action: MediaToolAction,
        trimStartMs: Long = 0L,
        trimEndMs: Long = 0L,
        speedMultiplier: Float = 1.5f,
        extraClipUris: List<Uri> = emptyList(),
        folderSubdir: String? = null,
        onProgress: (Float) -> Unit
    ): Result<Uri> = runCatching {
        val cacheDir = File(context.cacheDir, "clipvault_tools").apply { mkdirs() }
        val cleanBase = baseName
            .replace(Regex("[^a-zA-Z0-9а-яА-Я_-]"), "_")
            .take(36)
            .ifBlank { "clipvault" }

        val (suffix, ext, isAudio) = when (action) {
            MediaToolAction.COMPRESS_MESSENGER -> Triple("compact", "mp4", false)
            MediaToolAction.TRIM -> Triple("trim", "mp4", false)
            MediaToolAction.MUTE_AUDIO -> Triple("mute", "mp4", false)
            MediaToolAction.CHANGE_SPEED -> Triple(
                String.format(Locale.US, "x%.2f", speedMultiplier).replace(".", "_"),
                "mp4",
                false
            )
            MediaToolAction.CONCAT_CLIPS -> Triple("merged", "mp4", false)
            MediaToolAction.EXTRACT_AUDIO -> Triple("audio", "m4a", true)
        }
        val outputFile = File(cacheDir, "${cleanBase}_${suffix}_${System.currentTimeMillis()}.$ext")

        val composition = if (action == MediaToolAction.CONCAT_CLIPS) {
            val allUris = (listOf(sourceUri) + extraClipUris).distinct().take(3)
            require(allUris.size >= 2) { "Выберите ещё хотя бы один клип для склейки" }
            val items = allUris.map { uri ->
                EditedMediaItem.Builder(MediaItem.Builder().setUri(uri).build()).build()
            }
            val sequence = EditedMediaItemSequence.Builder(items).build()
            Composition.Builder(listOf(sequence))
                .setHdrMode(Composition.HDR_MODE_TONE_MAP_HDR_TO_SDR_USING_OPEN_GL)
                .build()
        } else {
            val mediaItemBuilder = MediaItem.Builder().setUri(sourceUri)
            if (action == MediaToolAction.TRIM && trimEndMs > trimStartMs + 300L) {
                mediaItemBuilder.setClippingConfiguration(
                    MediaItem.ClippingConfiguration.Builder()
                        .setStartPositionMs(trimStartMs.coerceAtLeast(0L))
                        .setEndPositionMs(trimEndMs)
                        .build()
                )
            }

            val editedBuilder = EditedMediaItem.Builder(mediaItemBuilder.build())
            when (action) {
                MediaToolAction.COMPRESS_MESSENGER -> {
                    editedBuilder.setEffects(
                        Effects(
                            emptyList(),
                            listOf(Presentation.createForHeight(720))
                        )
                    )
                }
                MediaToolAction.MUTE_AUDIO -> {
                    editedBuilder.setRemoveAudio(true)
                }
                MediaToolAction.CHANGE_SPEED -> {
                    val safeSpeed = speedMultiplier.coerceIn(0.5f, 2.0f)
                    val speedProvider = object : SpeedProvider {
                        override fun getSpeed(timeUs: Long): Float = safeSpeed
                        override fun getNextSpeedChangeTimeUs(timeUs: Long): Long = C.TIME_UNSET
                    }
                    val speedPair = Effects.createExperimentalSpeedChangingEffect(speedProvider)
                    editedBuilder.setEffects(
                        Effects(
                            listOf(speedPair.first),
                            listOf(speedPair.second)
                        )
                    )
                }
                MediaToolAction.EXTRACT_AUDIO -> {
                    editedBuilder.setRemoveVideo(true)
                }
                MediaToolAction.TRIM,
                MediaToolAction.CONCAT_CLIPS -> Unit
            }
            val sequence = EditedMediaItemSequence.Builder(listOf(editedBuilder.build())).build()
            Composition.Builder(listOf(sequence)).build()
        }

        val forceH264 = action == MediaToolAction.COMPRESS_MESSENGER || action == MediaToolAction.CONCAT_CLIPS
        val targetBitrate = if (action == MediaToolAction.COMPRESS_MESSENGER) 1_600_000 else null

        runTransformerComposition(
            composition = composition,
            outputFile = outputFile,
            forceH264 = forceH264,
            targetVideoBitrate = targetBitrate,
            onProgress = onProgress
        )

        val savedUri = withContext(Dispatchers.IO) {
            gallerySaver.saveToPublicGallery(
                sourceFile = outputFile,
                displayName = outputFile.name,
                isAudio = isAudio,
                folderSubdir = folderSubdir
            ).also {
                outputFile.delete()
            }
        }
        onProgress(1f)
        savedUri
    }

    @OptIn(UnstableApi::class)
    private suspend fun runTransformerComposition(
        composition: Composition,
        outputFile: File,
        forceH264: Boolean,
        targetVideoBitrate: Int?,
        onProgress: (Float) -> Unit
    ) {
        withContext(Dispatchers.Main) {
            suspendCancellableCoroutine { cont ->
                val handler = Handler(Looper.getMainLooper())
                val progressHolder = ProgressHolder()
                var pollRunnable: Runnable? = null

                val builder = Transformer.Builder(context)
                if (forceH264) {
                    builder.setVideoMimeType(MimeTypes.VIDEO_H264)
                    builder.setAudioMimeType(MimeTypes.AUDIO_AAC)
                }
                val encoderBuilder = DefaultEncoderFactory.Builder(context)
                    .setEnableFallback(true)
                if (targetVideoBitrate != null) {
                    encoderBuilder.setRequestedVideoEncoderSettings(
                        VideoEncoderSettings.Builder()
                            .setBitrate(targetVideoBitrate)
                            .build()
                    )
                }
                builder.setEncoderFactory(encoderBuilder.build())

                val transformer = builder.addListener(object : Transformer.Listener {
                    override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                        pollRunnable?.let(handler::removeCallbacks)
                        onProgress(0.95f)
                        if (cont.isActive) cont.resume(Unit)
                    }

                    override fun onError(
                        composition: Composition,
                        exportResult: ExportResult,
                        exportException: ExportException
                    ) {
                        pollRunnable?.let(handler::removeCallbacks)
                        if (cont.isActive) cont.resumeWithException(exportException)
                    }
                }).build()

                cont.invokeOnCancellation {
                    pollRunnable?.let(handler::removeCallbacks)
                    handler.post { transformer.cancel() }
                    outputFile.delete()
                }

                pollRunnable = object : Runnable {
                    override fun run() {
                        val state = transformer.getProgress(progressHolder)
                        if (state == Transformer.PROGRESS_STATE_AVAILABLE) {
                            onProgress((progressHolder.progress / 100f).coerceIn(0.05f, 0.92f))
                        }
                        if (state != Transformer.PROGRESS_STATE_NOT_STARTED) {
                            handler.postDelayed(this, 200L)
                        }
                    }
                }

                transformer.start(composition, outputFile.absolutePath)
                handler.postDelayed(pollRunnable, 200L)
            }
        }
    }

    private fun loadScaledOverlayBitmap(
        uri: Uri,
        targetVideoHeight: Int,
        sizeRatio: Float
    ): Bitmap? {
        return runCatching {
            val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
            context.contentResolver.openInputStream(uri)?.use { input ->
                BitmapFactory.decodeStream(input, null, bounds)
            }
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null

            val maxSideTarget = (targetVideoHeight * sizeRatio.coerceIn(0.10f, 0.55f))
                .roundToInt()
                .coerceIn(48, targetVideoHeight)

            var sampleSize = 1
            val longest = max(bounds.outWidth, bounds.outHeight)
            while (longest / sampleSize > maxSideTarget * 2) {
                sampleSize *= 2
            }

            val decodeOpts = BitmapFactory.Options().apply {
                inSampleSize = sampleSize
                inPreferredConfig = Bitmap.Config.ARGB_8888
            }
            val decoded = context.contentResolver.openInputStream(uri)?.use { input ->
                BitmapFactory.decodeStream(input, null, decodeOpts)
            } ?: return null

            val scale = maxSideTarget.toFloat() / max(decoded.width, decoded.height).toFloat()
            val outW = (decoded.width * scale).roundToInt().coerceAtLeast(16)
            val outH = (decoded.height * scale).roundToInt().coerceAtLeast(16)
            if (outW == decoded.width && outH == decoded.height) {
                decoded
            } else {
                Bitmap.createScaledBitmap(decoded, outW, outH, true).also {
                    if (it !== decoded) decoded.recycle()
                }
            }
        }.getOrNull()
    }
}
