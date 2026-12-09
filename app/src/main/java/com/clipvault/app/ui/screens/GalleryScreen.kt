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
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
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
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainUiState
import com.clipvault.app.ui.theme.LocalNeonPalette
import com.clipvault.app.ui.theme.NeonGlassCard
import com.clipvault.app.ui.theme.NeonTokens
import com.clipvault.app.ui.theme.ThemeSeed

@Composable
fun GalleryScreen(
    tasks: List<DownloadTaskUi>,
    modifier: Modifier = Modifier,
    onOpenPlayer: (DownloadTaskUi) -> Unit,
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
                    text = "Путь на устройстве: Movies/ClipVault",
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
                        text = "Скачанные ролики появятся здесь: их можно смотреть прямо в приложении или в системной галерее.",
                        modifier = Modifier.padding(20.dp),
                        color = NeonTokens.TextSecondary
                    )
                }
            }
        }

        items(tasks, key = { it.id }) { item ->
            NeonGlassCard(
                onClick = { onOpenPlayer(item) },
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.52f),
                    neon.primaryAccent.copy(alpha = 0.38f)
                ),
                modifier = Modifier.fillMaxWidth()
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
                            .size(width = 84.dp, height = 56.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .border(
                                width = 1.dp,
                                color = neon.primaryAccent.copy(alpha = 0.35f),
                                shape = RoundedCornerShape(12.dp)
                            )
                            .background(Color(0xFF0A1428))
                    ) {
                        VideoThumbnailPreview(
                            thumbnailUrl = item.thumbnailUrl,
                            galleryUri = item.galleryUri,
                            contentDescription = item.title,
                            modifier = Modifier.fillMaxSize()
                        )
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
                    Surface(
                        onClick = { onOpenPlayer(item) },
                        shape = RoundedCornerShape(14.dp),
                        color = neon.secondaryAccent.copy(alpha = 0.16f),
                        border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.62f)),
                        modifier = Modifier.size(40.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                Icons.Rounded.PlayArrow,
                                contentDescription = "Смотреть",
                                tint = neon.secondaryAccent
                            )
                        }
                    }
                    Surface(
                        onClick = { deleteConfirmTask = item },
                        shape = RoundedCornerShape(14.dp),
                        color = NeonTokens.Red.copy(alpha = 0.14f),
                        border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.55f)),
                        modifier = Modifier.size(40.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                Icons.Rounded.DeleteOutline,
                                contentDescription = "Удалить",
                                tint = NeonTokens.Red
                            )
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
            title = { Text("Удалить видео?") },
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
    onDeleteTask: (DownloadTaskUi) -> Unit = {},
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val neon = LocalNeonPalette.current
    var showDeleteConfirm by remember(task.id) { mutableStateOf(false) }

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
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            if (task.galleryUri != null) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(16f / 9f)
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
                            .height(48.dp),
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
                        val viewIntent = Intent(Intent.ACTION_VIEW).apply {
                            setDataAndType(uri, "video/mp4")
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        context.startActivity(viewIntent)
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.60f)),
                    colors = ButtonDefaults.outlinedButtonColors(
                        containerColor = neon.primaryAccent.copy(alpha = 0.12f),
                        contentColor = neon.primaryAccent
                    )
                ) {
                    Icon(Icons.Rounded.OpenInNew, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Открыть в системной галерее", fontWeight = FontWeight.SemiBold)
                }
            }

            OutlinedButton(
                onClick = { showDeleteConfirm = true },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, NeonTokens.Red.copy(alpha = 0.65f)),
                colors = ButtonDefaults.outlinedButtonColors(
                    containerColor = NeonTokens.Red.copy(alpha = 0.14f),
                    contentColor = NeonTokens.Red
                )
            ) {
                Icon(Icons.Rounded.DeleteOutline, contentDescription = null)
                Spacer(Modifier.width(8.dp))
                Text("Удалить видео из галереи", fontWeight = FontWeight.SemiBold)
            }
        }
    }

    if (showDeleteConfirm) {
        AlertDialog(
            onDismissRequest = { showDeleteConfirm = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Удалить видео?") },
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

@Composable
fun SettingsScreen(
    state: MainUiState,
    modifier: Modifier = Modifier,
    onToggleAutoClipboard: (Boolean) -> Unit,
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
