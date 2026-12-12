package com.clipvault.app.ui.screens

import android.content.Context
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import android.util.Size
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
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
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.FolderOpen
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.Pause
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.PlaylistPlay
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material.icons.rounded.Subtitles
import androidx.compose.material.icons.rounded.VideoLibrary
import androidx.compose.material.icons.rounded.WarningAmber
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import coil.request.ImageRequest
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoPlaylistInfo
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainUiState
import com.clipvault.app.ui.theme.LocalNeonPalette
import com.clipvault.app.ui.theme.NeonGlassCard
import com.clipvault.app.ui.theme.NeonTokens
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

@Composable
fun HomeScreen(
    state: MainUiState,
    modifier: Modifier = Modifier,
    onUrlChange: (String) -> Unit,
    onInspectClick: () -> Unit,
    onCheckClipboard: () -> Unit,
    onOpenPlayer: (DownloadTaskUi) -> Unit,
    onShareTask: (DownloadTaskUi) -> Unit = {},
    onRetryTask: (DownloadTaskUi) -> Unit = {},
    onDeleteTask: (DownloadTaskUi) -> Unit = {},
    onPauseDownload: (DownloadTaskUi) -> Unit = {},
    onResumeDownload: (DownloadTaskUi) -> Unit = {},
    onPauseAllDownloads: () -> Unit = {},
    onResumeAllDownloads: () -> Unit = {},
    onCancelDownload: (DownloadTaskUi) -> Unit = {},
    onCancelAllDownloads: () -> Unit = {}
) {
    val taskRows = remember(state.tasks) { state.tasks.chunked(3) }
    val neon = LocalNeonPalette.current
    var inspectedErrorTask by remember { mutableStateOf<DownloadTaskUi?>(null) }
    var deleteConfirmTask by remember { mutableStateOf<DownloadTaskUi?>(null) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        contentPadding = PaddingValues(vertical = 18.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "ClipVault",
                    style = MaterialTheme.typography.headlineMedium,
                    color = NeonTokens.TextPrimary
                )
                Box(
                    modifier = Modifier
                        .width(88.dp)
                        .height(3.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(
                            Brush.horizontalGradient(
                                listOf(neon.primaryAccent, neon.secondaryAccent, neon.dangerAccent)
                            )
                        )
                )
                Text(
                    text = "YouTube · Instagram · TikTok · VK · X · Rutube · Pinterest · Reddit · Twitch",
                    style = MaterialTheme.typography.bodyMedium,
                    color = NeonTokens.TextSecondary
                )
            }
        }

        item {
            NeonGlassCard(
                shape = RoundedCornerShape(24.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.65f),
                    neon.secondaryAccent.copy(alpha = 0.42f),
                    neon.dangerAccent.copy(alpha = 0.50f)
                ),
                glassAlpha = 0.74f,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    OutlinedTextField(
                        value = state.inputUrl,
                        onValueChange = onUrlChange,
                        modifier = Modifier.fillMaxWidth(),
                        minLines = 1,
                        maxLines = 4,
                        shape = RoundedCornerShape(16.dp),
                        placeholder = {
                            Text(
                                "Вставьте ссылку, плейлист YouTube/VK или список URL...",
                                color = NeonTokens.TextSecondary.copy(alpha = 0.72f)
                            )
                        },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = NeonTokens.GlassField,
                            unfocusedContainerColor = NeonTokens.GlassField,
                            focusedBorderColor = neon.primaryAccent,
                            unfocusedBorderColor = neon.primaryAccent.copy(alpha = 0.30f),
                            focusedTextColor = NeonTokens.TextPrimary,
                            unfocusedTextColor = NeonTokens.TextPrimary,
                            cursorColor = neon.primaryAccent
                        )
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        OutlinedButton(
                            onClick = onCheckClipboard,
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp),
                            shape = RoundedCornerShape(14.dp),
                            border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.70f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = neon.secondaryAccent.copy(alpha = 0.14f),
                                contentColor = neon.secondaryAccent
                            )
                        ) {
                            Icon(Icons.Rounded.ContentPaste, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Из буфера", fontWeight = FontWeight.SemiBold)
                        }

                        Button(
                            onClick = onInspectClick,
                            enabled = state.inputUrl.isNotBlank(),
                            modifier = Modifier
                                .weight(1f)
                                .height(46.dp),
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = neon.primaryAccent,
                                contentColor = Color(0xFF03141F),
                                disabledContainerColor = Color(0x55182744),
                                disabledContentColor = NeonTokens.TextSecondary.copy(alpha = 0.55f)
                            )
                        ) {
                            Icon(Icons.Rounded.Download, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Скачать", fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }

        if (state.tasks.isNotEmpty()) {
            val runningCount = state.tasks.count { !it.isCompleted && !it.isPaused && it.error == null }
            val pausedCount = state.tasks.count { !it.isCompleted && it.isPaused && it.error == null }
            val incompleteCount = runningCount + pausedCount
            item {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Активные и недавние загрузки",
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary
                        )
                        Text(
                            text = "${state.tasks.size}",
                            style = MaterialTheme.typography.labelLarge,
                            color = neon.primaryAccent
                        )
                    }

                    if (incompleteCount > 0) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            if (runningCount > 0) {
                                OutlinedButton(
                                    onClick = onPauseAllDownloads,
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(34.dp),
                                    shape = RoundedCornerShape(10.dp),
                                    border = BorderStroke(1.dp, Color(0xFFFFD166).copy(alpha = 0.60f)),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                                ) {
                                    Icon(
                                        Icons.Rounded.Pause,
                                        contentDescription = null,
                                        tint = Color(0xFFFFD166),
                                        modifier = Modifier.size(14.dp)
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Text(
                                        "Пауза ($runningCount)",
                                        fontSize = 11.sp,
                                        color = Color(0xFFFFD166),
                                        maxLines = 1
                                    )
                                }
                            }
                            if (pausedCount > 0) {
                                OutlinedButton(
                                    onClick = onResumeAllDownloads,
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(34.dp),
                                    shape = RoundedCornerShape(10.dp),
                                    border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.65f)),
                                    contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                                ) {
                                    Icon(
                                        Icons.Rounded.PlayArrow,
                                        contentDescription = null,
                                        tint = neon.secondaryAccent,
                                        modifier = Modifier.size(14.dp)
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Text(
                                        "Продолжить ($pausedCount)",
                                        fontSize = 11.sp,
                                        color = neon.secondaryAccent,
                                        maxLines = 1
                                    )
                                }
                            }
                            OutlinedButton(
                                onClick = onCancelAllDownloads,
                                modifier = Modifier
                                    .weight(1f)
                                    .height(34.dp),
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.60f)),
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 0.dp)
                            ) {
                                Icon(
                                    Icons.Rounded.Close,
                                    contentDescription = null,
                                    tint = NeonTokens.Red,
                                    modifier = Modifier.size(14.dp)
                                )
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    "Отменить всё ($incompleteCount)",
                                    fontSize = 11.sp,
                                    color = NeonTokens.Red,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }

            items(
                items = taskRows,
                key = { row -> row.joinToString("_") { it.id } }
            ) { rowTasks ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    rowTasks.forEach { task ->
                        DownloadGridCard(
                            task = task,
                            modifier = Modifier.weight(1f),
                            onOpenPlayer = onOpenPlayer,
                            onShareTask = onShareTask,
                            onShowError = { inspectedErrorTask = it },
                            onPauseDownload = onPauseDownload,
                            onResumeDownload = onResumeDownload,
                            onCancelDownload = onCancelDownload,
                            onRequestDelete = { target ->
                                if (target.isCompleted) {
                                    deleteConfirmTask = target
                                } else {
                                    onDeleteTask(target)
                                }
                            }
                        )
                    }
                    repeat(3 - rowTasks.size) {
                        Spacer(modifier = Modifier.weight(1f))
                    }
                }
            }
        }
    }

    inspectedErrorTask?.let { failedTask ->
        AlertDialog(
            onDismissRequest = { inspectedErrorTask = null },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Причина сбоя загрузки") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = failedTask.title,
                        style = MaterialTheme.typography.titleMedium,
                        color = NeonTokens.TextPrimary
                    )
                    Text(
                        text = failedTask.error ?: "Неизвестная ошибка",
                        style = MaterialTheme.typography.bodyMedium,
                        color = NeonTokens.Red
                    )
                }
            },
            confirmButton = {
                if (failedTask.sourceLink != null) {
                    Button(
                        onClick = {
                            inspectedErrorTask = null
                            onRetryTask(failedTask)
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = neon.primaryAccent,
                            contentColor = Color(0xFF03141F)
                        )
                    ) {
                        Icon(Icons.Rounded.Refresh, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Повторить")
                    }
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        inspectedErrorTask = null
                        onDeleteTask(failedTask)
                    }
                ) {
                    Text("Удалить", color = NeonTokens.Red)
                }
            }
        )
    }

    deleteConfirmTask?.let { target ->
        AlertDialog(
            onDismissRequest = { deleteConfirmTask = null },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Удалить видео?") },
            text = {
                Text(
                    text = "«${target.title}» будет удалено из приложения и из галереи устройства.",
                    style = MaterialTheme.typography.bodyMedium
                )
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

@Composable
private fun DownloadGridCard(
    task: DownloadTaskUi,
    modifier: Modifier = Modifier,
    onOpenPlayer: (DownloadTaskUi) -> Unit,
    onShareTask: (DownloadTaskUi) -> Unit,
    onShowError: (DownloadTaskUi) -> Unit,
    onPauseDownload: (DownloadTaskUi) -> Unit,
    onResumeDownload: (DownloadTaskUi) -> Unit,
    onCancelDownload: (DownloadTaskUi) -> Unit,
    onRequestDelete: (DownloadTaskUi) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    val neon = LocalNeonPalette.current
    val percent = (task.progress * 100).toInt().coerceIn(0, 100)

    val cardBorderColors = when {
        task.error != null -> listOf(
            NeonTokens.Red.copy(alpha = 0.80f),
            NeonTokens.Red.copy(alpha = 0.45f)
        )
        task.isPaused -> listOf(
            Color(0xFFFFD166).copy(alpha = 0.78f),
            Color(0xFFFF9F1C).copy(alpha = 0.45f)
        )
        task.isCompleted -> listOf(
            neon.secondaryAccent.copy(alpha = 0.58f),
            neon.primaryAccent.copy(alpha = 0.34f)
        )
        else -> listOf(
            neon.primaryAccent.copy(alpha = 0.78f),
            neon.secondaryAccent.copy(alpha = 0.52f)
        )
    }

    val platformAccent = when (task.platform) {
        VideoPlatform.YOUTUBE -> NeonTokens.Red
        VideoPlatform.INSTAGRAM -> Color(0xFFFF4D88)
        VideoPlatform.RUTUBE -> NeonTokens.Cyan
        VideoPlatform.TIKTOK -> Color(0xFF00F2EA)
        VideoPlatform.VK -> Color(0xFF4C8DFF)
        VideoPlatform.X -> Color(0xFFE2E8F0)
        VideoPlatform.PINTEREST -> Color(0xFFE60023)
        VideoPlatform.REDDIT -> Color(0xFFFF4500)
        VideoPlatform.TWITCH -> Color(0xFF9146FF)
    }

    NeonGlassCard(
        onClick = {
            when {
                task.isCompleted -> onOpenPlayer(task)
                task.error != null -> onShowError(task)
                task.isPaused -> onResumeDownload(task)
            }
        },
        shape = RoundedCornerShape(16.dp),
        borderColors = cardBorderColors,
        glassAlpha = 0.76f,
        modifier = modifier
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(4f / 3f)
                .clip(RoundedCornerShape(topStart = 16.dp, topEnd = 16.dp))
                .background(Color(0xFF091225)),
            contentAlignment = Alignment.Center
        ) {
            VideoThumbnailPreview(
                thumbnailUrl = task.thumbnailUrl,
                galleryUri = task.galleryUri,
                contentDescription = task.title,
                modifier = Modifier.fillMaxSize()
            )

            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color.Transparent,
                                Color(0xCC040814)
                            )
                        )
                    )
            )

            if (!task.isCompleted && task.error == null) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0x8A050A18)),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = if (task.isPaused) "$percent% · Пауза" else "$percent%",
                        color = if (task.isPaused) Color(0xFFFFD166) else neon.primaryAccent,
                        fontSize = if (task.isPaused) 11.sp else 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            } else if (task.error != null) {
                Surface(
                    shape = CircleShape,
                    color = Color(0xCC240915),
                    border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.85f)),
                    modifier = Modifier.size(32.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Rounded.ErrorOutline,
                            contentDescription = "Ошибка",
                            tint = NeonTokens.Red,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            } else if (task.isCompleted) {
                Surface(
                    shape = CircleShape,
                    color = Color(0xB3091226),
                    border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.72f)),
                    modifier = Modifier.size(32.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Rounded.PlayArrow,
                            contentDescription = "Смотреть",
                            tint = NeonTokens.TextPrimary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }

            if (task.isCompleted || task.error != null) {
                Surface(
                    onClick = { onRequestDelete(task) },
                    shape = CircleShape,
                    color = Color(0xBA091022),
                    border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.55f)),
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(5.dp)
                        .size(24.dp)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = Icons.Rounded.DeleteOutline,
                            contentDescription = "Удалить",
                            tint = NeonTokens.Red,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }
            } else {
                Row(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(5.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        onClick = {
                            if (task.isPaused) onResumeDownload(task) else onPauseDownload(task)
                        },
                        shape = CircleShape,
                        color = Color(0xBA091022),
                        border = BorderStroke(
                            1.dp,
                            if (task.isPaused) neon.secondaryAccent.copy(alpha = 0.75f) else Color(0xFFFFD166).copy(alpha = 0.72f)
                        ),
                        modifier = Modifier.size(24.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (task.isPaused) Icons.Rounded.PlayArrow else Icons.Rounded.Pause,
                                contentDescription = if (task.isPaused) "Возобновить" else "Пауза",
                                tint = if (task.isPaused) neon.secondaryAccent else Color(0xFFFFD166),
                                modifier = Modifier.size(13.dp)
                            )
                        }
                    }
                    Surface(
                        onClick = { onCancelDownload(task) },
                        shape = CircleShape,
                        color = Color(0xBA091022),
                        border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.65f)),
                        modifier = Modifier.size(24.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Rounded.Close,
                                contentDescription = "Отменить",
                                tint = NeonTokens.Red,
                                modifier = Modifier.size(13.dp)
                            )
                        }
                    }
                }
            }

            Row(
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(horizontal = 7.dp, vertical = 5.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(6.dp)
                        .clip(CircleShape)
                        .background(platformAccent)
                )
                Text(
                    text = task.platform.displayName,
                    color = Color.White.copy(alpha = 0.94f),
                    fontSize = 10.sp,
                    fontWeight = FontWeight.SemiBold,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Text(
                text = task.title,
                style = MaterialTheme.typography.bodySmall,
                fontWeight = FontWeight.Medium,
                lineHeight = 14.sp,
                maxLines = 2,
                minLines = 2,
                overflow = TextOverflow.Ellipsis,
                color = NeonTokens.TextPrimary
            )

            if (!task.isCompleted && task.error == null) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(5.dp)
                        .clip(RoundedCornerShape(999.dp))
                        .background(Color(0x661E2E4E))
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxHeight()
                            .fillMaxWidth(task.progress.coerceIn(0.06f, 1f))
                            .clip(RoundedCornerShape(999.dp))
                            .background(
                                Brush.horizontalGradient(
                                    if (task.isPaused) {
                                        listOf(Color(0xFFFFD166), Color(0xFFFF9F1C))
                                    } else {
                                        listOf(neon.primaryAccent, neon.secondaryAccent)
                                    }
                                )
                            )
                    )
                }
                Text(
                    text = if (task.isPaused) "Пауза" else task.speedText.ifEmpty { task.stageLabel },
                    fontSize = 10.sp,
                    lineHeight = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    color = if (task.isPaused) Color(0xFFFFD166) else neon.primaryAccent
                )
            } else if (task.isCompleted) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Surface(
                        onClick = { onOpenPlayer(task) },
                        shape = RoundedCornerShape(9.dp),
                        color = neon.primaryAccent.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f)),
                        modifier = Modifier
                            .weight(1f)
                            .height(28.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Rounded.PlayArrow,
                                contentDescription = "Смотреть",
                                tint = neon.primaryAccent,
                                modifier = Modifier.size(15.dp)
                            )
                        }
                    }
                    Surface(
                        onClick = { onShareTask(task) },
                        shape = RoundedCornerShape(9.dp),
                        color = Color(0x22FFFFFF),
                        border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.42f)),
                        modifier = Modifier.size(28.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Rounded.Share,
                                contentDescription = "Поделиться",
                                tint = NeonTokens.TextPrimary,
                                modifier = Modifier.size(13.dp)
                            )
                        }
                    }
                    Surface(
                        onClick = {
                            clipboard.setText(AnnotatedString(task.description))
                            Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                        },
                        shape = RoundedCornerShape(9.dp),
                        color = neon.secondaryAccent.copy(alpha = 0.14f),
                        border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.52f)),
                        modifier = Modifier.size(28.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = Icons.Rounded.ContentCopy,
                                contentDescription = "Копировать описание",
                                tint = neon.secondaryAccent,
                                modifier = Modifier.size(13.dp)
                            )
                        }
                    }
                }
            } else if (task.error != null) {
                Text(
                    text = task.error,
                    fontSize = 10.sp,
                    lineHeight = 12.sp,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    color = NeonTokens.Red
                )
            }
        }
    }
}

@Composable
fun VideoThumbnailPreview(
    thumbnailUrl: String?,
    galleryUri: Uri?,
    contentDescription: String?,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var remoteError by remember(thumbnailUrl) { mutableStateOf(false) }
    var localFrame by remember(galleryUri, thumbnailUrl) { mutableStateOf<Bitmap?>(null) }

    LaunchedEffect(galleryUri, thumbnailUrl, remoteError) {
        if (galleryUri != null && (thumbnailUrl.isNullOrBlank() || remoteError)) {
            localFrame = loadVideoFrameBitmap(context, galleryUri)
        }
    }

    Box(modifier = modifier, contentAlignment = Alignment.Center) {
        Icon(
            imageVector = Icons.Rounded.VideoLibrary,
            contentDescription = null,
            tint = NeonTokens.Cyan.copy(alpha = 0.38f),
            modifier = Modifier.size(24.dp)
        )

        if (!thumbnailUrl.isNullOrBlank() && !remoteError) {
            AsyncImage(
                model = ImageRequest.Builder(context)
                    .data(thumbnailUrl)
                    .crossfade(true)
                    .build(),
                contentDescription = contentDescription,
                contentScale = ContentScale.Crop,
                onError = { remoteError = true },
                modifier = Modifier.fillMaxSize()
            )
        } else if (localFrame != null) {
            Image(
                bitmap = localFrame!!.asImageBitmap(),
                contentDescription = contentDescription,
                contentScale = ContentScale.Crop,
                modifier = Modifier.fillMaxSize()
            )
        }
    }
}

private suspend fun loadVideoFrameBitmap(context: Context, uri: Uri): Bitmap? =
    withContext(Dispatchers.IO) {
        runCatching {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                context.contentResolver.loadThumbnail(uri, Size(480, 360), null)
            } else {
                val retriever = MediaMetadataRetriever()
                try {
                    retriever.setDataSource(context, uri)
                    retriever.getFrameAtTime(500_000L, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
                } finally {
                    retriever.release()
                }
            }
        }.getOrNull()
    }

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ClipboardPromptSheet(
    link: DetectedVideoLink,
    metadata: VideoMetadata?,
    isLoading: Boolean,
    isSavingExtraAsset: Boolean = false,
    duplicateTask: DownloadTaskUi?,
    selectedQuality: VideoQuality,
    onSelectQuality: (VideoQuality) -> Unit,
    onOpenExisting: (DownloadTaskUi) -> Unit,
    onSaveCover: () -> Unit = {},
    onSaveSubtitles: () -> Unit = {},
    onInspectPlaylist: ((DetectedVideoLink) -> Unit)? = null,
    onConfirmDownload: () -> Unit,
    onDismiss: () -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    val neon = LocalNeonPalette.current
    var showDuplicateConfirm by remember(link.canonicalUrl) { mutableStateOf(false) }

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
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Text(
                text = "Найдена ссылка в буфере обмена",
                style = MaterialTheme.typography.titleLarge,
                color = NeonTokens.TextPrimary
            )

            if (duplicateTask != null) {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(
                        NeonTokens.Red.copy(alpha = 0.85f),
                        Color(0xFFFFB703).copy(alpha = 0.70f)
                    ),
                    glassAlpha = 0.88f
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.WarningAmber,
                            contentDescription = null,
                            tint = Color(0xFFFFB703),
                            modifier = Modifier.size(20.dp)
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = if (duplicateTask.isCompleted) {
                                    "Это видео уже скачано (${duplicateTask.quality.label})"
                                } else {
                                    "Это видео уже загружается сейчас"
                                },
                                style = MaterialTheme.typography.labelLarge,
                                color = Color(0xFFFFD166)
                            )
                            Text(
                                text = if (duplicateTask.isCompleted) {
                                    "Вы можете сразу открыть его или скачать повторно"
                                } else {
                                    "Дождитесь окончания текущей загрузки"
                                },
                                fontSize = 12.sp,
                                color = NeonTokens.TextSecondary
                            )
                        }
                        if (duplicateTask.isCompleted) {
                            TextButton(
                                onClick = { onOpenExisting(duplicateTask) },
                                colors = ButtonDefaults.textButtonColors(
                                    contentColor = neon.secondaryAccent
                                )
                            ) {
                                Text("Открыть", fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            NeonGlassCard(
                shape = RoundedCornerShape(18.dp),
                borderColors = listOf(
                    neon.primaryAccent.copy(alpha = 0.55f),
                    neon.dangerAccent.copy(alpha = 0.45f)
                )
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(width = 96.dp, height = 60.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .border(
                                width = 1.dp,
                                color = neon.primaryAccent.copy(alpha = 0.45f),
                                shape = RoundedCornerShape(12.dp)
                            )
                            .background(Color(0xFF0A1428))
                    ) {
                        VideoThumbnailPreview(
                            thumbnailUrl = metadata?.thumbnailUrl,
                            galleryUri = null,
                            contentDescription = metadata?.title,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isLoading) "Получение метаданных..." else (metadata?.title ?: link.canonicalUrl),
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "${link.platform.displayName} · ${metadata?.author ?: link.videoId}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary
                        )
                    }
                }
            }

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedButton(
                    onClick = onSaveCover,
                    enabled = !isLoading && !isSavingExtraAsset,
                    modifier = Modifier
                        .weight(1f)
                        .height(40.dp),
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.50f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = neon.primaryAccent.copy(alpha = 0.10f),
                        contentColor = neon.primaryAccent
                    ),
                    contentPadding = PaddingValues(horizontal = 10.dp)
                ) {
                    Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Обложка JPG", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                }

                OutlinedButton(
                    onClick = onSaveSubtitles,
                    enabled = !isLoading && !isSavingExtraAsset,
                    modifier = Modifier
                        .weight(1f)
                        .height(40.dp),
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.50f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = neon.secondaryAccent.copy(alpha = 0.10f),
                        contentColor = neon.secondaryAccent
                    ),
                    contentPadding = PaddingValues(horizontal = 10.dp)
                ) {
                    Icon(Icons.Rounded.Subtitles, contentDescription = null, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("Субтитры SRT", fontSize = 12.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                }
            }

            if (link.playlistId != null &&
                link.playlistUrl != null &&
                onInspectPlaylist != null
            ) {
                val plAccent = if (link.platform == VideoPlatform.VK) Color(0xFF4C8DFF) else NeonTokens.Red
                val plText = if (link.platform == VideoPlatform.VK) Color(0xFF93C5FD) else Color(0xFFFF8FA3)
                OutlinedButton(
                    onClick = { onInspectPlaylist(link) },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(42.dp),
                    shape = RoundedCornerShape(12.dp),
                    border = BorderStroke(1.dp, plAccent.copy(alpha = 0.65f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = plAccent.copy(alpha = 0.14f),
                        contentColor = plText
                    )
                ) {
                    Icon(Icons.Rounded.PlaylistPlay, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Открыть весь плейлист ${link.platform.displayName}", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }

            metadata?.description?.takeIf { it.isNotBlank() }?.let { desc ->
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(
                        neon.secondaryAccent.copy(alpha = 0.48f),
                        neon.primaryAccent.copy(alpha = 0.25f)
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Описание ролика",
                                style = MaterialTheme.typography.labelLarge,
                                color = NeonTokens.TextSecondary
                            )
                            TextButton(
                                onClick = {
                                    clipboard.setText(AnnotatedString(desc))
                                    Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                                },
                                colors = ButtonDefaults.textButtonColors(contentColor = neon.secondaryAccent)
                            ) {
                                Text("Копировать", fontWeight = FontWeight.SemiBold)
                            }
                        }
                        Text(
                            text = desc,
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary,
                            maxLines = 3,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(
                    text = "Качество сохранения",
                    style = MaterialTheme.typography.labelLarge,
                    color = NeonTokens.TextSecondary
                )
                VideoQuality.entries.forEach { quality ->
                    val active = quality == selectedQuality
                    NeonGlassCard(
                        onClick = { onSelectQuality(quality) },
                        shape = RoundedCornerShape(14.dp),
                        borderColors = if (active) {
                            listOf(neon.primaryAccent.copy(alpha = 0.90f), neon.secondaryAccent.copy(alpha = 0.65f))
                        } else {
                            listOf(Color.White.copy(alpha = 0.14f), Color.White.copy(alpha = 0.08f))
                        },
                        glassAlpha = if (active) 0.85f else 0.56f
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = quality.label,
                                color = if (active) neon.primaryAccent else NeonTokens.TextPrimary,
                                fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal
                            )
                            RadioButton(
                                selected = active,
                                onClick = { onSelectQuality(quality) },
                                colors = RadioButtonDefaults.colors(
                                    selectedColor = neon.primaryAccent,
                                    unselectedColor = NeonTokens.TextSecondary
                                )
                            )
                        }
                    }
                }
            }

            Button(
                onClick = {
                    if (duplicateTask != null) {
                        showDuplicateConfirm = true
                    } else {
                        onConfirmDownload()
                    }
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = if (duplicateTask != null) NeonTokens.Red else neon.primaryAccent,
                    contentColor = if (duplicateTask != null) Color.White else Color(0xFF03141F)
                )
            ) {
                Text(
                    text = if (duplicateTask != null) "Скачать повторно" else "Скачать в галерею",
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }

    if (showDuplicateConfirm && duplicateTask != null) {
        AlertDialog(
            onDismissRequest = { showDuplicateConfirm = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Повторная загрузка") },
            text = {
                Text(
                    text = if (duplicateTask.isCompleted) {
                        "Видео «${duplicateTask.title}» уже есть в галерее (${duplicateTask.quality.label}). Всё равно скачать ещё одну копию?"
                    } else {
                        "Видео «${duplicateTask.title}» уже загружается прямо сейчас. Запустить ещё одну загрузку?"
                    }
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showDuplicateConfirm = false
                        onConfirmDownload()
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NeonTokens.Red,
                        contentColor = Color.White
                    )
                ) {
                    Text("Скачать ещё раз")
                }
            },
            dismissButton = {
                TextButton(
                    onClick = {
                        showDuplicateConfirm = false
                        if (duplicateTask.isCompleted) {
                            onOpenExisting(duplicateTask)
                        } else {
                            onDismiss()
                        }
                    }
                ) {
                    Text(
                        text = if (duplicateTask.isCompleted) "Открыть готовое" else "Отмена",
                        color = neon.primaryAccent
                    )
                }
            }
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BatchQueueBottomSheet(
    links: List<DetectedVideoLink>,
    duplicateUrls: Set<String>,
    selectedQuality: VideoQuality,
    onSelectQuality: (VideoQuality) -> Unit,
    onRemoveLink: (String) -> Unit,
    onStartBatch: (skipDuplicates: Boolean) -> Unit,
    onDismiss: () -> Unit
) {
    val neon = LocalNeonPalette.current
    var skipDuplicates by remember(links) { mutableStateOf(true) }
    val targetCount = if (skipDuplicates) {
        links.count { it.canonicalUrl !in duplicateUrls }
    } else {
        links.size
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
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = "Пакетная загрузка (${links.size})",
                        style = MaterialTheme.typography.titleLarge,
                        color = NeonTokens.TextPrimary
                    )
                    Text(
                        text = "Очередь скачивается по 2 ролика одновременно",
                        style = MaterialTheme.typography.bodySmall,
                        color = NeonTokens.TextSecondary
                    )
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = "Закрыть", tint = NeonTokens.TextSecondary)
                }
            }

            if (duplicateUrls.isNotEmpty()) {
                NeonGlassCard(
                    shape = RoundedCornerShape(14.dp),
                    borderColors = listOf(
                        Color(0xFFFFB703).copy(alpha = 0.72f),
                        neon.primaryAccent.copy(alpha = 0.35f)
                    )
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Найдены дубликаты: ${duplicateUrls.size}",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = Color(0xFFFFD166)
                            )
                            Text(
                                text = "Пропускать ролики, которые уже есть в галерее",
                                fontSize = 11.sp,
                                color = NeonTokens.TextSecondary
                            )
                        }
                        Switch(
                            checked = skipDuplicates,
                            onCheckedChange = { skipDuplicates = it }
                        )
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                links.forEachIndexed { index, link ->
                    val isDupe = link.canonicalUrl in duplicateUrls
                    NeonGlassCard(
                        shape = RoundedCornerShape(14.dp),
                        borderColors = if (isDupe) {
                            listOf(Color(0x88FFB703), Color(0x44FF2E63))
                        } else {
                            listOf(neon.primaryAccent.copy(alpha = 0.42f), Color.White.copy(alpha = 0.10f))
                        }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${index + 1}.",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = neon.primaryAccent
                            )
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = link.platform.displayName,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold,
                                        color = NeonTokens.TextPrimary
                                    )
                                    if (isDupe) {
                                        Text(
                                            text = if (skipDuplicates) "пропустится" else "повторно",
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.SemiBold,
                                            color = Color(0xFFFFD166)
                                        )
                                    }
                                }
                                Text(
                                    text = link.canonicalUrl,
                                    fontSize = 11.sp,
                                    color = NeonTokens.TextSecondary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                            IconButton(
                                onClick = { onRemoveLink(link.canonicalUrl) },
                                modifier = Modifier.size(28.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Убрать из списка",
                                    tint = NeonTokens.Red,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "Качество для всей очереди",
                    style = MaterialTheme.typography.labelLarge,
                    color = NeonTokens.TextSecondary
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    VideoQuality.entries.forEach { q ->
                        val active = q == selectedQuality
                        Surface(
                            onClick = { onSelectQuality(q) },
                            shape = RoundedCornerShape(10.dp),
                            color = if (active) neon.primaryAccent.copy(alpha = 0.22f) else Color(0x66111C38),
                            border = BorderStroke(
                                1.dp,
                                if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .height(38.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = when (q) {
                                        VideoQuality.UHD_4K -> "4K"
                                        VideoQuality.FHD_1080 -> "1080p"
                                        VideoQuality.HD_720 -> "720p"
                                        VideoQuality.AUDIO_M4A -> "M4A"
                                    },
                                    fontSize = 12.sp,
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                    color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                                )
                            }
                        }
                    }
                }
            }

            Button(
                onClick = { onStartBatch(skipDuplicates) },
                enabled = targetCount > 0,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(50.dp),
                shape = RoundedCornerShape(16.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = neon.primaryAccent,
                    contentColor = Color(0xFF03141F)
                )
            ) {
                Icon(Icons.Rounded.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (targetCount > 0) "Скачать все ($targetCount)" else "Нет новых ссылок",
                    fontWeight = FontWeight.Bold
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PlaylistBottomSheet(
    playlistLink: DetectedVideoLink?,
    playlistInfo: VideoPlaylistInfo?,
    isLoading: Boolean,
    error: String?,
    selectedIds: Set<String>,
    duplicateIds: Set<String>,
    selectedQuality: VideoQuality,
    subfolderEnabled: Boolean,
    onToggleVideo: (String) -> Unit,
    onSelectAll: (skipDuplicates: Boolean) -> Unit,
    onClearSelection: () -> Unit,
    onSelectQuality: (VideoQuality) -> Unit,
    onToggleSubfolder: (Boolean) -> Unit,
    onRetry: () -> Unit,
    onStartDownload: () -> Unit,
    onDismiss: () -> Unit
) {
    val neon = LocalNeonPalette.current
    val entries = playlistInfo?.entries.orEmpty()
    val selectedCount = entries.count { it.link.videoId in selectedIds }
    val platform = playlistInfo?.platform ?: playlistLink?.platform ?: VideoPlatform.YOUTUBE
    val playlistAccent = if (platform == VideoPlatform.VK) Color(0xFF4C8DFF) else NeonTokens.Red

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
                            listOf(playlistAccent, neon.primaryAccent, neon.secondaryAccent)
                        )
                    )
            )
        }
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 26.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f)
                ) {
                    Icon(
                        imageVector = Icons.Rounded.PlaylistPlay,
                        contentDescription = null,
                        tint = playlistAccent,
                        modifier = Modifier.size(24.dp)
                    )
                    Column {
                        Text(
                            text = playlistInfo?.title ?: "Плейлист ${platform.displayName}",
                            style = MaterialTheme.typography.titleLarge,
                            color = NeonTokens.TextPrimary,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = when {
                                isLoading -> "Загружаем список видео из ${platform.displayName}..."
                                playlistInfo != null -> {
                                    val enriching = entries.any { it.needsMetadata }
                                    val base = "${playlistInfo.author} · ${entries.size} видео"
                                    if (enriching) "$base (подгружаем названия...)" else "$base (по 2 потока)"
                                }
                                else -> "Проверка плейлиста"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = NeonTokens.TextSecondary
                        )
                    }
                }
                IconButton(onClick = onDismiss) {
                    Icon(Icons.Rounded.Close, contentDescription = "Закрыть", tint = NeonTokens.TextSecondary)
                }
            }

            if (isLoading) {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(neon.primaryAccent.copy(alpha = 0.55f), NeonTokens.Red.copy(alpha = 0.45f))
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(18.dp),
                        horizontalArrangement = Arrangement.spacedBy(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        CircularProgressIndicator(
                            modifier = Modifier.size(24.dp),
                            color = neon.primaryAccent,
                            strokeWidth = 2.5.dp
                        )
                        Text(
                            text = "Получение состава плейлиста через yt-dlp...",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextPrimary
                        )
                    }
                }
            } else if (error != null) {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(NeonTokens.Red.copy(alpha = 0.85f), NeonTokens.Red.copy(alpha = 0.45f))
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Text(
                            text = error,
                            style = MaterialTheme.typography.bodyMedium,
                            color = Color(0xFFFFB3C6)
                        )
                        Button(
                            onClick = onRetry,
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = neon.primaryAccent,
                                contentColor = Color(0xFF03141F)
                            )
                        ) {
                            Icon(Icons.Rounded.Refresh, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Повторить")
                        }
                    }
                }
            } else if (playlistInfo != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (duplicateIds.isNotEmpty()) {
                        OutlinedButton(
                            onClick = { onSelectAll(true) },
                            modifier = Modifier.weight(1f).height(36.dp),
                            shape = RoundedCornerShape(10.dp),
                            contentPadding = PaddingValues(horizontal = 8.dp),
                            border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.55f))
                        ) {
                            Text(
                                text = "Только новые",
                                fontSize = 11.sp,
                                color = neon.secondaryAccent,
                                maxLines = 1
                            )
                        }
                    }
                    OutlinedButton(
                        onClick = { onSelectAll(false) },
                        modifier = Modifier.weight(1f).height(36.dp),
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp),
                        border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f))
                    ) {
                        Text(
                            text = "Выбрать все",
                            fontSize = 11.sp,
                            color = neon.primaryAccent,
                            maxLines = 1
                        )
                    }
                    OutlinedButton(
                        onClick = onClearSelection,
                        modifier = Modifier.weight(1f).height(36.dp),
                        shape = RoundedCornerShape(10.dp),
                        contentPadding = PaddingValues(horizontal = 8.dp),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.20f))
                    ) {
                        Text(
                            text = "Снять все",
                            fontSize = 11.sp,
                            color = NeonTokens.TextSecondary,
                            maxLines = 1
                        )
                    }
                }

                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 280.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    items(
                        items = entries,
                        key = { it.link.videoId }
                    ) { entry ->
                        val checked = entry.link.videoId in selectedIds
                        val isDuplicate = entry.link.videoId in duplicateIds
                        NeonGlassCard(
                            onClick = { onToggleVideo(entry.link.videoId) },
                            shape = RoundedCornerShape(14.dp),
                            borderColors = if (checked) {
                                listOf(neon.primaryAccent.copy(alpha = 0.72f), neon.secondaryAccent.copy(alpha = 0.40f))
                            } else {
                                listOf(Color.White.copy(alpha = 0.14f), Color.White.copy(alpha = 0.08f))
                            },
                            glassAlpha = if (checked) 0.78f else 0.52f
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "${entry.index}.",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = neon.primaryAccent,
                                    modifier = Modifier.width(24.dp)
                                )
                                Box(
                                    modifier = Modifier
                                        .size(width = 56.dp, height = 36.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(Color(0xFF0A1428))
                                ) {
                                    VideoThumbnailPreview(
                                        thumbnailUrl = entry.thumbnailUrl,
                                        galleryUri = null,
                                        contentDescription = entry.title,
                                        modifier = Modifier.fillMaxSize()
                                    )
                                }
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = entry.title,
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = NeonTokens.TextPrimary,
                                        maxLines = 2,
                                        overflow = TextOverflow.Ellipsis,
                                        lineHeight = 15.sp
                                    )
                                    Row(
                                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        val durText = formatPlaylistDuration(entry.durationSec)
                                        Text(
                                            text = if (durText.isNotEmpty()) "${entry.author} · $durText" else entry.author,
                                            fontSize = 10.sp,
                                            color = NeonTokens.TextSecondary,
                                            maxLines = 1,
                                            overflow = TextOverflow.Ellipsis,
                                            modifier = Modifier.weight(1f, fill = false)
                                        )
                                        if (isDuplicate) {
                                            Text(
                                                text = "в галерее",
                                                fontSize = 10.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                color = Color(0xFFFFD166)
                                            )
                                        }
                                    }
                                }
                                Checkbox(
                                    checked = checked,
                                    onCheckedChange = { onToggleVideo(entry.link.videoId) },
                                    colors = CheckboxDefaults.colors(
                                        checkedColor = neon.primaryAccent,
                                        checkmarkColor = Color(0xFF03141F),
                                        uncheckedColor = NeonTokens.TextSecondary
                                    )
                                )
                            }
                        }
                    }
                }

                NeonGlassCard(
                    shape = RoundedCornerShape(14.dp),
                    borderColors = listOf(neon.secondaryAccent.copy(alpha = 0.45f), Color.White.copy(alpha = 0.12f))
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.FolderOpen,
                                contentDescription = null,
                                tint = neon.secondaryAccent,
                                modifier = Modifier.size(18.dp)
                            )
                            Column {
                                Text(
                                    text = "Отдельная папка плейлиста",
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = NeonTokens.TextPrimary
                                )
                                Text(
                                    text = "ClipVault/${playlistInfo.title.take(28)}",
                                    fontSize = 10.sp,
                                    color = NeonTokens.TextSecondary,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        Switch(
                            checked = subfolderEnabled,
                            onCheckedChange = onToggleSubfolder
                        )
                    }
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    VideoQuality.entries.forEach { q ->
                        val active = q == selectedQuality
                        Surface(
                            onClick = { onSelectQuality(q) },
                            shape = RoundedCornerShape(10.dp),
                            color = if (active) neon.primaryAccent.copy(alpha = 0.22f) else Color(0x66111C38),
                            border = BorderStroke(
                                1.dp,
                                if (active) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .height(38.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = when (q) {
                                        VideoQuality.UHD_4K -> "4K"
                                        VideoQuality.FHD_1080 -> "1080p"
                                        VideoQuality.HD_720 -> "720p"
                                        VideoQuality.AUDIO_M4A -> "M4A"
                                    },
                                    fontSize = 12.sp,
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                    color = if (active) neon.primaryAccent else NeonTokens.TextPrimary
                                )
                            }
                        }
                    }
                }

                Button(
                    onClick = onStartDownload,
                    enabled = selectedCount > 0,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = neon.primaryAccent,
                        contentColor = Color(0xFF03141F)
                    )
                ) {
                    Icon(Icons.Rounded.Download, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = if (selectedCount > 0) "Скачать выбранные ($selectedCount)" else "Выберите хотя бы 1 видео",
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
    }
}

private fun formatPlaylistDuration(durationSec: Long): String {
    if (durationSec <= 0L) return ""
    val hrs = durationSec / 3600
    val mins = (durationSec % 3600) / 60
    val secs = durationSec % 60
    return if (hrs > 0L) {
        String.format(java.util.Locale.US, "%d:%02d:%02d", hrs, mins, secs)
    } else {
        String.format(java.util.Locale.US, "%02d:%02d", mins, secs)
    }
}
