package com.clipvault.app.ui.screens

import android.content.Intent
import android.net.Uri
import android.view.LayoutInflater
import android.widget.Toast
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AutoFixHigh
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Compress
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentCut
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Image
import androidx.compose.material.icons.rounded.MusicNote
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.QueuePlayNext
import androidx.compose.material.icons.rounded.RadioButtonUnchecked
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.SelectAll
import androidx.compose.material.icons.rounded.Share
import androidx.compose.material.icons.rounded.Speed
import androidx.compose.material.icons.rounded.Subtitles
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.clipvault.app.R
import com.clipvault.app.data.LocalMediaStats
import com.clipvault.app.data.MediaToolAction
import com.clipvault.app.data.VideoPlatform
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

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun GalleryScreen(
    tasks: List<DownloadTaskUi>,
    organizeByPlatform: Boolean,
    modifier: Modifier = Modifier,
    onOpenPlayer: (DownloadTaskUi) -> Unit,
    onShareTask: (DownloadTaskUi) -> Unit = {},
    onOpenMediaTools: (DownloadTaskUi) -> Unit = {},
    onDeleteTask: (DownloadTaskUi) -> Unit = {},
    onBulkDeleteTasks: (List<DownloadTaskUi>) -> Unit = {}
) {
    val neon = LocalNeonPalette.current
    var deleteConfirmTask by remember { mutableStateOf<DownloadTaskUi?>(null) }
    var searchQuery by remember { mutableStateOf("") }
    var selectedPlatform by remember { mutableStateOf<VideoPlatform?>(null) }
    var selectionMode by remember { mutableStateOf(false) }
    var selectedIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var showBulkDeleteConfirm by remember { mutableStateOf(false) }

    val availablePlatforms = remember(tasks) {
        tasks.map { it.platform }.distinct()
    }

    LaunchedEffect(availablePlatforms) {
        if (selectedPlatform != null && selectedPlatform !in availablePlatforms) {
            selectedPlatform = null
        }
    }

    val filteredTasks = remember(tasks, searchQuery, selectedPlatform) {
        val q = searchQuery.trim().lowercase()
        tasks.filter { item ->
            val matchPlatform = selectedPlatform == null || item.platform == selectedPlatform
            val matchQuery = q.isEmpty() ||
                item.title.lowercase().contains(q) ||
                item.author.lowercase().contains(q) ||
                item.platform.displayName.lowercase().contains(q)
            matchPlatform && matchQuery
        }
    }

    LaunchedEffect(tasks) {
        val existingIds = tasks.map { it.id }.toSet()
        selectedIds = selectedIds.intersect(existingIds)
        if (selectedIds.isEmpty() && tasks.isEmpty()) {
            selectionMode = false
        }
    }

    fun toggleSelect(taskId: String) {
        selectedIds = if (taskId in selectedIds) {
            selectedIds - taskId
        } else {
            selectedIds + taskId
        }
    }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Column(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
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
                            "Папки: Movies/ClipVault/<Площадка>"
                        } else {
                            "Путь: Movies/ClipVault"
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = NeonTokens.TextSecondary
                    )
                }

                if (tasks.isNotEmpty()) {
                    TextButton(
                        onClick = {
                            if (selectionMode) {
                                selectionMode = false
                                selectedIds = emptySet()
                            } else {
                                selectionMode = true
                            }
                        },
                        colors = ButtonDefaults.textButtonColors(
                            contentColor = if (selectionMode) NeonTokens.Red else neon.primaryAccent
                        )
                    ) {
                        Text(
                            text = if (selectionMode) "Готово" else "Выбрать",
                            fontWeight = FontWeight.SemiBold
                        )
                    }
                }
            }
        }

        if (tasks.isNotEmpty()) {
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Rounded.Search,
                            contentDescription = null,
                            tint = neon.primaryAccent.copy(alpha = 0.80f)
                        )
                    },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = "Очистить поиск",
                                    tint = NeonTokens.TextSecondary
                                )
                            }
                        }
                    },
                    placeholder = {
                        Text(
                            "Поиск по названию или автору...",
                            color = NeonTokens.TextSecondary.copy(alpha = 0.70f)
                        )
                    },
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = NeonTokens.GlassField,
                        unfocusedContainerColor = NeonTokens.GlassField,
                        focusedBorderColor = neon.primaryAccent,
                        unfocusedBorderColor = neon.primaryAccent.copy(alpha = 0.25f),
                        focusedTextColor = NeonTokens.TextPrimary,
                        unfocusedTextColor = NeonTokens.TextPrimary,
                        cursorColor = neon.primaryAccent
                    )
                )
            }

            if (availablePlatforms.size > 1) {
                item {
                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        item {
                            val allSelected = selectedPlatform == null
                            Surface(
                                onClick = { selectedPlatform = null },
                                shape = RoundedCornerShape(12.dp),
                                color = if (allSelected) neon.primaryAccent.copy(alpha = 0.20f) else Color(0x66111C38),
                                border = BorderStroke(
                                    1.dp,
                                    if (allSelected) neon.primaryAccent else Color.White.copy(alpha = 0.14f)
                                )
                            ) {
                                Text(
                                    text = "Все (${tasks.size})",
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    fontSize = 12.sp,
                                    fontWeight = if (allSelected) FontWeight.Bold else FontWeight.Medium,
                                    color = if (allSelected) neon.primaryAccent else NeonTokens.TextSecondary
                                )
                            }
                        }

                        items(availablePlatforms, key = { it.name }) { platform ->
                            val active = selectedPlatform == platform
                            val count = tasks.count { it.platform == platform }
                            Surface(
                                onClick = {
                                    selectedPlatform = if (active) null else platform
                                },
                                shape = RoundedCornerShape(12.dp),
                                color = if (active) neon.secondaryAccent.copy(alpha = 0.18f) else Color(0x66111C38),
                                border = BorderStroke(
                                    1.dp,
                                    if (active) neon.secondaryAccent else Color.White.copy(alpha = 0.14f)
                                )
                            ) {
                                Text(
                                    text = "${platform.displayName} ($count)",
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp),
                                    fontSize = 12.sp,
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                    color = if (active) neon.secondaryAccent else NeonTokens.TextSecondary
                                )
                            }
                        }
                    }
                }
            }
        }

        if (selectionMode) {
            item {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(
                        NeonTokens.Red.copy(alpha = 0.72f),
                        neon.primaryAccent.copy(alpha = 0.55f)
                    ),
                    glassAlpha = 0.86f
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 10.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Выбрано: ${selectedIds.size}",
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            OutlinedButton(
                                onClick = {
                                    val allIds = filteredTasks.map { it.id }.toSet()
                                    selectedIds = if (selectedIds.containsAll(allIds) && allIds.isNotEmpty()) {
                                        selectedIds - allIds
                                    } else {
                                        selectedIds + allIds
                                    }
                                },
                                shape = RoundedCornerShape(10.dp),
                                border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.55f)),
                                contentPadding = PaddingValues(horizontal = 10.dp, vertical = 4.dp),
                                modifier = Modifier.height(36.dp)
                            ) {
                                Icon(Icons.Rounded.SelectAll, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("Все", fontSize = 12.sp)
                            }

                            Button(
                                onClick = { showBulkDeleteConfirm = true },
                                enabled = selectedIds.isNotEmpty(),
                                shape = RoundedCornerShape(10.dp),
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = NeonTokens.Red,
                                    contentColor = Color.White
                                ),
                                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 4.dp),
                                modifier = Modifier.height(36.dp)
                            ) {
                                Icon(Icons.Rounded.DeleteOutline, contentDescription = null, modifier = Modifier.size(16.dp))
                                Spacer(Modifier.width(4.dp))
                                Text("Удалить (${selectedIds.size})", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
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
                        text = "Скачанные ролики появятся здесь: их можно смотреть, сжимать, обрезать, менять скорость, склеивать клипы или сразу отправлять в мессенджеры.",
                        modifier = Modifier.padding(20.dp),
                        color = NeonTokens.TextSecondary
                    )
                }
            }
        } else if (filteredTasks.isEmpty()) {
            item {
                NeonGlassCard(
                    shape = RoundedCornerShape(20.dp),
                    borderColors = listOf(
                        neon.primaryAccent.copy(alpha = 0.40f),
                        neon.secondaryAccent.copy(alpha = 0.30f)
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "По текущему фильтру ничего не найдено. Очистите поиск или выберите «Все».",
                        modifier = Modifier.padding(20.dp),
                        color = NeonTokens.TextSecondary
                    )
                }
            }
        }

        items(filteredTasks, key = { it.id }) { item ->
            val isAudio = item.quality == VideoQuality.AUDIO_M4A
            val isSelected = item.id in selectedIds
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = if (isSelected) {
                    listOf(NeonTokens.Red.copy(alpha = 0.90f), neon.primaryAccent.copy(alpha = 0.70f))
                } else {
                    listOf(
                        neon.secondaryAccent.copy(alpha = 0.52f),
                        neon.primaryAccent.copy(alpha = 0.38f)
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(20.dp))
                    .combinedClickable(
                        onClick = {
                            if (selectionMode) {
                                toggleSelect(item.id)
                            } else {
                                onOpenPlayer(item)
                            }
                        },
                        onLongClick = {
                            selectionMode = true
                            toggleSelect(item.id)
                        }
                    )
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
                        if (selectionMode) {
                            IconButton(
                                onClick = { toggleSelect(item.id) },
                                modifier = Modifier.size(32.dp)
                            ) {
                                Icon(
                                    imageVector = if (isSelected) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                    contentDescription = "Выбрать",
                                    tint = if (isSelected) NeonTokens.Red else NeonTokens.TextSecondary
                                )
                            }
                        }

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

                    if (!selectionMode) {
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
                                            contentDescription = "Инструменты: сжать, обрезать, звук, скорость, склейка",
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

    if (showBulkDeleteConfirm) {
        val targets = tasks.filter { it.id in selectedIds }
        AlertDialog(
            onDismissRequest = { showBulkDeleteConfirm = false },
            containerColor = NeonTokens.GlassSheet,
            titleContentColor = NeonTokens.TextPrimary,
            textContentColor = NeonTokens.TextSecondary,
            title = { Text("Удалить выбранные (${targets.size})?") },
            text = {
                Text("Выбранные ролики (${targets.size}) будут удалены из приложения и из галереи устройства.")
            },
            confirmButton = {
                Button(
                    onClick = {
                        showBulkDeleteConfirm = false
                        selectionMode = false
                        selectedIds = emptySet()
                        onBulkDeleteTasks(targets)
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = NeonTokens.Red,
                        contentColor = Color.White
                    )
                ) {
                    Text("Удалить все")
                }
            },
            dismissButton = {
                TextButton(onClick = { showBulkDeleteConfirm = false }) {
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
    isSavingExtraAsset: Boolean = false,
    onShareTask: (DownloadTaskUi) -> Unit = {},
    onOpenMediaTools: (DownloadTaskUi) -> Unit = {},
    onSaveCover: () -> Unit = {},
    onSaveSubtitles: (() -> Unit)? = null,
    onDeleteTask: (DownloadTaskUi) -> Unit = {},
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val neon = LocalNeonPalette.current
    var showDeleteConfirm by remember(task.id) { mutableStateOf(false) }
    val isAudio = task.quality == VideoQuality.AUDIO_M4A

    @Suppress("DEPRECATION")
    val lifecycleOwner = LocalLifecycleOwner.current
    val playerViewHolder = remember { mutableListOf<PlayerView?>(null) }

    val exoPlayer = remember(task.galleryUri) {
        ExoPlayer.Builder(context).build().apply {
            task.galleryUri?.let { uri ->
                setMediaItem(MediaItem.fromUri(uri))
                prepare()
                playWhenReady = true
            }
        }
    }

    DisposableEffect(exoPlayer, lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_PAUSE -> exoPlayer.pause()
                Lifecycle.Event.ON_STOP -> {
                    exoPlayer.pause()
                    playerViewHolder[0]?.onPause()
                }
                Lifecycle.Event.ON_RESUME -> {
                    playerViewHolder[0]?.onResume()
                    playerViewHolder[0]?.player = exoPlayer
                }
                else -> Unit
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose {
            lifecycleOwner.lifecycle.removeObserver(observer)
            playerViewHolder[0]?.player = null
            exoPlayer.release()
        }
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
                            (LayoutInflater.from(ctx).inflate(
                                R.layout.view_texture_player,
                                null,
                                false
                            ) as PlayerView).apply {
                                player = exoPlayer
                                useController = true
                                playerViewHolder[0] = this
                            }
                        },
                        update = { pv ->
                            playerViewHolder[0] = pv
                            if (pv.player !== exoPlayer) {
                                pv.player = exoPlayer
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
                        Text("Редактор", fontWeight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
            }

            if (!task.thumbnailUrl.isNullOrBlank() || onSaveSubtitles != null) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    if (!task.thumbnailUrl.isNullOrBlank()) {
                        OutlinedButton(
                            onClick = onSaveCover,
                            enabled = !isSavingExtraAsset,
                            modifier = Modifier
                                .weight(1f)
                                .height(40.dp),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.45f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = neon.primaryAccent.copy(alpha = 0.10f),
                                contentColor = neon.primaryAccent
                            ),
                            contentPadding = PaddingValues(horizontal = 10.dp)
                        ) {
                            Icon(Icons.Rounded.Image, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Обложка JPG", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }

                    if (onSaveSubtitles != null) {
                        OutlinedButton(
                            onClick = onSaveSubtitles,
                            enabled = !isSavingExtraAsset,
                            modifier = Modifier
                                .weight(1f)
                                .height(40.dp),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, neon.secondaryAccent.copy(alpha = 0.45f)),
                            colors = ButtonDefaults.outlinedButtonColors(
                                containerColor = neon.secondaryAccent.copy(alpha = 0.10f),
                                contentColor = neon.secondaryAccent
                            ),
                            contentPadding = PaddingValues(horizontal = 10.dp)
                        ) {
                            Icon(Icons.Rounded.Subtitles, contentDescription = null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Субтитры SRT", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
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
    availableClips: List<DownloadTaskUi>,
    stats: LocalMediaStats?,
    isProcessing: Boolean,
    progress: Float,
    statusLabel: String,
    onOpenInStudio: () -> Unit = {},
    onRunTool: (MediaToolAction, Long, Long, Float, List<Uri>) -> Unit,
    onDismiss: () -> Unit
) {
    val neon = LocalNeonPalette.current
    var selectedAction by remember(task.id) { mutableStateOf(MediaToolAction.COMPRESS_MESSENGER) }
    val totalMs = (stats?.durationMs ?: 0L).coerceAtLeast(1000L)
    var startMs by remember(task.id, totalMs) { mutableFloatStateOf(0f) }
    var endMs by remember(task.id, totalMs) { mutableFloatStateOf(totalMs.toFloat()) }
    var speedMultiplier by remember(task.id) { mutableFloatStateOf(1.5f) }
    var extraClipIds by remember(task.id) { mutableStateOf<List<String>>(emptyList()) }

    val speedOptions = remember { listOf(0.5f, 1.25f, 1.5f, 2.0f) }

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
            verticalArrangement = Arrangement.spacedBy(12.dp)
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

            OutlinedButton(
                onClick = onOpenInStudio,
                enabled = !isProcessing,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(46.dp),
                shape = RoundedCornerShape(14.dp),
                border = BorderStroke(1.dp, Color(0xFFC084FC)),
                colors = ButtonDefaults.outlinedButtonColors(
                    containerColor = Color(0x28A855F7),
                    contentColor = Color(0xFFF3E8FF)
                )
            ) {
                Icon(Icons.Rounded.AutoFixHigh, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text("Открыть в Видеостудии (таймлайн, фильтры, текст)", fontSize = 12.sp, fontWeight = FontWeight.Bold)
            }

            MediaToolOptionCard(
                title = "Сжать для отправки (720p H.264)",
                subtitle = "Облегчает видео под VK, Telegram и мессенджеры",
                icon = Icons.Rounded.Compress,
                accent = neon.primaryAccent,
                selected = selectedAction == MediaToolAction.COMPRESS_MESSENGER,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.COMPRESS_MESSENGER }
            )

            MediaToolOptionCard(
                title = "Обрезать видео по краям",
                subtitle = "Сохраняет выбранный фрагмент ролика в новый файл",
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
                title = "Убрать звук (без аудио)",
                subtitle = "Создаёт чистый видеоряд без аудиодорожки для постов и монтажа",
                icon = Icons.Rounded.VolumeOff,
                accent = NeonTokens.Red,
                selected = selectedAction == MediaToolAction.MUTE_AUDIO,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.MUTE_AUDIO }
            )

            MediaToolOptionCard(
                title = "Изменить скорость видео",
                subtitle = "Ускорение или замедление (0.5x – 2.0x) со звуком",
                icon = Icons.Rounded.Speed,
                accent = Color(0xFF38BDF8),
                selected = selectedAction == MediaToolAction.CHANGE_SPEED,
                enabled = !isProcessing,
                onClick = { selectedAction = MediaToolAction.CHANGE_SPEED }
            )

            if (selectedAction == MediaToolAction.CHANGE_SPEED) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    speedOptions.forEach { spd ->
                        val active = speedMultiplier == spd
                        Surface(
                            onClick = { if (!isProcessing) speedMultiplier = spd },
                            shape = RoundedCornerShape(12.dp),
                            color = if (active) Color(0xFF38BDF8).copy(alpha = 0.22f) else Color(0x66111C38),
                            border = BorderStroke(
                                1.dp,
                                if (active) Color(0xFF38BDF8) else Color.White.copy(alpha = 0.14f)
                            ),
                            modifier = Modifier
                                .weight(1f)
                                .height(40.dp)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = "${spd}x",
                                    fontWeight = if (active) FontWeight.Bold else FontWeight.Medium,
                                    color = if (active) Color(0xFF7DD3FC) else NeonTokens.TextPrimary,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }
                }
            }

            MediaToolOptionCard(
                title = "Склеить 2–3 клипа в один",
                subtitle = "Объединяет текущий ролик с другими видео из галереи",
                icon = Icons.Rounded.QueuePlayNext,
                accent = Color(0xFFFFB703),
                selected = selectedAction == MediaToolAction.CONCAT_CLIPS,
                enabled = !isProcessing && availableClips.isNotEmpty(),
                onClick = { selectedAction = MediaToolAction.CONCAT_CLIPS }
            )

            if (selectedAction == MediaToolAction.CONCAT_CLIPS) {
                NeonGlassCard(
                    shape = RoundedCornerShape(16.dp),
                    borderColors = listOf(
                        Color(0x99FFB703),
                        neon.primaryAccent.copy(alpha = 0.40f)
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "1. ${task.title}",
                            style = MaterialTheme.typography.labelLarge,
                            color = Color(0xFFFFD166),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "Выберите ещё 1–2 клипа из галереи:",
                            fontSize = 12.sp,
                            color = NeonTokens.TextSecondary
                        )
                        availableClips.take(6).forEach { clip ->
                            val orderIdx = extraClipIds.indexOf(clip.id)
                            val checked = orderIdx >= 0
                            Surface(
                                onClick = {
                                    if (!isProcessing) {
                                        extraClipIds = if (checked) {
                                            extraClipIds - clip.id
                                        } else if (extraClipIds.size < 2) {
                                            extraClipIds + clip.id
                                        } else {
                                            extraClipIds
                                        }
                                    }
                                },
                                shape = RoundedCornerShape(10.dp),
                                color = if (checked) Color(0x28FFB703) else Color(0x44091022),
                                border = BorderStroke(
                                    1.dp,
                                    if (checked) Color(0xAAFFB703) else Color.White.copy(alpha = 0.12f)
                                )
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 10.dp, vertical = 8.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = if (checked) "${orderIdx + 2}. ${clip.title}" else clip.title,
                                        modifier = Modifier.weight(1f),
                                        fontSize = 12.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        color = if (checked) Color(0xFFFFE599) else NeonTokens.TextPrimary
                                    )
                                    Icon(
                                        imageVector = if (checked) Icons.Rounded.CheckCircle else Icons.Rounded.RadioButtonUnchecked,
                                        contentDescription = null,
                                        tint = if (checked) Color(0xFFFFB703) else NeonTokens.TextSecondary,
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }

            MediaToolOptionCard(
                title = "Вырезать только звук (M4A)",
                subtitle = "Сохраняет аудиодорожку в Music/ClipVault",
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
            val concatInvalid = selectedAction == MediaToolAction.CONCAT_CLIPS && extraClipIds.isEmpty()

            Button(
                onClick = {
                    val extraUris = extraClipIds.mapNotNull { id ->
                        availableClips.firstOrNull { it.id == id }?.galleryUri
                    }
                    onRunTool(
                        selectedAction,
                        startMs.toLong(),
                        endMs.toLong(),
                        speedMultiplier,
                        extraUris
                    )
                },
                enabled = !isProcessing && !trimInvalid && !concatInvalid,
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
    onToggleVkCompatibility: (Boolean) -> Unit,
    onUpdateYtdlEngine: (preferNightly: Boolean) -> Unit = {},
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
                    neon.primaryAccent.copy(alpha = 0.60f),
                    NeonTokens.Red.copy(alpha = 0.38f)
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
                            "Подгонять под VK (H.264)",
                            style = MaterialTheme.typography.titleMedium,
                            color = NeonTokens.TextPrimary
                        )
                        Text(
                            "Автоматически приводить HEVC / VP9 / AV1 / HDR к совместимому SDR H.264 MP4 для публикаций в VK и мессенджеры",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    Switch(
                        checked = state.vkCompatibilityMode,
                        onCheckedChange = onToggleVkCompatibility,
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
                            "Сортировать файлы по подпапкам: Movies/ClipVault/TikTok, Instagram, VK",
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
            NeonGlassCard(
                shape = RoundedCornerShape(20.dp),
                borderColors = listOf(
                    neon.secondaryAccent.copy(alpha = 0.62f),
                    neon.primaryAccent.copy(alpha = 0.44f)
                )
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Движок (yt-dlp + Aria2c x16)",
                                style = MaterialTheme.typography.titleMedium,
                                color = NeonTokens.TextPrimary
                            )
                            Text(
                                text = "Версия: ${state.ytdlVersion ?: "инициализация..."}",
                                style = MaterialTheme.typography.bodySmall,
                                color = neon.secondaryAccent
                            )
                        }
                        if (state.isUpdatingYtdl) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(22.dp),
                                strokeWidth = 2.5.dp,
                                color = neon.primaryAccent
                            )
                        }
                    }
                    Text(
                        text = state.ytdlUpdateStatus
                            ?: "Если площадка обновила защиту и перестала качаться — обновите движок прямо здесь без пересборки APK.",
                        style = MaterialTheme.typography.bodySmall,
                        color = NeonTokens.TextSecondary
                    )
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Button(
                            onClick = { onUpdateYtdlEngine(false) },
                            enabled = !state.isUpdatingYtdl,
                            modifier = Modifier
                                .weight(1f)
                                .height(42.dp),
                            shape = RoundedCornerShape(12.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = neon.secondaryAccent,
                                contentColor = Color(0xFF021C11)
                            )
                        ) {
                            Text("Обновить Stable", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                        OutlinedButton(
                            onClick = { onUpdateYtdlEngine(true) },
                            enabled = !state.isUpdatingYtdl,
                            modifier = Modifier
                                .weight(1f)
                                .height(42.dp),
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, neon.primaryAccent.copy(alpha = 0.65f)),
                            colors = ButtonDefaults.outlinedButtonColors(contentColor = neon.primaryAccent)
                        ) {
                            Text("Nightly (свежий)", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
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
