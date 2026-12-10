package com.clipvault.app.ui.screens

import android.net.Uri
import android.view.LayoutInflater
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.annotation.OptIn
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.AspectRatio
import androidx.compose.material.icons.rounded.ChevronLeft
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ColorLens
import androidx.compose.material.icons.rounded.ContentCut
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.FolderOpen
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Movie
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.RotateRight
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.TextFields
import androidx.compose.material.icons.rounded.VideoLibrary
import androidx.compose.material.icons.rounded.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackParameters
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.AspectRatioFrameLayout
import androidx.media3.ui.PlayerView
import coil.compose.AsyncImage
import coil.request.ImageRequest
import com.clipvault.app.R
import com.clipvault.app.data.EditorAspectRatio
import com.clipvault.app.data.EditorExportQuality
import com.clipvault.app.data.EditorFilterPreset
import com.clipvault.app.data.EditorOverlayCorner
import com.clipvault.app.data.EditorTextPosition
import com.clipvault.app.data.MediaToolsProcessor
import com.clipvault.app.data.StudioClipSpec
import com.clipvault.app.data.StudioImageOverlaySpec
import com.clipvault.app.data.StudioProjectSpec
import com.clipvault.app.data.StudioTextOverlaySpec
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.theme.LocalNeonPalette
import com.clipvault.app.ui.theme.NeonGlassCard
import com.clipvault.app.ui.theme.NeonTokens
import kotlinx.coroutines.delay
import java.util.Locale
import kotlin.math.roundToInt
import kotlin.math.roundToLong

private class StudioPlayerHolder {
    var player: ExoPlayer? = null
    var view: PlayerView? = null
    var savedIdx: Int = 0
    var savedPosMs: Long = 0L
    var playWhenReady: Boolean = false
}

private enum class StudioPanelTab(val label: String, val icon: ImageVector) {
    CLIPS("Клипы", Icons.Rounded.ContentCut),
    TEXT("Текст", Icons.Rounded.TextFields),
    STICKER("Лого", Icons.Rounded.Image),
    COLOR("Фильтры", Icons.Rounded.ColorLens),
    FORMAT("Формат", Icons.Rounded.AspectRatio),
    AUDIO("Музыка", Icons.Rounded.MusicNote)
}

private fun formatEditorTime(ms: Long): String {
    val totalSec = (ms / 1000L).coerceAtLeast(0L)
    val m = totalSec / 60L
    val s = totalSec % 60L
    return String.format(Locale.US, "%02d:%02d", m, s)
}

@OptIn(UnstableApi::class)
@Composable
fun EditorScreen(
    project: StudioProjectSpec,
    selectedClipId: String?,
    galleryTasks: List<DownloadTaskUi>,
    isExporting: Boolean,
    exportProgress: Float,
    mediaTools: MediaToolsProcessor,
    modifier: Modifier = Modifier,
    onSelectClip: (String) -> Unit,
    onAddGalleryClip: (DownloadTaskUi) -> Unit,
    onAddPhoneVideoUri: (Uri) -> Unit,
    onUpdateClip: (StudioClipSpec) -> Unit,
    onSplitClipAt: (String, Long) -> Unit,
    onMoveClip: (String, Int) -> Unit,
    onRemoveClip: (String) -> Unit,
    onUpdateProject: ((StudioProjectSpec) -> StudioProjectSpec) -> Unit,
    onAddTextOverlay: (StudioTextOverlaySpec) -> Unit,
    onRemoveTextOverlay: (String) -> Unit,
    onSetBgAudioUri: (Uri?, String) -> Unit,
    onExportProject: () -> Unit
) {
    val context = LocalContext.current
    val neon = LocalNeonPalette.current

    var activePanel by remember { mutableStateOf(StudioPanelTab.CLIPS) }
    var showGalleryPicker by remember { mutableStateOf(false) }
    var showAudioPicker by remember { mutableStateOf(false) }
    var showExportDialog by remember { mutableStateOf(false) }

    var draftText by remember { mutableStateOf("") }
    var draftColorArgb by remember { mutableIntStateOf(0xFFFFFFFF.toInt()) }
    var draftPosition by remember { mutableStateOf(EditorTextPosition.BOTTOM) }
    var draftHasBg by remember { mutableStateOf(true) }
    var draftScale by remember { mutableFloatStateOf(1.15f) }

    val videoFiles = remember(galleryTasks) {
        galleryTasks.filter { it.isCompleted && it.galleryUri != null && it.quality != VideoQuality.AUDIO_M4A }
    }
    val audioFiles = remember(galleryTasks) {
        galleryTasks.filter { it.isCompleted && it.galleryUri != null && it.quality == VideoQuality.AUDIO_M4A }
    }

    val phoneVideoLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        uri?.let(onAddPhoneVideoUri)
    }

    val phoneAudioLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        uri?.let { onSetBgAudioUri(it, "Аудио с устройства") }
    }

    val phoneImageLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.PickVisualMedia()
    ) { uri ->
        uri?.let { picked ->
            onUpdateProject { proj ->
                proj.copy(
                    imageOverlay = (proj.imageOverlay ?: StudioImageOverlaySpec(uri = picked)).copy(
                        uri = picked,
                        label = picked.lastPathSegment?.substringAfterLast('/')?.take(26) ?: "Логотип / фото"
                    )
                )
            }
        }
    }

    val selectedClip = remember(project.clips, selectedClipId) {
        project.clips.firstOrNull { it.id == selectedClipId } ?: project.clips.firstOrNull()
    }

    val totalDurationMs = project.totalDurationMs.coerceAtLeast(1000L)
    var playheadMs by remember { mutableLongStateOf(0L) }
    var isPlaying by remember { mutableStateOf(false) }

    @Suppress("DEPRECATION")
    val lifecycleOwner = LocalLifecycleOwner.current
    val playerHolder = remember { StudioPlayerHolder() }
    var isAppForeground by remember { mutableStateOf(true) }
    var resumeNonce by remember { mutableIntStateOf(0) }

    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> {
                    playerHolder.player?.let { p ->
                        playerHolder.playWhenReady = p.isPlaying || p.playWhenReady
                        p.pause()
                    }
                    isPlaying = false
                }
                Lifecycle.Event.ON_STOP -> {
                    isAppForeground = false
                    playerHolder.player?.let { p ->
                        playerHolder.savedIdx = p.currentMediaItemIndex.coerceAtLeast(0)
                        playerHolder.savedPosMs = p.currentPosition.coerceAtLeast(0L)
                        playerHolder.playWhenReady = false
                        playerHolder.view?.player = null
                        p.release()
                        playerHolder.player = null
                    }
                    playerHolder.view?.onPause()
                    isPlaying = false
                }
                Lifecycle.Event.ON_START,
                Lifecycle.Event.ON_RESUME -> {
                    playerHolder.view?.onResume()
                    if (!isAppForeground || (project.clips.isNotEmpty() && playerHolder.player == null)) {
                        isAppForeground = true
                        resumeNonce++
                    }
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            playerHolder.view?.player = null
            playerHolder.player?.release()
            playerHolder.player = null
        }
    }

    val clipMediaSignature = remember(project.clips) {
        project.clips.joinToString("|") {
            "${it.id}:${it.uri}:${it.trimStartMs}:${it.trimEndMs}:${it.speed}:${it.volume}:${it.rotationDegrees}"
        }
    }

    val rawSliderKey = remember(project.brightness, project.contrast, project.saturation) {
        "${(project.brightness * 100).roundToInt()}:${(project.contrast * 100).roundToInt()}:${project.saturation.roundToInt()}"
    }
    var debouncedSliderKey by remember { mutableStateOf(rawSliderKey) }
    LaunchedEffect(rawSliderKey) {
        if (debouncedSliderKey != rawSliderKey) {
            delay(160L)
            debouncedSliderKey = rawSliderKey
        }
    }

    // Media3 ExoPlayer requires setVideoEffects() BEFORE prepare() on an uninitialized pipeline.
    // Rebuilding the player cleanly preserves the exact frame position without InputVideoSink lockups.
    LaunchedEffect(
        clipMediaSignature,
        project.filterPreset,
        project.aspectRatio,
        selectedClip?.rotationDegrees,
        debouncedSliderKey,
        resumeNonce,
        isAppForeground
    ) {
        if (!isAppForeground) return@LaunchedEffect

        if (project.clips.isEmpty()) {
            playerHolder.view?.player = null
            playerHolder.player?.release()
            playerHolder.player = null
            isPlaying = false
            playheadMs = 0L
            return@LaunchedEffect
        }

        playerHolder.player?.let { old ->
            playerHolder.savedIdx = old.currentMediaItemIndex.coerceIn(0, project.clips.lastIndex)
            playerHolder.savedPosMs = old.currentPosition.coerceAtLeast(0L)
            playerHolder.playWhenReady = old.isPlaying || old.playWhenReady
            playerHolder.view?.player = null
            old.release()
            playerHolder.player = null
        }

        val items = project.clips.map { clip ->
            val fullDur = clip.originalDurationMs.coerceAtLeast(1000L)
            val start = clip.trimStartMs.coerceIn(0L, (fullDur - 400L).coerceAtLeast(0L))
            val end = clip.trimEndMs.coerceIn((start + 350L).coerceAtMost(fullDur), fullDur)
            MediaItem.Builder()
                .setUri(clip.uri)
                .setClippingConfiguration(
                    MediaItem.ClippingConfiguration.Builder()
                        .setStartPositionMs(start)
                        .setEndPositionMs(end)
                        .build()
                )
                .build()
        }

        val targetIdx = playerHolder.savedIdx.coerceIn(0, items.lastIndex)
        val targetClip = project.clips[targetIdx]
        val maxPos = (targetClip.trimmedSourceMs - 100L).coerceAtLeast(0L)
        val targetPos = playerHolder.savedPosMs.coerceIn(0L, maxPos)

        val effects = mediaTools.buildPreviewEffects(
            project = project,
            clipRotationDegrees = selectedClip?.rotationDegrees ?: targetClip.rotationDegrees
        )

        val freshPlayer = ExoPlayer.Builder(context).build().apply {
            repeatMode = Player.REPEAT_MODE_ALL
            setVideoEffects(effects)
            setMediaItems(items, targetIdx, targetPos)
            playbackParameters = PlaybackParameters(targetClip.speed.coerceIn(0.5f, 2.0f))
            volume = targetClip.volume.coerceIn(0f, 1f)
            prepare()
            playWhenReady = playerHolder.playWhenReady
        }

        playerHolder.player = freshPlayer
        playerHolder.view?.player = freshPlayer
    }

    LaunchedEffect(project.clips, isAppForeground) {
        while (true) {
            val p = playerHolder.player
            if (p != null && project.clips.isNotEmpty() && isAppForeground) {
                val idx = p.currentMediaItemIndex.coerceIn(0, project.clips.lastIndex)
                val currentClip = project.clips[idx]
                p.playbackParameters = PlaybackParameters(currentClip.speed.coerceIn(0.5f, 2.0f))
                p.volume = currentClip.volume.coerceIn(0f, 1f)

                playerHolder.savedIdx = idx
                playerHolder.savedPosMs = p.currentPosition.coerceAtLeast(0L)

                var accumulated = 0L
                for (i in 0 until idx) {
                    accumulated += project.clips[i].outputDurationMs
                }
                val localOutputMs = (p.currentPosition.coerceAtLeast(0L) / currentClip.speed.coerceIn(0.5f, 2.0f)).roundToLong()
                playheadMs = (accumulated + localOutputMs).coerceIn(0L, totalDurationMs)
                isPlaying = p.isPlaying
            }
            delay(100L)
        }
    }

    fun seekTimelineTo(targetMs: Long) {
        if (project.clips.isEmpty()) return
        val clamped = targetMs.coerceIn(0L, totalDurationMs)
        var acc = 0L
        for (i in project.clips.indices) {
            val clip = project.clips[i]
            val dur = clip.outputDurationMs
            if (clamped <= acc + dur || i == project.clips.lastIndex) {
                val offsetInClipOutput = (clamped - acc).coerceIn(0L, dur)
                val localSourcePos = (offsetInClipOutput * clip.speed.coerceIn(0.5f, 2.0f)).roundToLong()
                playerHolder.savedIdx = i
                playerHolder.savedPosMs = localSourcePos
                playerHolder.player?.seekTo(i, localSourcePos)
                playheadMs = clamped
                return
            }
            acc += dur
        }
    }

    fun findSelectedClipLocalSplitMs(): Long? {
        val clip = selectedClip ?: return null
        val idx = project.clips.indexOfFirst { it.id == clip.id }
        if (idx < 0) return null
        var acc = 0L
        for (i in 0 until idx) acc += project.clips[i].outputDurationMs
        val clipOutDur = clip.outputDurationMs
        if (playheadMs <= acc + 350L || playheadMs >= acc + clipOutDur - 350L) {
            return clip.trimStartMs + (clip.trimmedSourceMs / 2L)
        }
        val localOut = playheadMs - acc
        return clip.trimStartMs + (localOut * clip.speed.coerceIn(0.5f, 2.0f)).roundToLong()
    }

    Column(
        modifier = modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Header
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column {
                Text(
                    text = "Видеостудия",
                    style = MaterialTheme.typography.headlineMedium,
                    color = NeonTokens.TextPrimary
                )
                Text(
                    text = if (project.clips.isEmpty()) {
                        "Локальный монтаж на Media3 · без рекламы"
                    } else {
                        "${project.clips.size} клип(ов) · ${formatEditorTime(totalDurationMs)}"
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = NeonTokens.TextSecondary
                )
            }

            if (project.clips.isNotEmpty()) {
                Button(
                    onClick = { showExportDialog = true },
                    enabled = !isExporting,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = neon.primaryAccent,
                        contentColor = Color(0xFF03141F)
                    ),
                    contentPadding = PaddingValues(horizontal = 14.dp, vertical = 10.dp)
                ) {
                    Icon(Icons.Rounded.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Экспорт", fontWeight = FontWeight.Bold)
                }
            }
        }

        if (isExporting) {
            NeonGlassCard(
                shape = RoundedCornerShape(16.dp),
                borderColors = listOf(neon.primaryAccent, neon.secondaryAccent)
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    val pct = (exportProgress * 100).toInt().coerceIn(0, 100)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            "Рендеринг MP4 (H.264 + эффекты)...",
                            style = MaterialTheme.typography.labelLarge,
                            color = neon.primaryAccent
                        )
                        Text(
                            "$pct%",
                            style = MaterialTheme.typography.labelLarge,
                            color = neon.secondaryAccent
                        )
                    }
                    LinearProgressIndicator(
                        progress = { exportProgress.coerceIn(0.03f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(999.dp)),
                        color = neon.primaryAccent,
                        trackColor = Color(0x661E2E4E)
                    )
                }
            }
        }

        if (project.clips.isEmpty()) {
            // Empty Studio Onboarding
            NeonGlassCard(
                shape = RoundedCornerShape(24.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.65f),
                    neon.secondaryAccent.copy(alpha = 0.50f)
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(14.dp)
                ) {
                    Surface(
                        shape = CircleShape,
                        color = neon.primaryAccent.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f)),
                        modifier = Modifier.size(64.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Rounded.Movie,
                                contentDescription = null,
                                tint = neon.primaryAccent,
                                modifier = Modifier.size(32.dp)
                            )
                        }
                    }

                    Text(
                        text = "Создать монтаж без серверов",
                        style = MaterialTheme.typography.titleLarge,
                        color = NeonTokens.TextPrimary,
                        textAlign = TextAlign.Center
                    )
                    Text(
                        text = "Нарезка на таймлайне, фильтры, яркость/контраст, текст поверх видео, формат 9:16 и фоновая музыка — всё рендерится прямо на телефоне.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = NeonTokens.TextSecondary,
                        textAlign = TextAlign.Center
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Button(
                            onClick = { showGalleryPicker = true },
                            enabled = videoFiles.isNotEmpty(),
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = neon.secondaryAccent,
                                contentColor = Color(0xFF021C11)
                            )
                        ) {
                            Icon(Icons.Rounded.VideoLibrary, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Из галереи", fontWeight = FontWeight.Bold, maxLines = 1)
                        }

                        OutlinedButton(
                            onClick = {
                                phoneVideoLauncher.launch(
                                    PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.VideoOnly)
                                )
                            },
                            modifier = Modifier
                                .weight(1f)
                                .height(48.dp),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.65f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = neon.primaryAccent.copy(alpha = 0.12f),
                                contentColor = neon.primaryAccent
                            )
                        ) {
                            Icon(Icons.Rounded.FolderOpen, contentDescription = null, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("С телефона", fontWeight = FontWeight.SemiBold, maxLines = 1)
                        }
                    }
                }
            }
        } else {
            // Video Preview Stage
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.60f),
                    neon.dangerAccent.copy(alpha = 0.40f)
                )
            ) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    BoxWithConstraints(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(228.dp)
                            .background(Color(0xFF03060E)),
                        contentAlignment = Alignment.Center
                    ) {
                        val targetRatio = project.aspectRatio.ratio
                        val stageModifier = if (targetRatio != null && maxHeight.value > 0f) {
                            val stageRatio = maxWidth.value / maxHeight.value
                            if (targetRatio < stageRatio) {
                                Modifier
                                    .fillMaxHeight()
                                    .aspectRatio(targetRatio)
                                    .border(1.dp, neon.primaryAccent.copy(alpha = 0.40f))
                            } else {
                                Modifier
                                    .fillMaxWidth()
                                    .aspectRatio(targetRatio)
                                    .border(1.dp, neon.primaryAccent.copy(alpha = 0.40f))
                            }
                        } else {
                            Modifier.fillMaxSize()
                        }

                        Box(
                            modifier = stageModifier,
                            contentAlignment = Alignment.Center
                        ) {
                            AndroidView(
                                factory = { ctx ->
                                    (LayoutInflater.from(ctx).inflate(
                                        R.layout.view_texture_player,
                                        null,
                                        false
                                    ) as PlayerView).apply {
                                        useController = false
                                        resizeMode = AspectRatioFrameLayout.RESIZE_MODE_FIT
                                        playerHolder.view = this
                                        player = playerHolder.player
                                    }
                                },
                                update = { pv ->
                                    playerHolder.view = pv
                                    if (pv.player !== playerHolder.player) {
                                        pv.player = playerHolder.player
                                    }
                                },
                                modifier = Modifier.fillMaxSize()
                            )

                            // Live Watermark / Logo overlay preview matching corner, size & opacity
                            project.imageOverlay?.let { imgSpec ->
                                val align = when (imgSpec.corner) {
                                    EditorOverlayCorner.TOP_LEFT -> Alignment.TopStart
                                    EditorOverlayCorner.TOP_RIGHT -> Alignment.TopEnd
                                    EditorOverlayCorner.CENTER -> Alignment.Center
                                    EditorOverlayCorner.BOTTOM_LEFT -> Alignment.BottomStart
                                    EditorOverlayCorner.BOTTOM_RIGHT -> Alignment.BottomEnd
                                }
                                val previewSizeDp = (228f * imgSpec.sizeRatio.coerceIn(0.10f, 0.50f)).dp
                                AsyncImage(
                                    model = ImageRequest.Builder(context).data(imgSpec.uri).crossfade(true).build(),
                                    contentDescription = imgSpec.label,
                                    contentScale = ContentScale.Fit,
                                    modifier = Modifier
                                        .align(align)
                                        .padding(14.dp)
                                        .sizeIn(maxWidth = previewSizeDp, maxHeight = previewSizeDp)
                                        .alpha(imgSpec.alpha.coerceIn(0.15f, 1.0f))
                                )
                            }

                            // Live Text Overlay preview matching export position/colors/timing
                            project.textOverlays
                                .filter { it.text.isNotBlank() }
                                .filter { ov ->
                                    val end = if (ov.endMs > ov.startMs) ov.endMs else totalDurationMs
                                    playheadMs in ov.startMs..end
                                }
                                .forEach { ov ->
                                    val align = when (ov.position) {
                                        EditorTextPosition.TOP -> Alignment.TopCenter
                                        EditorTextPosition.CENTER -> Alignment.Center
                                        EditorTextPosition.BOTTOM -> Alignment.BottomCenter
                                    }
                                    Box(
                                        modifier = Modifier
                                            .align(align)
                                            .padding(horizontal = 20.dp, vertical = 18.dp)
                                            .then(
                                                if (ov.hasBackground) {
                                                    Modifier
                                                        .clip(RoundedCornerShape(8.dp))
                                                        .background(Color(0xB8060B18))
                                                        .padding(horizontal = 10.dp, vertical = 4.dp)
                                                } else Modifier
                                            )
                                    ) {
                                        Text(
                                            text = ov.text,
                                            color = Color(ov.colorArgb),
                                            fontSize = (15f * ov.sizeScale).sp,
                                            fontWeight = FontWeight.Bold,
                                            textAlign = TextAlign.Center
                                        )
                                    }
                                }
                        }

                        if (project.aspectRatio != EditorAspectRatio.ORIGINAL) {
                            Surface(
                                shape = RoundedCornerShape(8.dp),
                                color = Color(0xAA060B18),
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(10.dp)
                            ) {
                                Text(
                                    text = project.aspectRatio.label,
                                    color = neon.primaryAccent,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                        }
                    }

                    // Transport Controls
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        IconButton(
                            onClick = {
                                val p = playerHolder.player ?: return@IconButton
                                if (p.isPlaying) {
                                    p.pause()
                                    playerHolder.playWhenReady = false
                                    isPlaying = false
                                } else {
                                    p.play()
                                    playerHolder.playWhenReady = true
                                    isPlaying = true
                                }
                            },
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(neon.primaryAccent)
                        ) {
                            Icon(
                                imageVector = if (isPlaying) Icons.Rounded.Pause else Icons.Rounded.PlayArrow,
                                contentDescription = if (isPlaying) "Пауза" else "Играть",
                                tint = Color(0xFF03141F)
                            )
                        }

                        Slider(
                            value = playheadMs.toFloat().coerceIn(0f, totalDurationMs.toFloat()),
                            onValueChange = { seekTimelineTo(it.toLong()) },
                            valueRange = 0f..totalDurationMs.toFloat(),
                            modifier = Modifier.weight(1f),
                            colors = SliderDefaults.colors(
                                thumbColor = neon.primaryAccent,
                                activeTrackColor = neon.primaryAccent
                            )
                        )

                        Text(
                            text = "${formatEditorTime(playheadMs)} / ${formatEditorTime(totalDurationMs)}",
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            color = NeonTokens.TextSecondary
                        )
                    }
                }
            }

            // Timeline Strip
            NeonGlassCard(
                shape = RoundedCornerShape(18.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.45f),
                    neon.primaryAccent.copy(alpha = 0.35f)
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Таймлайн (${project.clips.size})",
                            style = MaterialTheme.typography.labelLarge,
                            color = NeonTokens.TextPrimary
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            if (videoFiles.isNotEmpty()) {
                                OutlinedButton(
                                    onClick = { showGalleryPicker = true },
                                    shape = RoundedCornerShape(10.dp),
                                    contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                    modifier = Modifier.height(32.dp),
                                    border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.55f)),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = neon.secondaryAccent)
                                ) {
                                    Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(14.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text("Галерея", fontSize = 11.sp)
                                }
                            }
                            OutlinedButton(
                                onClick = {
                                    phoneVideoLauncher.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.VideoOnly)
                                    )
                                },
                                shape = RoundedCornerShape(10.dp),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier.height(32.dp),
                                border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f)),
                                colors = ButtonDefaults.outlinedButtonColors(contentColor = neon.primaryAccent)
                            ) {
                                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(14.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("Файл", fontSize = 11.sp)
                            }
                        }
                    }

                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        itemsIndexed(project.clips, key = { _, c -> c.id }) { index, clip ->
                            val isSelected = selectedClip?.id == clip.id
                            val widthDp = ((clip.outputDurationMs / 1000f) * 14f).dp.coerceIn(92.dp, 200.dp)
                            Surface(
                                onClick = { onSelectClip(clip.id) },
                                shape = RoundedCornerShape(12.dp),
                                color = if (isSelected) neon.primaryAccent.copy(alpha = 0.22f) else Color(0xAA0C152B),
                                border = BorderStroke(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) neon.primaryAccent else Color.White.copy(alpha = 0.16f)
                                ),
                                modifier = Modifier
                                    .width(widthDp)
                                    .height(58.dp)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxSize()
                                        .padding(6.dp),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(44.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFF060B18))
                                    ) {
                                        VideoThumbnailPreview(
                                            thumbnailUrl = clip.thumbnailUrl,
                                            galleryUri = clip.uri,
                                            contentDescription = clip.title,
                                            modifier = Modifier.fillMaxSize()
                                        )
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "${index + 1}. ${clip.title}",
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = NeonTokens.TextPrimary,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            text = buildString {
                                                append(formatEditorTime(clip.outputDurationMs))
                                                if (kotlin.math.abs(clip.speed - 1.0f) > 0.02f) {
                                                    append(" · ${clip.speed}x")
                                                }
                                                if (clip.volume <= 0.01f) {
                                                    append(" · Без зв.")
                                                }
                                            },
                                            fontSize = 10.sp,
                                            color = if (isSelected) neon.primaryAccent else NeonTokens.TextSecondary,
                                            maxLines = 1
                                        )
                                    }
                                }
                            }
                        }
                    }

                    if (project.bgAudioUri != null) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(neon.secondaryAccent.copy(alpha = 0.12f))
                                .border(1.dp, neon.secondaryAccent.copy(alpha = 0.42f), RoundedCornerShape(10.dp))
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.weight(1f)
                            ) {
                                Icon(Icons.Rounded.MusicNote, contentDescription = null, tint = neon.secondaryAccent, modifier = Modifier.size(16.dp))
                                Text(
                                    text = "Музыка: ${project.bgAudioTitle} (${(project.bgAudioVolume * 100).toInt()}%)",
                                    fontSize = 11.sp,
                                    color = neon.secondaryAccent,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            IconButton(
                                onClick = { onSetBgAudioUri(null, "") },
                                modifier = Modifier.size(24.dp)
                            ) {
                                Icon(Icons.Rounded.Close, contentDescription = "Убрать музыку", tint = NeonTokens.Red, modifier = Modifier.size(15.dp))
                            }
                        }
                    }
                }
            }

            // Tool Category Switcher
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                itemsIndexed(StudioPanelTab.entries) { _, tab ->
                    val active = activePanel == tab
                    Surface(
                        onClick = { activePanel = tab },
                        shape = RoundedCornerShape(14.dp),
                        color = if (active) neon.primaryAccent.copy(alpha = 0.20f) else Color(0x77101B36),
                        border = BorderStroke(
                            1.dp,
                            if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                        )
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = null,
                                tint = if (active) neon.primaryAccent else NeonTokens.TextSecondary,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = tab.label,
                                fontSize = 12.sp,
                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                            )
                        }
                    }
                }
            }

            // Active Tool Inspector Card
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.45f),
                    neon.secondaryAccent.copy(alpha = 0.35f)
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    when (activePanel) {
                        StudioPanelTab.CLIPS -> {
                            selectedClip?.let { clip ->
                                Text(
                                    text = "Настройка клипа: ${clip.title}",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = NeonTokens.TextPrimary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )

                                // Quick actions row: Split, Rotate, Move Left/Right, Delete
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    OutlinedButton(
                                        onClick = {
                                            findSelectedClipLocalSplitMs()?.let { splitMs ->
                                                onSplitClipAt(clip.id, splitMs)
                                            }
                                        },
                                        enabled = clip.trimmedSourceMs >= 1600L,
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(40.dp),
                                        shape = RoundedCornerShape(12.dp),
                                        contentPadding = PaddingValues(horizontal = 8.dp),
                                        border = BorderStroke(1.dp, Color(0x99C084FC)),
                                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFE9D5FF))
                                    ) {
                                        Icon(Icons.Rounded.ContentCut, contentDescription = null, modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(4.dp))
                                        Text("Разрезать", fontSize = 12.sp, maxLines = 1)
                                    }

                                    OutlinedButton(
                                        onClick = {
                                            onUpdateClip(clip.copy(rotationDegrees = (clip.rotationDegrees + 90) % 360))
                                        },
                                        modifier = Modifier.height(40.dp),
                                        shape = RoundedCornerShape(12.dp),
                                        contentPadding = PaddingValues(horizontal = 10.dp),
                                        border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f)),
                                        colors = ButtonDefaults.outlinedButtonColors(contentColor = neon.primaryAccent)
                                    ) {
                                        Icon(Icons.Rounded.RotateRight, contentDescription = "Повернуть", modifier = Modifier.size(16.dp))
                                        Spacer(Modifier.width(4.dp))
                                        Text("${clip.rotationDegrees}°", fontSize = 12.sp)
                                    }

                                    IconButton(
                                        onClick = { onMoveClip(clip.id, -1) },
                                        enabled = project.clips.firstOrNull()?.id != clip.id,
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color(0x5512203E))
                                    ) {
                                        Icon(Icons.Rounded.ChevronLeft, contentDescription = "Влево", tint = NeonTokens.TextPrimary)
                                    }

                                    IconButton(
                                        onClick = { onMoveClip(clip.id, 1) },
                                        enabled = project.clips.lastOrNull()?.id != clip.id,
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color(0x5512203E))
                                    ) {
                                        Icon(Icons.Rounded.ChevronRight, contentDescription = "Вправо", tint = NeonTokens.TextPrimary)
                                    }

                                    IconButton(
                                        onClick = { onRemoveClip(clip.id) },
                                        modifier = Modifier
                                            .size(40.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(NeonTokens.Red.copy(alpha = 0.16f))
                                    ) {
                                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Удалить клип", tint = NeonTokens.Red)
                                    }
                                }

                                // Trim Sliders
                                val maxDur = clip.originalDurationMs.coerceAtLeast(1000L).toFloat()
                                Text(
                                    text = "Обрезка краёв: ${formatEditorTime(clip.trimStartMs)} — ${formatEditorTime(clip.trimEndMs)}",
                                    fontSize = 12.sp,
                                    color = NeonTokens.TextSecondary
                                )
                                Slider(
                                    value = clip.trimStartMs.toFloat().coerceIn(0f, maxDur),
                                    onValueChange = { next ->
                                        val clamped = next.toLong().coerceAtMost((clip.trimEndMs - 500L).coerceAtLeast(0L))
                                        onUpdateClip(clip.copy(trimStartMs = clamped))
                                    },
                                    valueRange = 0f..maxDur,
                                    colors = SliderDefaults.colors(
                                        thumbColor = Color(0xFFC084FC),
                                        activeTrackColor = Color(0xFFC084FC)
                                    )
                                )
                                Slider(
                                    value = clip.trimEndMs.toFloat().coerceIn(0f, maxDur),
                                    onValueChange = { next ->
                                        val clamped = next.toLong().coerceAtLeast((clip.trimStartMs + 500L).coerceAtMost(clip.originalDurationMs))
                                        onUpdateClip(clip.copy(trimEndMs = clamped))
                                    },
                                    valueRange = 0f..maxDur,
                                    colors = SliderDefaults.colors(
                                        thumbColor = neon.primaryAccent,
                                        activeTrackColor = neon.primaryAccent
                                    )
                                )

                                // Speed Selector
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    Icon(Icons.Rounded.Speed, contentDescription = null, tint = neon.primaryAccent, modifier = Modifier.size(16.dp))
                                    Text("Скорость клипа", fontSize = 12.sp, color = NeonTokens.TextSecondary)
                                }
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    listOf(0.5f, 0.75f, 1.0f, 1.25f, 1.5f, 2.0f).forEach { spd ->
                                        val active = kotlin.math.abs(clip.speed - spd) < 0.02f
                                        Surface(
                                            onClick = { onUpdateClip(clip.copy(speed = spd)) },
                                            shape = RoundedCornerShape(10.dp),
                                            color = if (active) neon.primaryAccent.copy(alpha = 0.22f) else Color(0x66111C38),
                                            border = BorderStroke(
                                                1.dp,
                                                if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                                            ),
                                            modifier = Modifier
                                                .weight(1f)
                                                .height(34.dp)
                                        ) {
                                            Box(contentAlignment = Alignment.Center) {
                                                Text(
                                                    text = "${spd}x",
                                                    fontSize = 11.sp,
                                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                    color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                                                )
                                            }
                                        }
                                    }
                                }

                                // Clip Volume
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        Icon(Icons.Rounded.VolumeUp, contentDescription = null, tint = neon.secondaryAccent, modifier = Modifier.size(16.dp))
                                        Text("Громкость звука клипа", fontSize = 12.sp, color = NeonTokens.TextSecondary)
                                    }
                                    Text("${(clip.volume * 100).toInt()}%", fontSize = 12.sp, color = neon.secondaryAccent, fontWeight = FontWeight.Bold)
                                }
                                Slider(
                                    value = clip.volume,
                                    onValueChange = { onUpdateClip(clip.copy(volume = it)) },
                                    valueRange = 0f..1.5f,
                                    colors = SliderDefaults.colors(
                                        thumbColor = neon.secondaryAccent,
                                        activeTrackColor = neon.secondaryAccent
                                    )
                                )
                            }
                        }

                        StudioPanelTab.TEXT -> {
                            Text(
                                text = "Текст и титры поверх видео",
                                style = MaterialTheme.typography.titleMedium,
                                color = NeonTokens.TextPrimary
                            )
                            OutlinedTextField(
                                value = draftText,
                                onValueChange = { draftText = it },
                                modifier = Modifier.fillMaxWidth(),
                                singleLine = true,
                                shape = RoundedCornerShape(14.dp),
                                placeholder = { Text("Введите надпись...", color = NeonTokens.TextSecondary.copy(alpha = 0.7f)) },
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedContainerColor = NeonTokens.GlassField,
                                    unfocusedContainerColor = NeonTokens.GlassField,
                                    focusedBorderColor = neon.primaryAccent,
                                    unfocusedBorderColor = neon.primaryAccent.copy(alpha = 0.30f),
                                    focusedTextColor = NeonTokens.TextPrimary,
                                    unfocusedTextColor = NeonTokens.TextPrimary
                                )
                            )

                            // Color & Background row
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    listOf(
                                        0xFFFFFFFF.toInt(),
                                        0xFFFFD166.toInt(),
                                        0xFF00E5FF.toInt(),
                                        0xFF00FF9D.toInt(),
                                        0xFFFF2E63.toInt()
                                    ).forEach { argb ->
                                        val selected = draftColorArgb == argb
                                        Box(
                                            modifier = Modifier
                                                .size(28.dp)
                                                .clip(CircleShape)
                                                .background(Color(argb))
                                                .border(
                                                    width = if (selected) 2.5.dp else 1.dp,
                                                    color = if (selected) Color.White else Color.White.copy(alpha = 0.3f),
                                                    shape = CircleShape
                                                )
                                                .clickable { draftColorArgb = argb }
                                        )
                                    }
                                }

                                FilterChip(
                                    selected = draftHasBg,
                                    onClick = { draftHasBg = !draftHasBg },
                                    label = { Text("Подложка", fontSize = 11.sp) }
                                )
                            }

                            // Position & Size row
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                EditorTextPosition.entries.forEach { pos ->
                                    val active = draftPosition == pos
                                    Surface(
                                        onClick = { draftPosition = pos },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (active) neon.primaryAccent.copy(alpha = 0.20f) else Color(0x66111C38),
                                        border = BorderStroke(
                                            1.dp,
                                            if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                                        ),
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(34.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Text(
                                                pos.label,
                                                fontSize = 11.sp,
                                                color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                                            )
                                        }
                                    }
                                }

                                listOf("S" to 0.9f, "M" to 1.15f, "L" to 1.45f).forEach { (lbl, scale) ->
                                    val active = kotlin.math.abs(draftScale - scale) < 0.05f
                                    Surface(
                                        onClick = { draftScale = scale },
                                        shape = RoundedCornerShape(10.dp),
                                        color = if (active) neon.secondaryAccent.copy(alpha = 0.20f) else Color(0x66111C38),
                                        border = BorderStroke(
                                            1.dp,
                                            if (active) neon.secondaryAccent else Color.White.copy(alpha = 0.14f)
                                        ),
                                        modifier = Modifier.size(width = 36.dp, height = 34.dp)
                                    ) {
                                        Box(contentAlignment = Alignment.Center) {
                                            Text(
                                                lbl,
                                                fontSize = 11.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (active) neon.secondaryAccent else NeonTokens.TextPrimary
                                            )
                                        }
                                    }
                                }
                            }

                            Button(
                                onClick = {
                                    if (draftText.isNotBlank()) {
                                        onAddTextOverlay(
                                            StudioTextOverlaySpec(
                                                id = "txt-${System.currentTimeMillis()}",
                                                text = draftText.trim(),
                                                colorArgb = draftColorArgb,
                                                hasBackground = draftHasBg,
                                                position = draftPosition,
                                                sizeScale = draftScale,
                                                startMs = 0L,
                                                endMs = totalDurationMs
                                            )
                                        )
                                        draftText = ""
                                    }
                                },
                                enabled = draftText.isNotBlank(),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(42.dp),
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = neon.primaryAccent,
                                    contentColor = Color(0xFF03141F)
                                )
                            ) {
                                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text("Добавить текст на видео", fontWeight = FontWeight.Bold)
                            }

                            project.textOverlays.forEach { ov ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0x660B152C))
                                        .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
                                        .padding(horizontal = 12.dp, vertical = 8.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(ov.text, fontSize = 13.sp, color = Color(ov.colorArgb), fontWeight = FontWeight.SemiBold)
                                        Text(
                                            "${ov.position.label} · ${formatEditorTime(ov.startMs)}–${formatEditorTime(ov.endMs)}",
                                            fontSize = 11.sp,
                                            color = NeonTokens.TextSecondary
                                        )
                                    }
                                    IconButton(onClick = { onRemoveTextOverlay(ov.id) }) {
                                        Icon(Icons.Rounded.DeleteOutline, contentDescription = "Удалить текст", tint = NeonTokens.Red)
                                    }
                                }
                            }
                        }

                        StudioPanelTab.STICKER -> {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "Логотип / водяной знак",
                                    style = MaterialTheme.typography.titleMedium,
                                    color = NeonTokens.TextPrimary
                                )
                                if (project.imageOverlay != null) {
                                    TextButton(
                                        onClick = { onUpdateProject { it.copy(imageOverlay = null) } }
                                    ) {
                                        Text("Убрать", color = NeonTokens.Red, fontSize = 12.sp)
                                    }
                                }
                            }

                            Button(
                                onClick = {
                                    phoneImageLauncher.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                    )
                                },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(42.dp),
                                shape = RoundedCornerShape(12.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = neon.primaryAccent,
                                    contentColor = Color(0xFF03141F)
                                )
                            ) {
                                Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(
                                    text = if (project.imageOverlay == null) {
                                        "Выбрать PNG / картинку"
                                    } else {
                                        "Заменить картинку"
                                    },
                                    fontWeight = FontWeight.Bold
                                )
                            }

                            project.imageOverlay?.let { imgSpec ->
                                Text(
                                    text = "Позиция на кадре",
                                    fontSize = 12.sp,
                                    color = NeonTokens.TextSecondary
                                )
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    itemsIndexed(EditorOverlayCorner.entries) { _, corner ->
                                        val active = imgSpec.corner == corner
                                        Surface(
                                            onClick = {
                                                onUpdateProject { proj ->
                                                    proj.copy(imageOverlay = imgSpec.copy(corner = corner))
                                                }
                                            },
                                            shape = RoundedCornerShape(10.dp),
                                            color = if (active) neon.primaryAccent.copy(alpha = 0.22f) else Color(0x66111C38),
                                            border = BorderStroke(
                                                1.dp,
                                                if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                                            )
                                        ) {
                                            Text(
                                                text = corner.label,
                                                fontSize = 11.sp,
                                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                color = if (active) neon.primaryAccent else NeonTokens.TextPrimary,
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp)
                                            )
                                        }
                                    }
                                }

                                Text(
                                    text = "Размер (${(imgSpec.sizeRatio * 100).toInt()}% от высоты)",
                                    fontSize = 12.sp,
                                    color = NeonTokens.TextSecondary
                                )
                                Slider(
                                    value = imgSpec.sizeRatio,
                                    onValueChange = { next ->
                                        onUpdateProject { proj ->
                                            proj.copy(imageOverlay = imgSpec.copy(sizeRatio = next))
                                        }
                                    },
                                    valueRange = 0.12f..0.48f,
                                    colors = SliderDefaults.colors(
                                        thumbColor = neon.primaryAccent,
                                        activeTrackColor = neon.primaryAccent
                                    )
                                )

                                Text(
                                    text = "Прозрачность (${(imgSpec.alpha * 100).toInt()}%)",
                                    fontSize = 12.sp,
                                    color = NeonTokens.TextSecondary
                                )
                                Slider(
                                    value = imgSpec.alpha,
                                    onValueChange = { next ->
                                        onUpdateProject { proj ->
                                            proj.copy(imageOverlay = imgSpec.copy(alpha = next))
                                        }
                                    },
                                    valueRange = 0.20f..1.0f,
                                    colors = SliderDefaults.colors(
                                        thumbColor = neon.secondaryAccent,
                                        activeTrackColor = neon.secondaryAccent
                                    )
                                )
                            } ?: Text(
                                text = "Добавьте PNG-логотип канала, стикер или водяной знак поверх всего ролика.",
                                fontSize = 12.sp,
                                color = NeonTokens.TextSecondary
                            )
                        }

                        StudioPanelTab.COLOR -> {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("Цветокоррекция и фильтры", style = MaterialTheme.typography.titleMedium, color = NeonTokens.TextPrimary)
                                TextButton(
                                    onClick = {
                                        onUpdateProject {
                                            it.copy(
                                                filterPreset = EditorFilterPreset.NONE,
                                                brightness = 0f,
                                                contrast = 0f,
                                                saturation = 0f
                                            )
                                        }
                                    }
                                ) {
                                    Text("Сброс", color = NeonTokens.Red, fontSize = 12.sp)
                                }
                            }

                            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                itemsIndexed(EditorFilterPreset.entries) { _, preset ->
                                    val active = project.filterPreset == preset
                                    Surface(
                                        onClick = { onUpdateProject { it.copy(filterPreset = preset) } },
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (active) neon.secondaryAccent.copy(alpha = 0.22f) else Color(0x66111C38),
                                        border = BorderStroke(
                                            1.dp,
                                            if (active) neon.secondaryAccent else Color.White.copy(alpha = 0.14f)
                                        )
                                    ) {
                                        Text(
                                            text = preset.label,
                                            fontSize = 12.sp,
                                            fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                            color = if (active) neon.secondaryAccent else NeonTokens.TextPrimary,
                                            modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                                        )
                                    }
                                }
                            }

                            Text("Яркость (${String.format(Locale.US, "%+.2f", project.brightness)})", fontSize = 12.sp, color = NeonTokens.TextSecondary)
                            Slider(
                                value = project.brightness,
                                onValueChange = { v -> onUpdateProject { it.copy(brightness = v) } },
                                valueRange = -0.35f..0.35f,
                                colors = SliderDefaults.colors(thumbColor = neon.primaryAccent, activeTrackColor = neon.primaryAccent)
                            )

                            Text("Контраст (${String.format(Locale.US, "%+.2f", project.contrast)})", fontSize = 12.sp, color = NeonTokens.TextSecondary)
                            Slider(
                                value = project.contrast,
                                onValueChange = { v -> onUpdateProject { it.copy(contrast = v) } },
                                valueRange = -0.35f..0.45f,
                                colors = SliderDefaults.colors(thumbColor = neon.secondaryAccent, activeTrackColor = neon.secondaryAccent)
                            )

                            Text("Насыщенность (${project.saturation.toInt()})", fontSize = 12.sp, color = NeonTokens.TextSecondary)
                            Slider(
                                value = project.saturation,
                                onValueChange = { v -> onUpdateProject { it.copy(saturation = v) } },
                                valueRange = -100f..60f,
                                colors = SliderDefaults.colors(thumbColor = Color(0xFFC084FC), activeTrackColor = Color(0xFFC084FC))
                            )
                        }

                        StudioPanelTab.FORMAT -> {
                            Text("Формат кадра (Соотношение сторон)", style = MaterialTheme.typography.titleMedium, color = NeonTokens.TextPrimary)
                            Text(
                                text = "Автоматическая обрезка кадра под Reels / Shorts, YouTube или квадрат",
                                fontSize = 12.sp,
                                color = NeonTokens.TextSecondary
                            )
                            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                EditorAspectRatio.entries.forEach { ratio ->
                                    val active = project.aspectRatio == ratio
                                    Surface(
                                        onClick = { onUpdateProject { it.copy(aspectRatio = ratio) } },
                                        shape = RoundedCornerShape(12.dp),
                                        color = if (active) neon.primaryAccent.copy(alpha = 0.18f) else Color(0x66111C38),
                                        border = BorderStroke(
                                            1.dp,
                                            if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                                        ),
                                        modifier = Modifier.fillMaxWidth()
                                    ) {
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .padding(horizontal = 14.dp, vertical = 12.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Text(
                                                text = ratio.label,
                                                fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                                color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                                            )
                                            RadioButton(
                                                selected = active,
                                                onClick = { onUpdateProject { it.copy(aspectRatio = ratio) } },
                                                colors = RadioButtonDefaults.colors(selectedColor = neon.primaryAccent)
                                            )
                                        }
                                    }
                                }
                            }
                        }

                        StudioPanelTab.AUDIO -> {
                            Text("Фоновая музыка и микс", style = MaterialTheme.typography.titleMedium, color = NeonTokens.TextPrimary)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                OutlinedButton(
                                    onClick = { showAudioPicker = true },
                                    enabled = audioFiles.isNotEmpty(),
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(42.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.55f)),
                                    colors = ButtonDefaults.outlinedButtonColors(contentColor = neon.secondaryAccent)
                                ) {
                                    Text("M4A из галереи", fontSize = 12.sp, maxLines = 1)
                                }
                                Button(
                                    onClick = { phoneAudioLauncher.launch("audio/*") },
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(42.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = neon.primaryAccent,
                                        contentColor = Color(0xFF03141F)
                                    )
                                ) {
                                    Text("Файл с телефона", fontSize = 12.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                                }
                            }

                            if (project.bgAudioUri != null) {
                                Text(
                                    text = "Громкость фоновой музыки (${(project.bgAudioVolume * 100).toInt()}%)",
                                    fontSize = 12.sp,
                                    color = neon.secondaryAccent
                                )
                                Slider(
                                    value = project.bgAudioVolume,
                                    onValueChange = { v -> onUpdateProject { it.copy(bgAudioVolume = v) } },
                                    valueRange = 0f..1f,
                                    colors = SliderDefaults.colors(
                                        thumbColor = neon.secondaryAccent,
                                        activeTrackColor = neon.secondaryAccent
                                    )
                                )
                            } else {
                                Text(
                                    text = "Выберите трек или вырезанный звук M4A — при экспорте музыка наложится поверх видео и зациклится по длительности.",
                                    fontSize = 12.sp,
                                    color = NeonTokens.TextSecondary
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // Gallery Video Picker Dialog
    if (showGalleryPicker) {
        AlertDialog(
            onDismissRequest = { showGalleryPicker = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Добавить видео из ClipVault") },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (videoFiles.isEmpty()) {
                        Text("В галерее пока нет скачанных видео.")
                    } else {
                        videoFiles.forEach { task ->
                            Surface(
                                onClick = {
                                    showGalleryPicker = false
                                    onAddGalleryClip(task)
                                },
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0x6612203E),
                                border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.35f)),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp),
                                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(width = 56.dp, height = 38.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFF060B18))
                                    ) {
                                        VideoThumbnailPreview(
                                            thumbnailUrl = task.thumbnailUrl,
                                            galleryUri = task.galleryUri,
                                            contentDescription = task.title,
                                            modifier = Modifier.fillMaxSize()
                                        )
                                    }
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            task.title,
                                            color = NeonTokens.TextPrimary,
                                            fontSize = 13.sp,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis
                                        )
                                        Text(
                                            "${task.platform.displayName} · ${task.quality.label}",
                                            color = NeonTokens.TextSecondary,
                                            fontSize = 11.sp
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showGalleryPicker = false }) {
                    Text("Закрыть", color = neon.primaryAccent)
                }
            }
        )
    }

    // Gallery M4A Audio Picker Dialog
    if (showAudioPicker) {
        AlertDialog(
            onDismissRequest = { showAudioPicker = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Выбрать звук M4A") },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    audioFiles.forEach { task ->
                        Surface(
                            onClick = {
                                showAudioPicker = false
                                task.galleryUri?.let { uri -> onSetBgAudioUri(uri, task.title) }
                            },
                            shape = RoundedCornerShape(12.dp),
                            color = Color(0x6612203E),
                            border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.40f)),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(Icons.Rounded.MusicNote, contentDescription = null, tint = neon.secondaryAccent)
                                Text(
                                    task.title,
                                    color = NeonTokens.TextPrimary,
                                    fontSize = 13.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showAudioPicker = false }) {
                    Text("Закрыть", color = neon.primaryAccent)
                }
            }
        )
    }

    // Export Quality Dialog
    if (showExportDialog) {
        AlertDialog(
            onDismissRequest = { showExportDialog = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Экспорт видео MP4") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = project.title,
                        onValueChange = { t -> onUpdateProject { it.copy(title = t) } },
                        label = { Text("Название файла") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    EditorExportQuality.entries.forEach { q ->
                        val active = project.exportQuality == q
                        Surface(
                            onClick = { onUpdateProject { it.copy(exportQuality = q) } },
                            shape = RoundedCornerShape(12.dp),
                            color = if (active) neon.primaryAccent.copy(alpha = 0.18f) else Color(0x5512203E),
                            border = BorderStroke(
                                1.dp,
                                if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                            ),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    q.label,
                                    color = if (active) neon.primaryAccent else NeonTokens.TextPrimary,
                                    fontSize = 13.sp
                                )
                                RadioButton(
                                    selected = active,
                                    onClick = { onUpdateProject { it.copy(exportQuality = q) } }
                                )
                            }
                        }
                    }
                    Text(
                        "Рендерится локально в SDR H.264 + AAC (совместимо с VK, Telegram, Reels) и сохраняется в Movies/ClipVault.",
                        fontSize = 11.sp,
                        color = NeonTokens.TextSecondary
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        showExportDialog = false
                        onExportProject()
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = neon.primaryAccent,
                        contentColor = Color(0xFF03141F)
                    )
                ) {
                    Text("Сохранить MP4", fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showExportDialog = false }) {
                    Text("Отмена", color = NeonTokens.TextSecondary)
                }
            }
        )
    }
}
