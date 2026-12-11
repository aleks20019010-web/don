package com.clipvault.app

import android.app.Application
import android.content.Context
import android.util.Log
import com.yausername.aria2c.Aria2c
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
        var isAria2cReady = false
            private set

        @Volatile
        private var updateAttempted = false

        suspend fun ensureInitialized(context: Context, tryUpdate: Boolean = false) {
            val appCtx = context.applicationContext
            if (!initialized) {
                initMutex.withLock {
                    if (!initialized) {
                        YoutubeDL.getInstance().init(appCtx)
                        FFmpeg.getInstance().init(appCtx)
                        isAria2cReady = runCatching {
                            Aria2c.getInstance().init(appCtx)
                            true
                        }.getOrDefault(false)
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

        data class EngineUpdateResult(
            val success: Boolean,
            val message: String,
            val version: String?
        )

        suspend fun getEngineVersion(context: Context): String? {
            return runCatching {
                ensureInitialized(context, tryUpdate = false)
                YoutubeDL.getInstance().version(context.applicationContext)
            }.getOrNull()
        }

        suspend fun forceUpdateExtractorWithResult(
            context: Context,
            preferNightly: Boolean = true
        ): EngineUpdateResult {
            ensureInitialized(context, tryUpdate = false)
            val appCtx = context.applicationContext
            return updateMutex.withLock {
                val primary = if (preferNightly) YoutubeDL.UpdateChannel.NIGHTLY else YoutubeDL.UpdateChannel.STABLE
                val fallback = if (preferNightly) YoutubeDL.UpdateChannel.STABLE else YoutubeDL.UpdateChannel.NIGHTLY

                val outcome = withTimeoutOrNull(25_000L) {
                    runCatching {
                        YoutubeDL.getInstance().updateYoutubeDL(appCtx, primary)
                    }.recoverCatching {
                        YoutubeDL.getInstance().updateYoutubeDL(appCtx, fallback)
                    }
                }

                val ver = runCatching { YoutubeDL.getInstance().version(appCtx) }.getOrNull()
                when {
                    outcome == null -> EngineUpdateResult(
                        success = false,
                        message = "Таймаут обновления yt-dlp. Проверьте сеть.",
                        version = ver
                    )
                    outcome.isSuccess -> {
                        val status = outcome.getOrNull()
                        val msg = when (status) {
                            YoutubeDL.UpdateStatus.DONE -> "Движок yt-dlp успешно обновлён"
                            YoutubeDL.UpdateStatus.ALREADY_UP_TO_DATE -> "Установлена актуальная версия yt-dlp"
                            else -> "Проверка yt-dlp завершена"
                        }
                        EngineUpdateResult(success = true, message = msg, version = ver)
                    }
                    else -> EngineUpdateResult(
                        success = false,
                        message = outcome.exceptionOrNull()?.localizedMessage ?: "Не удалось обновить yt-dlp",
                        version = ver
                    )
                }
            }
        }

        suspend fun forceUpdateExtractor(context: Context): Boolean {
            return forceUpdateExtractorWithResult(context, preferNightly = true).success
        }
    }
}
