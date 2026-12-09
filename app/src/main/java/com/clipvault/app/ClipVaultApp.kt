package com.clipvault.app

import android.app.Application
import android.content.Context
import android.util.Log
import com.yausername.ffmpeg.FFmpeg
import com.yausername.youtubedl_android.YoutubeDL
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withTimeoutOrNull

class ClipVaultApp : Application() {

    private val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onCreate() {
        super.onCreate()
        appScope.launch {
            ensureInitialized(this@ClipVaultApp, tryUpdate = true)
        }
    }

    companion object {
        private val initMutex = Mutex()
        private val updateMutex = Mutex()

        @Volatile
        private var initialized = false

        @Volatile
        private var updateAttempted = false

        suspend fun ensureInitialized(context: Context, tryUpdate: Boolean = false) {
            val appCtx = context.applicationContext
            if (!initialized) {
                initMutex.withLock {
                    if (!initialized) {
                        YoutubeDL.getInstance().init(appCtx)
                        FFmpeg.getInstance().init(appCtx)
                        initialized = true
                    }
                }
            }

            if (tryUpdate && !updateAttempted) {
                updateMutex.withLock {
                    if (!updateAttempted) {
                        updateAttempted = true
                        withTimeoutOrNull(10_000L) {
                            runCatching {
                                YoutubeDL.getInstance().updateYoutubeDL(
                                    appCtx,
                                    YoutubeDL.UpdateChannel.NIGHTLY
                                )
                            }.onFailure {
                                runCatching {
                                    YoutubeDL.getInstance().updateYoutubeDL(
                                        appCtx,
                                        YoutubeDL.UpdateChannel.STABLE
                                    )
                                }
                            }
                        }
                    }
                }
            } else if (updateMutex.isLocked) {
                // Ждём завершения обновления бинарника yt-dlp, чтобы не получить гонку при запуске execute()
                updateMutex.withLock { }
            }
        }

        suspend fun forceUpdateExtractor(context: Context): Boolean {
            ensureInitialized(context, tryUpdate = false)
            val appCtx = context.applicationContext
            return updateMutex.withLock {
                withTimeoutOrNull(15_000L) {
                    runCatching {
                        YoutubeDL.getInstance().updateYoutubeDL(
                            appCtx,
                            YoutubeDL.UpdateChannel.NIGHTLY
                        )
                        true
                    }.getOrElse {
                        runCatching {
                            YoutubeDL.getInstance().updateYoutubeDL(
                                appCtx,
                                YoutubeDL.UpdateChannel.STABLE
                            )
                            true
                        }.getOrDefault(false)
                    }
                } ?: false
            }
        }
    }
}
