package com.clipvault.app.data

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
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
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

enum class MediaToolAction {
    COMPRESS_MESSENGER,
    TRIM,
    EXTRACT_AUDIO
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
    suspend fun processSavedMedia(
        sourceUri: Uri,
        baseName: String,
        action: MediaToolAction,
        trimStartMs: Long = 0L,
        trimEndMs: Long = 0L,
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
            MediaToolAction.EXTRACT_AUDIO -> Triple("audio", "m4a", true)
        }
        val outputFile = File(cacheDir, "${cleanBase}_${suffix}_${System.currentTimeMillis()}.$ext")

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
            MediaToolAction.EXTRACT_AUDIO -> {
                editedBuilder.setRemoveVideo(true)
            }
            MediaToolAction.TRIM -> Unit
        }
        val editedItem = editedBuilder.build()

        withContext(Dispatchers.Main) {
            suspendCancellableCoroutine { cont ->
                val handler = Handler(Looper.getMainLooper())
                val progressHolder = ProgressHolder()
                var pollRunnable: Runnable? = null

                val builder = Transformer.Builder(context)
                if (action == MediaToolAction.COMPRESS_MESSENGER) {
                    val encoderFactory = DefaultEncoderFactory.Builder(context)
                        .setRequestedVideoEncoderSettings(
                            VideoEncoderSettings.Builder()
                                .setBitrate(1_600_000)
                                .build()
                        )
                        .setEnableFallback(true)
                        .build()
                    builder.setEncoderFactory(encoderFactory)
                }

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

                transformer.start(editedItem, outputFile.absolutePath)
                handler.postDelayed(pollRunnable, 200L)
            }
        }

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
}
