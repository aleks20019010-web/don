package com.clipvault.app

import android.app.Application
import android.util.Log
import com.yausername.ffmpeg.FFmpeg
import com.yausername.youtubedl_android.YoutubeDL
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

class ClipVaultApp : Application() {

    private val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    override fun onCreate() {
        super.onCreate()
        appScope.launch {
            runCatching {
                YoutubeDL.getInstance().init(this@ClipVaultApp)
                FFmpeg.getInstance().init(this@ClipVaultApp)
                // Фоновое обновление правил извлечения для YouTube/Instagram/Rutube
                YoutubeDL.getInstance().updateYoutubeDL(
                    this@ClipVaultApp,
                    YoutubeDL.UpdateChannel.STABLE
                )
            }.onFailure { err ->
                Log.e("ClipVaultApp", "Extractor initialization failed", err)
            }
        }
    }
}
