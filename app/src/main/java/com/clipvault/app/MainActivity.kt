package com.clipvault.app

import android.Manifest
import android.content.Intent
import android.graphics.Color as AndroidColor
import android.os.Build
import android.os.Bundle
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainViewModel
import com.clipvault.app.ui.screens.ClipboardPromptSheet
import com.clipvault.app.ui.screens.GalleryScreen
import com.clipvault.app.ui.screens.HomeScreen
import com.clipvault.app.ui.screens.InAppVideoPlayerSheet
import com.clipvault.app.ui.screens.MediaToolsBottomSheet
import com.clipvault.app.ui.screens.SettingsScreen
import com.clipvault.app.ui.theme.ClipVaultTheme
import com.clipvault.app.ui.theme.NeonGlassBackdrop
import com.clipvault.app.ui.theme.NeonTokens

class MainActivity : ComponentActivity() {

    private val viewModel: MainViewModel by viewModels()
    private val focusClipboardCheck = Runnable {
        viewModel.onWindowFocusGained()
    }

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { _ -> }

    private val deletePermissionLauncher = registerForActivityResult(
        ActivityResultContracts.StartIntentSenderForResult()
    ) { result ->
        viewModel.onDeletePermissionResult(result.resultCode == RESULT_OK)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(
            statusBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT),
            navigationBarStyle = SystemBarStyle.dark(AndroidColor.TRANSPARENT)
        )
        requestRuntimePermissions()
        handleIncomingIntent(intent)

        setContent {
            val state by viewModel.uiState.collectAsState()
            val context = LocalContext.current
            var selectedTab by rememberSaveable { mutableIntStateOf(0) }

            LaunchedEffect(state.clipboardNotice) {
                val msg = state.clipboardNotice ?: return@LaunchedEffect
                Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
                viewModel.clearClipboardNotice()
            }

            LaunchedEffect(state.pendingDeleteIntentSender) {
                val sender = state.pendingDeleteIntentSender ?: return@LaunchedEffect
                deletePermissionLauncher.launch(IntentSenderRequest.Builder(sender).build())
            }

            ClipVaultTheme(seed = state.themeSeed) {
                NeonGlassBackdrop {
                    Scaffold(
                        containerColor = Color.Transparent,
                        bottomBar = {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(Color(0xD9080F20))
                            ) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(1.dp)
                                        .background(
                                            Brush.horizontalGradient(
                                                colors = listOf(
                                                    NeonTokens.Cyan.copy(alpha = 0.55f),
                                                    NeonTokens.Green.copy(alpha = 0.45f),
                                                    NeonTokens.Red.copy(alpha = 0.55f)
                                                )
                                            )
                                        )
                                )
                                NavigationBar(
                                    containerColor = Color.Transparent,
                                    tonalElevation = 0.dp
                                ) {
                                    NavigationBarItem(
                                        selected = selectedTab == 0,
                                        onClick = { selectedTab = 0 },
                                        icon = { Icon(Icons.Rounded.Download, contentDescription = null) },
                                        label = {
                                            Text(
                                                "Загрузки",
                                                fontWeight = if (selectedTab == 0) FontWeight.SemiBold else FontWeight.Normal
                                            )
                                        },
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = NeonTokens.Cyan,
                                            selectedTextColor = NeonTokens.Cyan,
                                            indicatorColor = NeonTokens.Cyan.copy(alpha = 0.16f),
                                            unselectedIconColor = NeonTokens.TextSecondary,
                                            unselectedTextColor = NeonTokens.TextSecondary
                                        )
                                    )
                                    NavigationBarItem(
                                        selected = selectedTab == 1,
                                        onClick = { selectedTab = 1 },
                                        icon = { Icon(Icons.Rounded.PhotoLibrary, contentDescription = null) },
                                        label = {
                                            Text(
                                                "Галерея",
                                                fontWeight = if (selectedTab == 1) FontWeight.SemiBold else FontWeight.Normal
                                            )
                                        },
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = NeonTokens.Green,
                                            selectedTextColor = NeonTokens.Green,
                                            indicatorColor = NeonTokens.Green.copy(alpha = 0.16f),
                                            unselectedIconColor = NeonTokens.TextSecondary,
                                            unselectedTextColor = NeonTokens.TextSecondary
                                        )
                                    )
                                    NavigationBarItem(
                                        selected = selectedTab == 2,
                                        onClick = { selectedTab = 2 },
                                        icon = { Icon(Icons.Rounded.Tune, contentDescription = null) },
                                        label = {
                                            Text(
                                                "Тема",
                                                fontWeight = if (selectedTab == 2) FontWeight.SemiBold else FontWeight.Normal
                                            )
                                        },
                                        colors = NavigationBarItemDefaults.colors(
                                            selectedIconColor = NeonTokens.Red,
                                            selectedTextColor = NeonTokens.Red,
                                            indicatorColor = NeonTokens.Red.copy(alpha = 0.18f),
                                            unselectedIconColor = NeonTokens.TextSecondary,
                                            unselectedTextColor = NeonTokens.TextSecondary
                                        )
                                    )
                                }
                            }
                        }
                    ) { innerPadding ->
                        when (selectedTab) {
                            0 -> HomeScreen(
                                state = state,
                                modifier = Modifier.padding(innerPadding),
                                onUrlChange = viewModel::onUrlInputChange,
                                onInspectClick = viewModel::inspectManualUrl,
                                onCheckClipboard = viewModel::checkClipboardManually,
                                onOpenPlayer = viewModel::openPlayer,
                                onShareTask = ::shareTaskMedia,
                                onRetryTask = viewModel::retryTask,
                                onDeleteTask = viewModel::deleteTask
                            )
                            1 -> GalleryScreen(
                                tasks = state.tasks.filter { it.isCompleted },
                                organizeByPlatform = state.organizeByPlatform,
                                modifier = Modifier.padding(innerPadding),
                                onOpenPlayer = viewModel::openPlayer,
                                onShareTask = ::shareTaskMedia,
                                onOpenMediaTools = viewModel::openMediaTools,
                                onDeleteTask = viewModel::deleteTask
                            )
                            else -> SettingsScreen(
                                state = state,
                                modifier = Modifier.padding(innerPadding),
                                onToggleAutoClipboard = viewModel::setAutoDetectClipboard,
                                onToggleOrganizeByPlatform = viewModel::setOrganizeByPlatform,
                                onSelectSeed = viewModel::setThemeSeed
                            )
                        }

                        state.clipboardPromptLink?.let { detectedLink ->
                            ClipboardPromptSheet(
                                link = detectedLink,
                                metadata = state.clipboardMetadata,
                                isLoading = state.isLoadingMetadata,
                                duplicateTask = state.duplicateMatchTask,
                                selectedQuality = state.selectedQuality,
                                onSelectQuality = viewModel::selectQuality,
                                onOpenExisting = viewModel::openDuplicateInPlayer,
                                onConfirmDownload = viewModel::startDownloadFromPrompt,
                                onDismiss = viewModel::dismissClipboardPrompt
                            )
                        }

                        state.activePlayerTask?.let { playerTask ->
                            InAppVideoPlayerSheet(
                                task = playerTask,
                                onShareTask = ::shareTaskMedia,
                                onOpenMediaTools = viewModel::openMediaTools,
                                onDeleteTask = viewModel::deleteTask,
                                onDismiss = viewModel::closePlayer
                            )
                        }

                        state.mediaToolTargetTask?.let { toolTask ->
                            MediaToolsBottomSheet(
                                task = toolTask,
                                stats = state.mediaToolStats,
                                isProcessing = state.isProcessingMediaTool,
                                progress = state.mediaToolProgress,
                                statusLabel = state.mediaToolLabel,
                                onRunTool = { action, startMs, endMs ->
                                    viewModel.runMediaTool(toolTask, action, startMs, endMs)
                                },
                                onDismiss = viewModel::closeMediaTools
                            )
                        }
                    }
                }
            }
        }
    }

    private fun shareTaskMedia(task: DownloadTaskUi) {
        val uri = task.galleryUri ?: run {
            Toast.makeText(this, "Файл ещё не сохранён", Toast.LENGTH_SHORT).show()
            return
        }
        val mimeType = if (task.quality == VideoQuality.AUDIO_M4A) "audio/mp4" else "video/mp4"
        val shareIntent = Intent(Intent.ACTION_SEND).apply {
            type = mimeType
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, task.title)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }
        runCatching {
            startActivity(Intent.createChooser(shareIntent, "Отправить видео"))
        }.onFailure {
            Toast.makeText(this, "Не удалось открыть меню отправки", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // Android 10–15 требует фокус окна и небольшую паузу после возврата из другого приложения
        window.decorView.removeCallbacks(focusClipboardCheck)
        if (hasFocus) {
            window.decorView.postDelayed(focusClipboardCheck, 150L)
        }
    }

    override fun onDestroy() {
        window.decorView.removeCallbacks(focusClipboardCheck)
        super.onDestroy()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        if (intent?.action == Intent.ACTION_SEND && intent.type == "text/plain") {
            intent.getStringExtra(Intent.EXTRA_TEXT)?.let(viewModel::onSharedTextReceived)
        }
    }

    private fun requestRuntimePermissions() {
        val perms = buildList {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                add(Manifest.permission.READ_MEDIA_VIDEO)
                add(Manifest.permission.POST_NOTIFICATIONS)
            } else if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.P) {
                add(Manifest.permission.WRITE_EXTERNAL_STORAGE)
            }
        }
        if (perms.isNotEmpty()) {
            permissionLauncher.launch(perms.toTypedArray())
        }
    }
}
