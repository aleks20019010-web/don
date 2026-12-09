package com.clipvault.app.ui.screens

import android.content.Intent
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.Compress
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentCut
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.clipvault.app.data.LocalMediaStats
import com.clipvault.app.data.MediaToolAction
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainUiState
import com.clipvault.app.ui.theme.LocalNeonPalette
import com.clipvault.app.ui.theme.NeonGlassCard
import com.clipvault.app.ui.theme.NeonTokens
import com.clipvault.app.ui.theme.ThemeSeed
import java.util.Locale

private fun formatDurationMs(ms: Long): String {
    val totalSec = (ms / 1000L).coerceAtLeast(0L)
    val m = totalSec / 60L
    val s = totalSec % 60L
    return String.format(Locale.US, "%02d:%02d", m, s)
}

@Composable
fun GalleryScreen(
    tasks: List<DownloadTaskUi>,
    organizeByPlatform: Boolean,
    modifier: Modifier = Modifier,
    onOpenPlayer: (DownloadTaskUi) -> Unit,
    onShareTask: (DownloadTaskUi) -> Unit = {},
    onOpenMediaTools: (DownloadTaskUi) -> Unit = {},
    onDeleteTask: (DownloadTaskUi) -> Unit = {}
) {
    val neon = LocalNeonPalette.current
    var deleteConfirmTask by remember { mutableStateOf<DownloadTaskUi?>(null) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "Галерея ClipVault",
                    style = MaterialTheme.typography.headlineMedium,
                    color = NeonTokens.TextPrimary
                )
                Box(
                    modifier = Modifier
                        .width(72.dp)
                        .height(3.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(
                            Brush.horizontalGradient(listOf(neon.secondaryAccent, neon.primaryAccent))
                        )
                )
                Text(
                    text = if (organizeByPlatform) {
                        "Папки на устройстве: Movies/ClipVault/<Площадка>"
                    } else {
                        "Путь на устройстве: Movies/ClipVault"
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = NeonTokens.TextSecondary
                )
            }
        }

        if (tasks.isEmpty()) {
            item {
                NeonGlassCard(
                    shape = RoundedCornerShape(20.dp),
                    borderColors = listOf(
                        neon.secondaryAccent.copy(alpha = 0.45f),
                        neon.primaryAccent.copy(alpha = 0.30f)
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Скачанные ролики появятся здесь: их можно смотреть, сжимать, обрезать, вырезать звук или сразу отправлять в мессенджеры.",
                        modifier = Modifier.padding(20.dp),
                        color = NeonTokens.TextSecondary
                    )
                }
            }
        }

        items(tasks, key = { it.id }) { item ->
            val isAudio = item.quality == VideoQuality.AUDIO_M4A
            NeonGlassCard(
                onClick = { onOpenPlayer(item) },
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.52f),
                    neon.primaryAccent.copy(alpha = 0.38f)
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(width = 84.dp, height = 56.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .border(
                                    width = 1.dp,
                                    color = neon.primaryAccent.copy(alpha = 0.35f),
                                    shape = RoundedCornerShape(12.dp)
                                )
                                .background(Color(0xFF0A1428)),
                            contentAlignment = Alignment.Center
                        ) {
                            if (isAudio) {
                                Icon(
                                    imageVector = Icons.Rounded.MusicNote,
                                    contentDescription = null,
                                    tint = neon.secondaryAccent,
                                    modifier = Modifier.size(26.dp)
                                )
                            } else {
                                VideoThumbnailPreview(
                                    thumbnailUrl = item.thumbnailUrl,
                                    galleryUri = item.galleryUri,
                                    contentDescription = item.title,
                                    modifier = Modifier.fillMaxSize()
                                )
                            }
                        }
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = item.title,
                                style = MaterialTheme.typography.titleMedium,
                                color = NeonTokens.TextPrimary,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(
                                text = "${item.platform.displayName} · ${item.quality.label}",
                                style = MaterialTheme.typography.bodyMedium,
                                color = NeonTokens.TextSecondary
                            )
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Surface(
                            onClick = { onOpenPlayer(item) },
                            shape = RoundedCornerShape(12.dp),
                            color = neon.secondaryAccent.copy(alpha = 0.16f),
                            border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.58f)),
                            modifier = Modifier
                                .weight(1f)
                                .height(38.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    Icons.Rounded.PlayArrow,
                                    contentDescription = "Смотреть",
                                    tint = neon.secondaryAccent,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    text = if (isAudio) "Слушать" else "Смотреть",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = neon.secondaryAccent
                                )
                            }
                        }

                        Surface(
                            onClick = { onShareTask(item) },
                            shape = RoundedCornerShape(12.dp),
                            color = neon.primaryAccent.copy(alpha = 0.14f),
                            border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.52f)),
                            modifier = Modifier.size(38.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    Icons.Rounded.Share,
                                    contentDescription = "Поделиться файлом",
                                    tint = neon.primaryAccent,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }

                        if (!isAudio) {
                            Surface(
                                onClick = { onOpenMediaTools(item) },
                                shape = RoundedCornerShape(12.dp),
                                color = Color(0x22A855F7),
                                border = BorderStroke(1.dp, Color(0x99C084FC)),
                                modifier = Modifier.size(38.dp)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    Icon(
                                        Icons.Rounded.AutoFixHigh,
                                        contentDescription = "Инструменты: сжать, обрезать, звук",
                                        tint = Color(0xFFD8B4FE),
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                        }

                        Surface(
                            onClick = { deleteConfirmTask = item },
                            shape = RoundedCornerShape(12.dp),
                            color = NeonTokens.Red.copy(alpha = 0.14f),
                            border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.55f)),
                            modifier = Modifier.size(38.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Icon(
                                    Icons.Rounded.DeleteOutline,
                                    contentDescription = "Удалить",
                                    tint = NeonTokens.Red,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    deleteConfirmTask?.let { target ->
        AlertDialog(
            onDismissRequest = { deleteConfirmTask = null },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Удалить файл?") },
            text = {
                Text("«${target.title}» будет удалено из приложения и из галереи устройства.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        deleteConfirmTask = null
                        onDeleteTask(target)
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NeonTokens.Red,
                        contentColor = Color.White
                    )
                ) {
                    Text("Удалить")
                }
            },
            dismissButton = {
                TextButton(onClick = { deleteConfirmTask = null }) {
                    Text("Отмена", color = NeonTokens.TextSecondary)
                }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InAppVideoPlayerSheet(
    task: DownloadTaskUi,
    onShareTask: (DownloadTaskUi) -> Unit = {},
    onOpenMediaTools: (DownloadTaskUi) -> Unit = {},
    onDeleteTask: (DownloadTaskUi) -> Unit = {},
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val neon = LocalNeonPalette.current
    var showDeleteConfirm by remember(task.id) { mutableStateOf(false) }
    val isAudio = task.quality == VideoQuality.AUDIO_M4A

    val exoPlayer = remember(task.galleryUri) {
        ExoPlayer.Builder(context).build().apply {
            task.galleryUri?.let { uri ->
                setMediaItem(MediaItem.fromUri(uri))
                prepare()
                playWhenReady = true
            }
        }
    }

    DisposableEffect(exoPlayer) {
        onDispose { exoPlayer.release() }
    }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = NeonTokens.GlassSheet,
        dragHandle = {
            Box(
                modifier = Modifier
                    .padding(vertical = 12.dp)
                    .width(42.dp)
                    .height(4.dp)
                    .clip(RoundedCornerShape(999.dp))
                    .background(
                        Brush.horizontalGradient(
                            listOf(neon.primaryAccent, neon.secondaryAccent, neon.dangerAccent)
                        )
                    )
            )
        }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            if (task.galleryUri != null) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(if (isAudio) 16f / 6f else 16f / 9f)
                        .clip(RoundedCornerShape(18.dp))
                        .border(
                            width = 1.dp,
                            brush = Brush.linearGradient(
                                listOf(
                                    neon.primaryAccent.copy(alpha = 0.65f),
                                    neon.dangerAccent.copy(alpha = 0.50f)
                                )
                            ),
                            shape = RoundedCornerShape(18.dp)
                        )
                ) {
                    AndroidView(
                        factory = { ctx ->
                            PlayerView(ctx).apply {
                                player = exoPlayer
                                useController = true
                            }
                        },
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = task.title,
                    style = MaterialTheme.typography.titleLarge,
                    color = NeonTokens.TextPrimary
                )
                Text(
                    text = "${task.platform.displayName} · ${task.quality.label}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = neon.primaryAccent
                )
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = { onShareTask(task) },
                    modifier = Modifier
                        .weight(1f)
                        .height(46.dp),
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = neon.primaryAccent,
                        contentColor = Color(0xFF03141F)
                    )
                ) {
                    Icon(Icons.Rounded.Share, contentDescription = null)
                    Spacer(Modifier.width(6.dp))
                    Text("Поделиться", fontWeight = FontWeight.Bold)
                }

                if (!isAudio) {
                    OutlinedButton(
                        onClick = { onOpenMediaTools(task) },
                        modifier = Modifier
                            .weight(1f)
                            .height(46.dp),
                        shape = RoundedCornerShape(14.dp),
                        border = BorderStroke(1.dp, Color(0x99C084FC)),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = Color(0x22A855F7),
                            contentColor = Color(0xFFE9D5FF)
                        )
                    ) {
                        Icon(Icons.Rounded.AutoFixHigh, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Сжать / Обрезка", fontWeight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
            }

            NeonGlassCard(
                shape = RoundedCornerShape(18.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.55f),
                    neon.primaryAccent.copy(alpha = 0.35f)
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = "Описание видео",
                        style = MaterialTheme.typography.labelLarge,
                        color = NeonTokens.TextSecondary
                    )
                    Text(
                        text = task.description.ifBlank { "Описание отсутствует" },
                        style = MaterialTheme.typography.bodyMedium,
                        color = NeonTokens.TextPrimary
                    )
                    Button(
                        onClick = {
                            clipboard.setText(AnnotatedString(task.description))
                            Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(46.dp),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = neon.secondaryAccent,
                            contentColor = Color(0xFF021C11)
                        )
                    ) {
                        Icon(Icons.Rounded.ContentCopy, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Скопировать описание", fontWeight = FontWeight.Bold)
                    }
                }
            }

            task.galleryUri?.let { uri ->
                OutlinedButton(
                    onClick = {
                        val mime = if (isAudio) "audio/mp4" else "video/mp4"
                        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
                            setDataAndType(uri, mime)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        context.startActivity(viewIntent)
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(46.dp),
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.60f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = neon.primaryAccent.copy(alpha = 0.12f),
                        contentColor = neon.primaryAccent
                    )
                ) {
                    Icon(Icons.Rounded.OpenInNew, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Открыть в системном плеере", fontWeight = FontWeight.SemiBold)
                }
            }

            OutlinedButton(
                onClick = { showDeleteConfirm = true },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(46.dp),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.65f)),
                colors = ButtonDefaults.outlinedButtonColors(
                    containerColor = NeonTokens.Red.copy(alpha = 0.14f),
                    contentColor = NeonTokens.Red
                )
            ) {
                Icon(Icons.Rounded.DeleteOutline, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Удалить из галереи", fontWeight = FontWeight.SemiBold)
            }
        }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Удалить файл?") },
            text = {
                Text("«${task.title}» будет удалено из приложения и из системной галереи.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        showDeleteConfirm = false
                        onDeleteTask(task)
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NeonTokens.Red,
                        contentColor = Color.White
                    )
                ) {
                    Text("Удалить")
                }
            },
            dismissButton = {
                TextButton(onClick = { showDeleteConfirm = false }) {
                    Text("Отмена", color = NeonTokens.TextSecondary)
                }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MediaToolsBottomSheet(
    task: DownloadTaskUi,
    stats: LocalMediaStats?,
    isProcessing: Boolean,
    progress: Float,
    statusLabel: String,
    onRunTool: (MediaToolAction, Long, Long) -> Unit,
    onDismiss: () -> Unit
) {
    val neon = LocalNeonPalette.current
    var selectedAction by remember(task.id) { mutableStateOf(MediaToolAction.COMPRESS_MESSENGER) }
    val totalMs = (stats?.durationMs ?: 0L).coerceAtLeast(1000L)
    var startMs by remember(task.id, totalMs) { mutableFloatStateOf(0f) }
    var endMs by remember(task.id, totalMs) { mutableFloatStateOf(totalMs.toFloat()) }

    ModalBottomSheet(
        onDismissRequest = { if (!isProcessing) onDismiss() },
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = NeonTokens.GlassSheet,
        dragHandle = {
            Box(
                modifier = Modifier
                    .padding(vertical = 12.dp)
                    .width(42.dp)
                    .height(4.dp)
                    .clip(RoundedCornerShape(999.dp))
                    .background(
                        Brush.horizontalGradient(
                            listOf(Color(0xFFC084FC), neon.primaryAccent, neon.secondaryAccent)
                        )
                    )
            )
        }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(
                    text = "Локальная обработка видео",
                    style = MaterialTheme.typography.titleLarge,
                    color = NeonTokens.TextPrimary
                )
                Text(
                    text = buildString {
                        append(task.title)
                        if (stats != null && stats.sizeMb > 0f) {
                            append(String.format(Locale.US, " · %.1f МБ", stats.sizeMb))
                        }
                        if (stats != null && stats.durationMs > 0L) {
                            append(" · ${formatDurationMs(stats.durationMs)}")
                        }
                    },
                    style = MaterialTheme.typography.bodyMedium,
                    color = NeonTokens.TextSecondary,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }

            MediaToolOptionCard(
                title = "Сжать для отправки (720p MP4)",
                subtitle = "Облегчает тяжёлое видео для быстрой пересылки в Telegram и мессенджеры",
                icon = Icons.Rounded.Compress,
                accent = neon.primaryAccent,
                selected = selectedAction == MediaToolAction.COMPRESS_MESSENGER,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.COMPRESS_MESSENGER }
            )

            MediaToolOptionCard(
                title = "Обрезать видео по краям",
                subtitle = "Сохраняет выбранный фрагмент ролика в новый файл без лишних секунд",
                icon = Icons.Rounded.ContentCut,
                accent = Color(0xFFC084FC),
                selected = selectedAction == MediaToolAction.TRIM,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.TRIM }
            )

            if (selectedAction == MediaToolAction.TRIM) {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(
                        Color(0x99C084FC),
                        neon.primaryAccent.copy(alpha = 0.45f)
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        val canTrim = (stats?.durationMs ?: 0L) >= 2000L
                        if (!canTrim) {
                            Text(
                                text = "Слишком короткий ролик для обрезки (меньше 2 секунд).",
                                style = MaterialTheme.typography.bodyMedium,
                                color = NeonTokens.TextSecondary
                            )
                        } else {
                            Text(
                                text = "Интервал: ${formatDurationMs(startMs.toLong())} — ${formatDurationMs(endMs.toLong())}",
                                style = MaterialTheme.typography.labelLarge,
                                color = Color(0xFFE9D5FF)
                            )
                            Text(
                                text = "Начало (${formatDurationMs(startMs.toLong())})",
                                fontSize = 12.sp,
                                color = NeonTokens.TextSecondary
                            )
                            Slider(
                                value = startMs,
                                onValueChange = { next ->
                                    startMs = next.coerceAtMost((endMs - 1000f).coerceAtLeast(0f))
                                },
                                valueRange = 0f..totalMs.toFloat(),
                                enabled = !isProcessing,
                                colors = SliderDefaults.colors(
                                    thumbColor = Color(0xFFC084FC),
                                    activeTrackColor = Color(0xFFC084FC)
                                )
                            )
                            Text(
                                text = "Конец (${formatDurationMs(endMs.toLong())})",
                                fontSize = 12.sp,
                                color = NeonTokens.TextSecondary
                            )
                            Slider(
                                value = endMs,
                                onValueChange = { next ->
                                    endMs = next.coerceAtLeast((startMs + 1000f).coerceAtMost(totalMs.toFloat()))
                                },
                                valueRange = 0f..totalMs.toFloat(),
                                enabled = !isProcessing,
                                colors = SliderDefaults.colors(
                                    thumbColor = neon.primaryAccent,
                                    activeTrackColor = neon.primaryAccent
                                )
                            )
                        }
                    }
                }
            }

            MediaToolOptionCard(
                title = "Вырезать только звук (M4A)",
                subtitle = "Сохраняет аудиодорожку в Music/ClipVault для музыки и подкастов",
                icon = Icons.Rounded.MusicNote,
                accent = neon.secondaryAccent,
                selected = selectedAction == MediaToolAction.EXTRACT_AUDIO,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.EXTRACT_AUDIO }
            )

            if (isProcessing) {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    val percent = (progress * 100).toInt().coerceIn(0, 100)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = statusLabel,
                            style = MaterialTheme.typography.labelLarge,
                            color = neon.primaryAccent
                        )
                        Text(
                            text = "$percent%",
                            style = MaterialTheme.typography.labelLarge,
                            color = neon.secondaryAccent
                        )
                    }
                    LinearProgressIndicator(
                        progress = { progress.coerceIn(0.03f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(999.dp)),
                        color = neon.primaryAccent,
                        trackColor = Color(0x661E2E4E)
                    )
                }
            }

            val trimInvalid = selectedAction == MediaToolAction.TRIM &&
                ((stats?.durationMs ?: 0L) < 2000L || endMs - startMs < 500f)

            Button(
                onClick = {
                    onRunTool(selectedAction, startMs.toLong(), endMs.toLong())
                },
                enabled = !isProcessing && !trimInvalid,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = neon.primaryAccent,
                    contentColor = Color(0xFF03141F)
                )
            ) {
                Text(
                    text = if (isProcessing) "Выполняется на устройстве..." else "Выполнить и сохранить копию",
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@Composable
private fun MediaToolOptionCard(
    title: String,
    subtitle: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    accent: Color,
    selected: Boolean,
    enabled: Boolean,
    onClick: () -> Unit
) {
    NeonGlassCard(
        onClick = if (enabled) onClick else null,
        shape = RoundedCornerShape(16.dp),
        borderColors = if (selected) {
            listOf(accent.copy(alpha = 0.90f), accent.copy(alpha = 0.45f))
        } else {
            listOf(Color.White.copy(alpha = 0.14f), Color.White.copy(alpha = 0.06f))
        },
        glassAlpha = if (selected) 0.86f else 0.60f
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Surface(
                shape = CircleShape,
                color = accent.copy(alpha = 0.16f),
                border = BorderStroke(1.dp, accent.copy(alpha = 0.55f)),
                modifier = Modifier.size(38.dp)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(icon, contentDescription = null, tint = accent, modifier = Modifier.size(20.dp))
                }
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleMedium,
                    color = if (selected) accent else NeonTokens.TextPrimary
                )
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodyMedium,
                    fontSize = 12.sp,
                    color = NeonTokens.TextSecondary
                )
            }
            RadioButton(
                selected = selected,
                onClick = if (enabled) onClick else null,
                colors = RadioButtonDefaults.colors(
                    selectedColor = accent,
                    unselectedColor = NeonTokens.TextSecondary
                )
            )
        }
    }
}

@Composable
fun SettingsScreen(
    state: MainUiState,
    modifier: Modifier = Modifier,
    onToggleAutoClipboard: (Boolean) -> Unit,
    onToggleOrganizeByPlatform: (Boolean) -> Unit,
    onSelectSeed: (ThemeSeed) -> Unit
) {
    val neon = LocalNeonPalette.current

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "Настройки и неон",
                    style = MaterialTheme.typography.headlineMedium,
                    color = NeonTokens.TextPrimary
                )
                Box(
                    modifier = Modifier
                        .width(72.dp)
                        .height(3.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(
                            Brush.horizontalGradient(listOf(neon.dangerAccent, neon.primaryAccent))
                        )
                )
            }
        }

        item {
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.50f),
                    neon.primaryAccent.copy(alpha = 0.40f)
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "Авто-перехват из буфера",
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary
                        )
                        Text(
                            "Предлагать скачивание при открытии приложения со ссылкой в буфере",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Switch(
                        checked = state.autoDetectClipboard,
                        onCheckedChange = onToggleAutoClipboard,
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color(0xFF021C11),
                            checkedTrackColor = neon.secondaryAccent,
                            uncheckedThumbColor = NeonTokens.TextSecondary,
                            uncheckedTrackColor = Color(0xFF1A2540)
                        )
                    )
                }
            }
        }

        item {
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.52f),
                    neon.secondaryAccent.copy(alpha = 0.36f)
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "Папки по площадкам",
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary
                        )
                        Text(
                            "Сортировать файлы по подпапкам: Movies/ClipVault/Instagram, TikTok, YouTube",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Switch(
                        checked = state.organizeByPlatform,
                        onCheckedChange = onToggleOrganizeByPlatform,
                        colors = SwitchDefaults.colors(
                            checkedThumbColor = Color(0xFF03141F),
                            checkedTrackColor = neon.primaryAccent,
                            uncheckedThumbColor = NeonTokens.TextSecondary,
                            uncheckedTrackColor = Color(0xFF1A2540)
                        )
                    )
                }
            }
        }

        item {
            Text(
                "Стекломорфизм и неоновые акценты",
                style = MaterialTheme.typography.titleMedium,
                color = NeonTokens.TextPrimary
            )
        }

        items(ThemeSeed.entries) { seed ->
            val selected = state.themeSeed == seed
            NeonGlassCard(
                onClick = { onSelectSeed(seed) },
                shape = RoundedCornerShape(16.dp),
                borderColors = if (selected) {
                    listOf(seed.accent.copy(alpha = 0.90f), seed.secondary.copy(alpha = 0.70f))
                } else {
                    listOf(Color.White.copy(alpha = 0.14f), Color.White.copy(alpha = 0.06f))
                },
                glassAlpha = if (selected) 0.85f else 0.62f
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier.weight(1f)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(14.dp)
                                .clip(CircleShape)
                                .background(
                                    Brush.linearGradient(
                                        listOf(seed.accent, seed.secondary, seed.tertiary)
                                    )
                                )
                        )
                        Text(
                            seed.label,
                            color = if (selected) seed.accent else NeonTokens.TextPrimary,
                            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal
                        )
                    }
                    RadioButton(
                        selected = selected,
                        onClick = { onSelectSeed(seed) },
                        colors = RadioButtonDefaults.colors(
                            selectedColor = seed.accent,
                            unselectedColor = NeonTokens.TextSecondary
                        )
                    )
                }
            }
        }
    }
}
