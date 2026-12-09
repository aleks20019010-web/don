package com.clipvault.app

import android.Manifest
import android.content.Intent
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.PhotoLibrary
import androidx.compose.material.icons.rounded.Tune
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.clipvault.app.ui.MainViewModel
import com.clipvault.app.ui.screens.ClipboardPromptSheet
import com.clipvault.app.ui.screens.GalleryScreen
import com.clipvault.app.ui.screens.HomeScreen
import com.clipvault.app.ui.screens.InAppVideoPlayerSheet
import com.clipvault.app.ui.screens.SettingsScreen
import com.clipvault.app.ui.theme.ClipVaultTheme

class MainActivity : ComponentActivity() {

    private val viewModel: MainViewModel by viewModels()

    private val permissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { _ -> }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        requestRuntimePermissions()
        handleIncomingIntent(intent)

        setContent {
            val state by viewModel.uiState.collectAsState()
            var selectedTab by rememberSaveable { mutableIntStateOf(0) }

            ClipVaultTheme(seed = state.themeSeed) {
                Scaffold(
                    bottomBar = {
                        NavigationBar {
                            NavigationBarItem(
                                selected = selectedTab == 0,
                                onClick = { selectedTab = 0 },
                                icon = { Icon(Icons.Rounded.Download, contentDescription = null) },
                                label = { Text("Загрузки") }
                            )
                            NavigationBarItem(
                                selected = selectedTab == 1,
                                onClick = { selectedTab = 1 },
                                icon = { Icon(Icons.Rounded.PhotoLibrary, contentDescription = null) },
                                label = { Text("Галерея") }
                            )
                            NavigationBarItem(
                                selected = selectedTab == 2,
                                onClick = { selectedTab = 2 },
                                icon = { Icon(Icons.Rounded.Tune, contentDescription = null) },
                                label = { Text("Тема") }
                            )
                        }
                    }
                ) { innerPadding ->
                    when (selectedTab) {
                        0 -> HomeScreen(
                            state = state,
                            modifier = Modifier.padding(innerPadding),
                            onUrlChange = viewModel::onUrlInputChange,
                            onInspectClick = viewModel::inspectManualUrl,
                            onCheckClipboard = viewModel::onWindowFocusGained,
                            onOpenPlayer = viewModel::openPlayer
                        )
                        1 -> GalleryScreen(
                            tasks = state.tasks.filter { it.isCompleted },
                            modifier = Modifier.padding(innerPadding),
                            onOpenPlayer = viewModel::openPlayer
                        )
                        else -> SettingsScreen(
                            state = state,
                            modifier = Modifier.padding(innerPadding),
                            onToggleAutoClipboard = viewModel::setAutoDetectClipboard,
                            onSelectSeed = viewModel::setThemeSeed
                        )
                    }

                    state.clipboardPromptLink?.let { detectedLink ->
                        ClipboardPromptSheet(
                            link = detectedLink,
                            metadata = state.clipboardMetadata,
                            isLoading = state.isLoadingMetadata,
                            selectedQuality = state.selectedQuality,
                            onSelectQuality = viewModel::selectQuality,
                            onConfirmDownload = viewModel::startDownloadFromPrompt,
                            onDismiss = viewModel::dismissClipboardPrompt
                        )
                    }

                    state.activePlayerTask?.let { playerTask ->
                        InAppVideoPlayerSheet(
                            task = playerTask,
                            onDismiss = viewModel::closePlayer
                        )
                    }
                }
            }
        }
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        // Android 10+ разрешает чтение буфера обмена только когда приложение в фокусе
        if (hasFocus) {
            viewModel.onWindowFocusGained()
        }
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
