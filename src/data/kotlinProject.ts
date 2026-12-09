export interface KotlinSourceFile {
  path: string;
  name: string;
  group:
    | 'GitHub CI/CD'
    | 'Gradle & Manifest'
    | 'Material You Theme'
    | 'Data & MediaStore'
    | 'Jetpack Compose UI'
    | 'Docs';
  language: 'kotlin' | 'xml' | 'toml' | 'markdown' | 'yaml' | 'properties';
  summary: string;
  content: string;
}

export const KOTLIN_PROJECT_FILES: KotlinSourceFile[] = [
  {
    path: 'ClipVault-Android/.github/workflows/android-apk.yml',
    name: 'android-apk.yml',
    group: 'GitHub CI/CD',
    language: 'yaml',
    summary: 'GitHub Actions: автосборка Debug и Release APK на каждый push в любую ветку или тег.',
    content: `name: Build Android APK

on:
  push:
  pull_request:
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 17

      - name: Setup Gradle 8.10.2
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.10.2

      - name: Build Debug & Release APKs
        run: gradle assembleDebug assembleRelease --no-daemon --stacktrace

      - name: Upload APK Artifacts
        uses: actions/upload-artifact@v4
        with:
          name: ClipVault-APKs-\${{ github.ref_name }}-\${{ github.run_number }}
          path: |
            app/build/outputs/apk/debug/*.apk
            app/build/outputs/apk/release/*.apk
          if-no-files-found: error

      - name: Publish GitHub Release on Tag
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: app/build/outputs/apk/release/*.apk
`,
  },
  {
    path: 'ClipVault-Android/gradle.properties',
    name: 'gradle.properties',
    group: 'Gradle & Manifest',
    language: 'properties',
    summary: 'Параметры памяти JVM, AndroidX и R-классов для стабильной сборки на GitHub Actions.',
    content: `org.gradle.jvmargs=-Xmx3072m -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.caching=true
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    path: 'ClipVault-Android/settings.gradle.kts',
    name: 'settings.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Подключает Google, MavenCentral и JitPack для youtubedl-android и FFmpeg.',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
    }
}

rootProject.name = "ClipVault"
include(":app")
`,
  },
  {
    path: 'ClipVault-Android/gradle/libs.versions.toml',
    name: 'libs.versions.toml',
    group: 'Gradle & Manifest',
    language: 'toml',
    summary: 'Каталог версий Compose BOM, Material 3, Coroutines, OkHttp, Coil и youtubedl-android.',
    content: `[versions]
agp = "8.7.3"
kotlin = "2.0.21"
coreKtx = "1.15.0"
lifecycle = "2.8.7"
activityCompose = "1.9.3"
composeBom = "2024.12.01"
material3 = "1.3.1"
coroutines = "1.9.0"
okhttp = "4.12.0"
coil = "2.7.0"
youtubedlAndroid = "0.17.2"
serializationJson = "1.7.3"
media3 = "1.5.1"

[libraries]
androidx-core-ktx = { group = "androidx.core", name = "core-ktx", version.ref = "coreKtx" }
androidx-lifecycle-runtime-ktx = { group = "androidx.lifecycle", name = "lifecycle-runtime-ktx", version.ref = "lifecycle" }
androidx-lifecycle-viewmodel-compose = { group = "androidx.lifecycle", name = "lifecycle-viewmodel-compose", version.ref = "lifecycle" }
androidx-activity-compose = { group = "androidx.activity", name = "activity-compose", version.ref = "activityCompose" }
androidx-compose-bom = { group = "androidx.compose", name = "compose-bom", version.ref = "composeBom" }
androidx-ui = { group = "androidx.compose.ui", name = "ui" }
androidx-ui-graphics = { group = "androidx.compose.ui", name = "ui-graphics" }
androidx-ui-tooling-preview = { group = "androidx.compose.ui", name = "ui-tooling-preview" }
androidx-material3 = { group = "androidx.compose.material3", name = "material3", version.ref = "material3" }
androidx-material-icons = { group = "androidx.compose.material", name = "material-icons-extended" }
androidx-media3-exoplayer = { group = "androidx.media3", name = "media3-exoplayer", version.ref = "media3" }
androidx-media3-ui = { group = "androidx.media3", name = "media3-ui", version.ref = "media3" }
kotlinx-coroutines-android = { group = "org.jetbrains.kotlinx", name = "kotlinx-coroutines-android", version.ref = "coroutines" }
kotlinx-serialization-json = { group = "org.jetbrains.kotlinx", name = "kotlinx-serialization-json", version.ref = "serializationJson" }
okhttp = { group = "com.squareup.okhttp3", name = "okhttp", version.ref = "okhttp" }
coil-compose = { group = "io.coil-kt", name = "coil-compose", version.ref = "coil" }
youtubedl-library = { group = "io.github.junkfood02.youtubedl-android", name = "library", version.ref = "youtubedlAndroid" }
youtubedl-ffmpeg = { group = "io.github.junkfood02.youtubedl-android", name = "ffmpeg", version.ref = "youtubedlAndroid" }

[plugins]
android-application = { id = "com.android.application", version.ref = "agp" }
kotlin-android = { id = "org.jetbrains.kotlin.android", version.ref = "kotlin" }
kotlin-compose = { id = "org.jetbrains.kotlin.plugin.compose", version.ref = "kotlin" }
kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
`,
  },
  {
    path: 'ClipVault-Android/build.gradle.kts',
    name: 'build.gradle.kts (root)',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Корневой Gradle-скрипт с Kotlin 2.0 и Compose Compiler.',
    content: `plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.kotlin.serialization) apply false
}
`,
  },
  {
    path: 'ClipVault-Android/app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Конфигурация модуля :app (SDK 35, ABI splits для FFmpeg/yt-dlp, Material 3).',
    content: `plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.android)
    alias(libs.plugins.kotlin.compose)
    alias(libs.plugins.kotlin.serialization)
}

android {
    namespace = "com.clipvault.app"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.clipvault.app"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        ndk {
            abiFilters += listOf("arm64-v8a", "armeabi-v7a", "x86_64")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            signingConfig = signingConfigs.getByName("debug")
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    splits {
        abi {
            isEnable = true
            reset()
            include("arm64-v8a", "armeabi-v7a", "x86_64")
            isUniversalApk = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    packaging {
        jniLibs.useLegacyPackaging = true
    }
}

dependencies {
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(libs.androidx.lifecycle.viewmodel.compose)
    implementation(libs.androidx.activity.compose)
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.ui)
    implementation(libs.androidx.ui.graphics)
    implementation(libs.androidx.ui.tooling.preview)
    implementation(libs.androidx.material3)
    implementation(libs.androidx.material.icons)
    implementation(libs.androidx.media3.exoplayer)
    implementation(libs.androidx.media3.ui)

    implementation(libs.kotlinx.coroutines.android)
    implementation(libs.kotlinx.serialization.json)
    implementation(libs.okhttp)
    implementation(libs.coil.compose)

    // Движок извлечения потоков и склейки видео+аудио в MP4
    implementation(libs.youtubedl.library)
    implementation(libs.youtubedl.ffmpeg)
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Разрешения для интернета, MediaStore галереи, уведомлений и приёма ссылок через системное меню «Поделиться».',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />

    <!-- Android 13+ доступ к видеофайлам галереи -->
    <uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
    <!-- Android 8–9 совместимость для записи в публичный каталог Movies -->
    <uses-permission
        android:name="android.permission.WRITE_EXTERNAL_STORAGE"
        android:maxSdkVersion="28" />

    <application
        android:name=".ClipVaultApp"
        android:allowBackup="true"
        android:extractNativeLibs="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.Material.NoActionBar">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:launchMode="singleTop"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <!-- Автоперехват ссылок при отправке из YouTube / Instagram / Rutube -->
            <intent-filter>
                <action android:name="android.intent.action.SEND" />
                <category android:name="android.intent.category.DEFAULT" />
                <data android:mimeType="text/plain" />
            </intent-filter>
        </activity>

        <service
            android:name=".data.DownloadForegroundService"
            android:exported="false"
            android:foregroundServiceType="dataSync" />
    </application>
</manifest>
`,
  },
  {
    path: 'ClipVault-Android/app/proguard-rules.pro',
    name: 'proguard-rules.pro',
    group: 'Gradle & Manifest',
    language: 'properties',
    summary: 'Правила ProGuard/R8, сохраняющие классы youtubedl-android и FFmpeg.',
    content: `-keep class com.yausername.** { *; }
-dontwarn com.yausername.**
-keepattributes *Annotation*, Signature, InnerClasses, EnclosingMethod
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/res/values/strings.xml',
    name: 'res/values/strings.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Строковые ресурсы приложения для Manifest и лаунчера Android.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">ClipVault</string>
</resources>
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/res/drawable/ic_launcher_background.xml',
    name: 'ic_launcher_background.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Тёмный фон адаптивной иконки Material You.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#1A1726"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/res/drawable/ic_launcher_foreground.xml',
    name: 'ic_launcher_foreground.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Векторная иконка загрузки для адаптивного лаунчера Android.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#D0BCFF"
        android:pathData="M54,30v31.17l10.59,-10.58L68.83,54.83 54,69.66 39.17,54.83l4.24,-4.24L54,61.17V30h0zM34,74h40v6H34z" />
</vector>
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    name: 'mipmap/ic_launcher.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Адаптивная иконка приложения (Material You / Android 8+).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    name: 'mipmap/ic_launcher_round.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Круглая адаптивная иконка приложения.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/ClipVaultApp.kt',
    name: 'ClipVaultApp.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Инициализация YoutubeDL и FFmpeg при старте процесса приложения.',
    content: `package com.clipvault.app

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
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/ui/theme/Theme.kt',
    name: 'Theme.kt',
    group: 'Material You Theme',
    language: 'kotlin',
    summary: 'Тёмная тема Material You с Dynamic Color (Android 12+) и тональной палитрой по умолчанию.',
    content: `package com.clipvault.app.ui.theme

import android.os.Build
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

enum class ThemeSeed(val label: String, val accent: Color) {
    DYNAMIC("Системная (Material You)", Color(0xFFD0BCFF)),
    LAVENDER("Лавандовая ночь", Color(0xFFD0BCFF)),
    OCEAN("Глубокий океан", Color(0xFF9ECAFF)),
    SAGE("Шалфей и мох", Color(0xFFA6D3B8)),
    AMBER("Тёплый янтарь", Color(0xFFFFB870))
}

private val LavenderDarkScheme = darkColorScheme(
    primary = Color(0xFFD0BCFF),
    onPrimary = Color(0xFF381E72),
    primaryContainer = Color(0xFF4F378B),
    onPrimaryContainer = Color(0xFFEADDFF),
    secondary = Color(0xFFCCC2DC),
    onSecondary = Color(0xFF332D41),
    secondaryContainer = Color(0xFF4A4458),
    onSecondaryContainer = Color(0xFFE8DEF8),
    tertiary = Color(0xFFEFB8C8),
    background = Color(0xFF111318),
    onBackground = Color(0xFFE6E1E5),
    surface = Color(0xFF111318),
    onSurface = Color(0xFFE6E1E5),
    surfaceContainerLow = Color(0xFF191C22),
    surfaceContainer = Color(0xFF1E2129),
    surfaceContainerHigh = Color(0xFF282C36),
    surfaceVariant = Color(0xFF49454F),
    onSurfaceVariant = Color(0xFFCAC4D0),
    outline = Color(0xFF938F99),
    outlineVariant = Color(0xFF333640),
    error = Color(0xFFF2B8B5)
)

private val OceanDarkScheme = LavenderDarkScheme.copy(
    primary = Color(0xFF9ECAFF),
    onPrimary = Color(0xFF003258),
    primaryContainer = Color(0xFF00497D),
    onPrimaryContainer = Color(0xFFD1E4FF),
    secondaryContainer = Color(0xFF2C3B4D)
)

private val SageDarkScheme = LavenderDarkScheme.copy(
    primary = Color(0xFFA6D3B8),
    onPrimary = Color(0xFF0F3824),
    primaryContainer = Color(0xFF254F39),
    onPrimaryContainer = Color(0xFFC2EFD4),
    secondaryContainer = Color(0xFF2B3D34)
)

private val AmberDarkScheme = LavenderDarkScheme.copy(
    primary = Color(0xFFFFB870),
    onPrimary = Color(0xFF4A2800),
    primaryContainer = Color(0xFF693C00),
    onPrimaryContainer = Color(0xFFFFDCBE),
    secondaryContainer = Color(0xFF443628)
)

private val ClipVaultTypography = Typography(
    headlineMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.3).sp
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.Medium,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    labelLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.sp,
        lineHeight = 18.sp
    )
)

@Composable
fun ClipVaultTheme(
    seed: ThemeSeed = ThemeSeed.DYNAMIC,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme: ColorScheme = when {
        seed == ThemeSeed.DYNAMIC && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            dynamicDarkColorScheme(context)
        }
        seed == ThemeSeed.OCEAN -> OceanDarkScheme
        seed == ThemeSeed.SAGE -> SageDarkScheme
        seed == ThemeSeed.AMBER -> AmberDarkScheme
        else -> LavenderDarkScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = ClipVaultTypography,
        content = content
    )
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/data/ClipboardLinkMonitor.kt',
    name: 'ClipboardLinkMonitor.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Чтение буфера обмена при возврате фокуса в окно и распознавание ссылок YouTube, Instagram и Rutube.',
    content: `package com.clipvault.app.data

import android.content.ClipboardManager
import android.content.Context
import android.net.Uri

enum class VideoPlatform(val displayName: String) {
    YOUTUBE("YouTube"),
    INSTAGRAM("Instagram"),
    RUTUBE("Rutube")
}

data class DetectedVideoLink(
    val rawUrl: String,
    val canonicalUrl: String,
    val platform: VideoPlatform,
    val videoId: String
)

class ClipboardLinkMonitor(private val context: Context) {

    private var lastHandledUrl: String? = null

    fun inspectClipboardIfFresh(): DetectedVideoLink? {
        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            ?: return null
        if (!clipboard.hasPrimaryClip()) return null

        val clipText = clipboard.primaryClip
            ?.getItemAt(0)
            ?.coerceToText(context)
            ?.toString()
            ?.trim()
            ?: return null

        val extracted = extractSupportedLink(clipText) ?: return null
        if (extracted.canonicalUrl == lastHandledUrl) {
            return null
        }
        lastHandledUrl = extracted.canonicalUrl
        return extracted
    }

    fun markHandled(url: String) {
        lastHandledUrl = url
    }

    companion object {
        private val URL_REGEX = Regex("""https?://[^\\s"<>]+""")

        fun extractSupportedLink(input: String): DetectedVideoLink? {
            val candidate = URL_REGEX.find(input)?.value ?: return null
            val uri = runCatching { Uri.parse(candidate) }.getOrNull() ?: return null
            val host = uri.host?.lowercase() ?: return null

            return when {
                host == "youtu.be" -> {
                    val id = uri.pathSegments.firstOrNull()?.takeIf { it.length in 6..20 } ?: return null
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("youtube.com") -> {
                    val vId = uri.getQueryParameter("v")?.takeIf { it.length in 6..20 }
                    val segs = uri.pathSegments
                    val pathId = if (segs.size >= 2 && segs[0] in listOf("shorts", "embed", "live")) {
                        segs[1]
                    } else null
                    val id = vId ?: pathId ?: return null
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("instagram.com") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it in listOf("reel", "reels", "p", "tv") }
                    val code = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val kind = if (segs[idx] == "p") "p" else if (segs[idx] == "tv") "tv" else "reel"
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://www.instagram.com/$kind/$code/",
                        platform = VideoPlatform.INSTAGRAM,
                        videoId = code
                    )
                }
                host.endsWith("rutube.ru") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it == "video" || it == "shorts" }
                    val id = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val type = segs[idx]
                    DetectedVideoLink(
                        rawUrl = candidate,
                        canonicalUrl = "https://rutube.ru/$type/$id/",
                        platform = VideoPlatform.RUTUBE,
                        videoId = id
                    )
                }
                else -> null
            }
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/data/VideoExtractorRepository.kt',
    name: 'VideoExtractorRepository.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Извлечение видео в максимальном качестве через yt-dlp + FFmpeg (H.264/AAC MP4) и нативный API Rutube.',
    content: `package com.clipvault.app.data

import android.content.Context
import android.net.Uri
import com.yausername.youtubedl_android.YoutubeDL
import com.yausername.youtubedl_android.YoutubeDLRequest
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import okhttp3.OkHttpClient
import okhttp3.Request
import java.io.File
import java.util.concurrent.TimeUnit

enum class VideoQuality(val id: String, val label: String, val maxHeight: Int?) {
    UHD_4K("2160p", "2160p · 4K UHD", 2160),
    FHD_1080("1080p", "1080p · Full HD", 1080),
    HD_720("720p", "720p · HD", 720),
    AUDIO_M4A("audio", "Audio · M4A 256 kbps", null)
}

data class VideoMetadata(
    val title: String,
    val author: String,
    val description: String,
    val durationSec: Long,
    val thumbnailUrl: String?
)

data class DownloadProgressUpdate(
    val progress: Float,
    val stageLabel: String,
    val speedText: String,
    val etaText: String
)

class VideoExtractorRepository(
    private val context: Context,
    private val gallerySaver: GalleryMediaSaver
) {
    private val httpClient = OkHttpClient.Builder()
        .connectTimeout(15, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .build()

    private val json = Json { ignoreUnknownKeys = true }
    private val speedRegex = Regex("""(\\d+(?:\\.\\d+)?\\s*[KMG]i?B/s)""")

    suspend fun fetchMetadata(link: DetectedVideoLink): VideoMetadata = withContext(Dispatchers.IO) {
        if (link.platform == VideoPlatform.RUTUBE) {
            runCatching { fetchRutubeMetadata(link.videoId) }.getOrNull()?.let { return@withContext it }
        }

        val request = YoutubeDLRequest(link.canonicalUrl).apply {
            addOption("--skip-download")
            addOption("--no-playlist")
        }
        val info = runCatching { YoutubeDL.getInstance().getInfo(request) }.getOrNull()
        val title = info?.title ?: "\${link.platform.displayName} · \${link.videoId}"
        val author = info?.uploader ?: link.platform.displayName
        val description = info?.description?.takeIf { it.isNotBlank() }
            ?: "$title\nАвтор: $author\nИсточник: \${link.canonicalUrl}"

        VideoMetadata(
            title = title,
            author = author,
            description = description,
            durationSec = (info?.duration ?: 0).toLong(),
            thumbnailUrl = info?.thumbnail
        )
    }

    suspend fun downloadAndSaveToGallery(
        link: DetectedVideoLink,
        quality: VideoQuality,
        onProgress: (DownloadProgressUpdate) -> Unit
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
            val safePrefix = "cv_\${link.platform.name.lowercase()}_\${System.currentTimeMillis()}"
            val outputTemplate = File(cacheDir, "$safePrefix.%(ext)s").absolutePath

            val request = YoutubeDLRequest(link.canonicalUrl).apply {
                addOption("--no-playlist")
                addOption("--no-mtime")
                addOption("--concurrent-fragments", "4")
                addOption("--http-chunk-size", "10M")
                addOption("--buffer-size", "16K")
                addOption("-o", outputTemplate)

                if (quality == VideoQuality.AUDIO_M4A) {
                    addOption("-x")
                    addOption("--audio-format", "m4a")
                    addOption("--audio-quality", "0")
                } else {
                    val h = quality.maxHeight ?: 1080
                    // Приоритет H.264 + AAC внутри MP4 для 100% совместимости со встроенной галереей Android
                    addOption(
                        "-f",
                        "bestvideo[height<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                            "bestvideo[height<=$h]+bestaudio/best[height<=$h]"
                    )
                    addOption("--merge-output-format", "mp4")
                    addOption("--embed-metadata")
                }
            }

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.04f,
                    stageLabel = "Анализ потоков \${link.platform.displayName}...",
                    speedText = "Старт",
                    etaText = ""
                )
            )

            YoutubeDL.getInstance().execute(request, safePrefix) { progress, etaInSeconds, line ->
                val normalized = (progress / 100f).coerceIn(0.05f, 0.94f)
                val speed = speedRegex.find(line)?.value ?: ""
                val eta = if (etaInSeconds > 0) "~\${etaInSeconds}с" else ""
                val stage = if (progress >= 98f) "Сборка MP4 (FFmpeg)..." else "Загрузка видеопотока..."
                onProgress(
                    DownloadProgressUpdate(
                        progress = normalized,
                        stageLabel = stage,
                        speedText = speed,
                        etaText = eta
                    )
                )
            }

            val downloadedFile = cacheDir.listFiles()
                ?.firstOrNull { it.name.startsWith(safePrefix) && it.length() > 0 }
                ?: error("Итоговый медиафайл не найден после обработки")

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.96f,
                    stageLabel = "Сохранение в галерею...",
                    speedText = "MediaStore",
                    etaText = ""
                )
            )

            val isAudio = quality == VideoQuality.AUDIO_M4A
            val savedUri = gallerySaver.saveToPublicGallery(
                sourceFile = downloadedFile,
                displayName = downloadedFile.name,
                isAudio = isAudio
            )

            downloadedFile.delete()
            onProgress(
                DownloadProgressUpdate(
                    progress = 1f,
                    stageLabel = "Сохранено в галерею",
                    speedText = "Готово",
                    etaText = ""
                )
            )
            savedUri
        }
    }

    private fun fetchRutubeMetadata(videoId: String): VideoMetadata? {
        val req = Request.Builder()
            .url("https://rutube.ru/api/video/$videoId/?format=json")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content ?: "Rutube Видео"
            val author = root["author"]?.jsonObject?.get("name")?.jsonPrimitive?.content ?: "Rutube"
            val desc = root["description"]?.jsonPrimitive?.content?.takeIf { it.isNotBlank() }
                ?: "$title\nАвтор: $author"
            return VideoMetadata(
                title = title,
                author = author,
                description = desc,
                durationSec = root["duration"]?.jsonPrimitive?.content?.toLongOrNull() ?: 0L,
                thumbnailUrl = root["thumbnail_url"]?.jsonPrimitive?.content
            )
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/data/GalleryMediaSaver.kt',
    name: 'GalleryMediaSaver.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Запись MP4/M4A в MediaStore (Movies/ClipVault) с флагом IS_PENDING для мгновенного отображения в Галерее.',
    content: `package com.clipvault.app.data

import android.content.ContentValues
import android.content.Context
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import java.io.File

class GalleryMediaSaver(private val context: Context) {

    fun saveToPublicGallery(
        sourceFile: File,
        displayName: String,
        isAudio: Boolean
    ): Uri {
        val resolver = context.contentResolver
        val mimeType = if (isAudio) "audio/mp4" else "video/mp4"
        val relativeDir = if (isAudio) {
            "\${Environment.DIRECTORY_MUSIC}/ClipVault"
        } else {
            "\${Environment.DIRECTORY_MOVIES}/ClipVault"
        }

        val collectionUri = if (isAudio) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                MediaStore.Audio.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            } else {
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI
            }
        } else {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                MediaStore.Video.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
            } else {
                MediaStore.Video.Media.EXTERNAL_CONTENT_URI
            }
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = ContentValues().apply {
                put(MediaStore.MediaColumns.DISPLAY_NAME, displayName)
                put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
                put(MediaStore.MediaColumns.RELATIVE_PATH, relativeDir)
                put(MediaStore.MediaColumns.IS_PENDING, 1)
            }

            val itemUri = resolver.insert(collectionUri, values)
                ?: error("Не удалось создать запись в MediaStore")

            try {
                resolver.openOutputStream(itemUri)?.use { out ->
                    sourceFile.inputStream().use { input ->
                        input.copyTo(out, bufferSize = 64 * 1024)
                    }
                } ?: error("Ошибка открытия OutputStream для MediaStore")

                val publishValues = ContentValues().apply {
                    put(MediaStore.MediaColumns.IS_PENDING, 0)
                }
                resolver.update(itemUri, publishValues, null, null)
                return itemUri
            } catch (e: Throwable) {
                resolver.delete(itemUri, null, null)
                throw e
            }
        } else {
            @Suppress("DEPRECATION")
            val publicRoot = Environment.getExternalStoragePublicDirectory(
                if (isAudio) Environment.DIRECTORY_MUSIC else Environment.DIRECTORY_MOVIES
            )
            val targetDir = File(publicRoot, "ClipVault").apply { mkdirs() }
            val targetFile = File(targetDir, displayName)
            sourceFile.copyTo(targetFile, overwrite = true)

            MediaScannerConnection.scanFile(
                context,
                arrayOf(targetFile.absolutePath),
                arrayOf(mimeType),
                null
            )
            return Uri.fromFile(targetFile)
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/data/DownloadForegroundService.kt',
    name: 'DownloadForegroundService.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Foreground-сервис Android с уведомлением прогресса загрузки для стабильной работы в фоне.',
    content: `package com.clipvault.app.data

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat

class DownloadForegroundService : Service() {

    override fun onCreate() {
        super.onCreate()
        ensureChannel()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val title = intent?.getStringExtra(EXTRA_TITLE) ?: "Загрузка видео"
        val progress = intent?.getIntExtra(EXTRA_PROGRESS, 0) ?: 0

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(android.R.drawable.stat_sys_download)
            .setContentTitle(title)
            .setContentText(if (progress >= 100) "Сохранено в галерею" else "Загрузка: $progress%")
            .setOnlyAlertOnce(true)
            .setOngoing(progress < 100)
            .setProgress(100, progress, progress == 0)
            .build()

        startForeground(NOTIFICATION_ID, notification)
        return START_NOT_STICKY
    }

    override fun onBind(intent: Intent?): IBinder? = null

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                CHANNEL_ID,
                "Загрузки видео",
                NotificationManager.IMPORTANCE_LOW
            )
            getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        }
    }

    companion object {
        const val CHANNEL_ID = "clipvault_downloads"
        const val NOTIFICATION_ID = 4041
        const val EXTRA_TITLE = "extra_title"
        const val EXTRA_PROGRESS = "extra_progress"
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/ui/MainViewModel.kt',
    name: 'MainViewModel.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Управление состоянием очереди загрузок, модальным окном буфера обмена и настройками Material You.',
    content: `package com.clipvault.app.ui

import android.app.Application
import android.content.Intent
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clipvault.app.data.ClipboardLinkMonitor
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.DownloadForegroundService
import com.clipvault.app.data.GalleryMediaSaver
import com.clipvault.app.data.VideoExtractorRepository
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.theme.ThemeSeed
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.util.UUID

data class DownloadTaskUi(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val author: String = "",
    val description: String = "",
    val platform: VideoPlatform,
    val quality: VideoQuality,
    val progress: Float = 0f,
    val stageLabel: String = "Подготовка...",
    val speedText: String = "",
    val etaText: String = "",
    val isCompleted: Boolean = false,
    val error: String? = null,
    val galleryUri: Uri? = null,
    val thumbnailUrl: String? = null
)

data class MainUiState(
    val inputUrl: String = "",
    val clipboardPromptLink: DetectedVideoLink? = null,
    val clipboardMetadata: VideoMetadata? = null,
    val isLoadingMetadata: Boolean = false,
    val selectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val autoDetectClipboard: Boolean = true,
    val themeSeed: ThemeSeed = ThemeSeed.DYNAMIC,
    val tasks: List<DownloadTaskUi> = emptyList(),
    val activePlayerTask: DownloadTaskUi? = null
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val clipboardMonitor = ClipboardLinkMonitor(application)
    private val gallerySaver = GalleryMediaSaver(application)
    private val repository = VideoExtractorRepository(application, gallerySaver)

    private val _uiState = MutableStateFlow(MainUiState())
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    fun onUrlInputChange(value: String) {
        _uiState.update { it.copy(inputUrl = value) }
    }

    fun onWindowFocusGained() {
        if (!_uiState.value.autoDetectClipboard) return
        val freshLink = clipboardMonitor.inspectClipboardIfFresh() ?: return
        presentDownloadPrompt(freshLink)
    }

    fun onSharedTextReceived(sharedText: String) {
        val link = ClipboardLinkMonitor.extractSupportedLink(sharedText) ?: return
        clipboardMonitor.markHandled(link.canonicalUrl)
        presentDownloadPrompt(link)
    }

    fun inspectManualUrl() {
        val link = ClipboardLinkMonitor.extractSupportedLink(_uiState.value.inputUrl) ?: return
        presentDownloadPrompt(link)
    }

    fun dismissClipboardPrompt() {
        _uiState.update {
            it.copy(clipboardPromptLink = null, clipboardMetadata = null, isLoadingMetadata = false)
        }
    }

    fun openPlayer(task: DownloadTaskUi) {
        _uiState.update { it.copy(activePlayerTask = task) }
    }

    fun closePlayer() {
        _uiState.update { it.copy(activePlayerTask = null) }
    }

    fun selectQuality(quality: VideoQuality) {
        _uiState.update { it.copy(selectedQuality = quality) }
    }

    fun setAutoDetectClipboard(enabled: Boolean) {
        _uiState.update { it.copy(autoDetectClipboard = enabled) }
    }

    fun setThemeSeed(seed: ThemeSeed) {
        _uiState.update { it.copy(themeSeed = seed) }
    }

    private fun presentDownloadPrompt(link: DetectedVideoLink) {
        _uiState.update {
            it.copy(
                clipboardPromptLink = link,
                clipboardMetadata = null,
                isLoadingMetadata = true
            )
        }
        viewModelScope.launch {
            val meta = runCatching { repository.fetchMetadata(link) }.getOrNull()
            _uiState.update {
                it.copy(clipboardMetadata = meta, isLoadingMetadata = false)
            }
        }
    }

    fun startDownloadFromPrompt() {
        val link = _uiState.value.clipboardPromptLink ?: return
        val meta = _uiState.value.clipboardMetadata
        val quality = _uiState.value.selectedQuality
        dismissClipboardPrompt()

        val task = DownloadTaskUi(
            title = meta?.title ?: "\${link.platform.displayName} · \${link.videoId}",
            author = meta?.author ?: link.platform.displayName,
            description = meta?.description ?: link.canonicalUrl,
            platform = link.platform,
            quality = quality,
            thumbnailUrl = meta?.thumbnailUrl
        )

        _uiState.update { it.copy(tasks = listOf(task) + it.tasks, inputUrl = "") }

        viewModelScope.launch {
            val app = getApplication<Application>()
            val serviceIntent = Intent(app, DownloadForegroundService::class.java).apply {
                putExtra(DownloadForegroundService.EXTRA_TITLE, task.title)
                putExtra(DownloadForegroundService.EXTRA_PROGRESS, 0)
            }
            runCatching { ContextCompat.startForegroundService(app, serviceIntent) }

            try {
                val result = repository.downloadAndSaveToGallery(link, quality) { update ->
                    val percent = (update.progress * 100).toInt().coerceIn(0, 100)
                    runCatching {
                        app.startService(
                            Intent(app, DownloadForegroundService::class.java).apply {
                                putExtra(DownloadForegroundService.EXTRA_TITLE, task.title)
                                putExtra(DownloadForegroundService.EXTRA_PROGRESS, percent)
                            }
                        )
                    }
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == task.id) {
                                    item.copy(
                                        progress = update.progress,
                                        stageLabel = update.stageLabel,
                                        speedText = update.speedText,
                                        etaText = update.etaText
                                    )
                                } else item
                            }
                        )
                    }
                }

                result.onSuccess { uri ->
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == task.id) {
                                    item.copy(
                                        progress = 1f,
                                        isCompleted = true,
                                        stageLabel = "Сохранено в Movies/ClipVault",
                                        speedText = "Готово",
                                        etaText = "",
                                        galleryUri = uri
                                    )
                                } else item
                            }
                        )
                    }
                }.onFailure { err ->
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == task.id) {
                                    item.copy(
                                        error = err.localizedMessage ?: "Ошибка загрузки",
                                        stageLabel = "Сбой загрузки"
                                    )
                                } else item
                            }
                        )
                    }
                }
            } finally {
                app.stopService(Intent(app, DownloadForegroundService::class.java))
            }
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/MainActivity.kt',
    name: 'MainActivity.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Точка входа: Edge-to-Edge Material 3 NavigationBar, перехват буфера обмена и автоматический BottomSheet.',
    content: `package com.clipvault.app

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
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/ui/screens/HomeScreen.kt',
    name: 'HomeScreen.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Главный экран, подробная полоса загрузки с процентами/скоростью и предпросмотр с копированием описания.',
    content: `package com.clipvault.app.ui.screens

import android.widget.Toast
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil.compose.AsyncImage
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainUiState

@Composable
fun HomeScreen(
    state: MainUiState,
    modifier: Modifier = Modifier,
    onUrlChange: (String) -> Unit,
    onInspectClick: () -> Unit,
    onCheckClipboard: () -> Unit,
    onOpenPlayer: (DownloadTaskUi) -> Unit
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Text(
                    text = "ClipVault",
                    style = MaterialTheme.typography.headlineMedium,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = "YouTube · Instagram Reels · Rutube — прямо в галерею",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(24.dp),
                color = MaterialTheme.colorScheme.surfaceContainer,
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
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        placeholder = { Text("Вставьте ссылку на видео...") }
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        FilledTonalButton(
                            onClick = onCheckClipboard,
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Icon(Icons.Rounded.ContentPaste, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Из буфера")
                        }

                        Button(
                            onClick = onInspectClick,
                            enabled = state.inputUrl.isNotBlank(),
                            modifier = Modifier.weight(1f),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Icon(Icons.Rounded.Download, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Скачать")
                        }
                    }
                }
            }
        }

        if (state.tasks.isNotEmpty()) {
            item {
                Text(
                    text = "Активные и недавние загрузки",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onBackground
                )
            }
            items(state.tasks, key = { it.id }) { task ->
                DownloadTaskCard(task = task, onOpenPlayer = onOpenPlayer)
            }
        }
    }
}

@Composable
private fun DownloadTaskCard(
    task: DownloadTaskUi,
    onOpenPlayer: (DownloadTaskUi) -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    val percent = (task.progress * 100).toInt().coerceIn(0, 100)

    Surface(
        shape = RoundedCornerShape(20.dp),
        color = MaterialTheme.colorScheme.surfaceContainerLow,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = task.title,
                style = MaterialTheme.typography.titleMedium,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis
            )
            Text(
                text = "\${task.platform.displayName} · \${task.quality.label}",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )

            if (!task.isCompleted && task.error == null) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = task.stageLabel,
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.primary
                        )
                        Text(
                            text = "$percent%",
                            style = MaterialTheme.typography.labelLarge,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    LinearProgressIndicator(
                        progress = { task.progress },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(RoundedCornerShape(999.dp))
                    )
                    if (task.speedText.isNotEmpty() || task.etaText.isNotEmpty()) {
                        Text(
                            text = listOf(task.speedText, task.etaText)
                                .filter { it.isNotEmpty() }
                                .joinToString(" · "),
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            } else if (task.isCompleted) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    FilledTonalButton(
                        onClick = { onOpenPlayer(task) },
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.PlayArrow, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Смотреть")
                    }
                    OutlinedButton(
                        onClick = {
                            clipboard.setText(AnnotatedString(task.description))
                            Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                        },
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(Icons.Rounded.ContentCopy, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text("Описание")
                    }
                }
            } else if (task.error != null) {
                Text(
                    text = task.error,
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.error
                )
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ClipboardPromptSheet(
    link: DetectedVideoLink,
    metadata: VideoMetadata?,
    isLoading: Boolean,
    selectedQuality: VideoQuality,
    onSelectQuality: (VideoQuality) -> Unit,
    onConfirmDownload: () -> Unit,
    onDismiss: () -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = MaterialTheme.colorScheme.surfaceContainerHigh
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            Text(
                text = "Найдена ссылка в буфере обмена",
                style = MaterialTheme.typography.titleLarge
            )

            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surfaceContainer
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    AsyncImage(
                        model = metadata?.thumbnailUrl,
                        contentDescription = null,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .size(width = 96.dp, height = 60.dp)
                            .clip(RoundedCornerShape(12.dp))
                    )
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (isLoading) "Получение метаданных..." else (metadata?.title ?: link.canonicalUrl),
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = "\${link.platform.displayName} · \${metadata?.author ?: link.videoId}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }

            metadata?.description?.takeIf { it.isNotBlank() }?.let { desc ->
                Surface(
                    shape = RoundedCornerShape(16.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer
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
                                color = MaterialTheme.colorScheme.onSurfaceVariant
                            )
                            TextButton(
                                onClick = {
                                    clipboard.setText(AnnotatedString(desc))
                                    Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                                }
                            ) {
                                Text("Копировать")
                            }
                        }
                        Text(
                            text = desc,
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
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
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
                VideoQuality.entries.forEach { quality ->
                    val active = quality == selectedQuality
                    Surface(
                        onClick = { onSelectQuality(quality) },
                        shape = RoundedCornerShape(14.dp),
                        color = if (active) {
                            MaterialTheme.colorScheme.primaryContainer
                        } else {
                            MaterialTheme.colorScheme.surfaceContainer
                        }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = quality.label,
                                color = if (active) {
                                    MaterialTheme.colorScheme.onPrimaryContainer
                                } else {
                                    MaterialTheme.colorScheme.onSurface
                                }
                            )
                            RadioButton(selected = active, onClick = { onSelectQuality(quality) })
                        }
                    }
                }
            }

            Button(
                onClick = onConfirmDownload,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("Скачать в галерею")
            }
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/app/src/main/java/com/clipvault/app/ui/screens/GalleryScreen.kt',
    name: 'GalleryScreen.kt & InAppPlayer',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Галерея, встроенный видеоплеер на Jetpack Media3 (ExoPlayer) и копирование описания внутри приложения.',
    content: `package com.clipvault.app.ui.screens

import android.content.Intent
import android.widget.Toast
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.OpenInNew
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView
import com.clipvault.app.ui.DownloadTaskUi
import com.clipvault.app.ui.MainUiState
import com.clipvault.app.ui.theme.ThemeSeed

@Composable
fun GalleryScreen(
    tasks: List<DownloadTaskUi>,
    modifier: Modifier = Modifier,
    onOpenPlayer: (DownloadTaskUi) -> Unit
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Text(
                text = "Галерея ClipVault",
                style = MaterialTheme.typography.headlineMedium
            )
            Text(
                text = "Путь на устройстве: Movies/ClipVault",
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        if (tasks.isEmpty()) {
            item {
                Surface(
                    shape = RoundedCornerShape(20.dp),
                    color = MaterialTheme.colorScheme.surfaceContainer,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Скачанные ролики появятся здесь: их можно смотреть прямо в приложении или в системной галерее.",
                        modifier = Modifier.padding(20.dp),
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
        }

        items(tasks, key = { it.id }) { item ->
            Surface(
                onClick = { onOpenPlayer(item) },
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surfaceContainerLow,
                modifier = Modifier.fillMaxWidth()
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
                            text = item.title,
                            style = MaterialTheme.typography.titleMedium,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "\${item.platform.displayName} · \${item.quality.label}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Spacer(Modifier.width(12.dp))
                    FilledTonalIconButton(onClick = { onOpenPlayer(item) }) {
                        Icon(Icons.Rounded.PlayArrow, contentDescription = "Смотреть")
                    }
                }
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun InAppVideoPlayerSheet(
    task: DownloadTaskUi,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current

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
        containerColor = MaterialTheme.colorScheme.surfaceContainerHigh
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
                AndroidView(
                    factory = { ctx ->
                        PlayerView(ctx).apply {
                            player = exoPlayer
                            useController = true
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(16f / 9f)
                        .clip(RoundedCornerShape(18.dp))
                )
            }

            Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(text = task.title, style = MaterialTheme.typography.titleLarge)
                Text(
                    text = "\${task.platform.displayName} · \${task.quality.label}",
                    style = MaterialTheme.typography.bodyMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant
                )
            }

            Surface(
                shape = RoundedCornerShape(18.dp),
                color = MaterialTheme.colorScheme.surfaceContainer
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
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                    Text(
                        text = task.description.ifBlank { "Описание отсутствует" },
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Button(
                        onClick = {
                            clipboard.setText(AnnotatedString(task.description))
                            Toast.makeText(context, "Описание скопировано", Toast.LENGTH_SHORT).show()
                        },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(14.dp)
                    ) {
                        Icon(Icons.Rounded.ContentCopy, contentDescription = null)
                        Spacer(Modifier.width(8.dp))
                        Text("Скопировать описание")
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
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(14.dp)
                ) {
                    Icon(Icons.Rounded.OpenInNew, contentDescription = null)
                    Spacer(Modifier.width(8.dp))
                    Text("Открыть в системной галерее")
                }
            }
        }
    }
}

@Composable
fun SettingsScreen(
    state: MainUiState,
    modifier: Modifier = Modifier,
    onToggleAutoClipboard: (Boolean) -> Unit,
    onSelectSeed: (ThemeSeed) -> Unit
) {
    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
        contentPadding = PaddingValues(vertical = 20.dp)
    ) {
        item {
            Text(
                text = "Настройки и тема",
                style = MaterialTheme.typography.headlineMedium
            )
        }

        item {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = MaterialTheme.colorScheme.surfaceContainer
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Авто-перехват из буфера", style = MaterialTheme.typography.titleMedium)
                        Text(
                            "Предлагать скачивание при открытии приложения со ссылкой в буфере",
                            style = MaterialTheme.typography.bodyMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Switch(
                        checked = state.autoDetectClipboard,
                        onCheckedChange = onToggleAutoClipboard
                    )
                }
            }
        }

        item {
            Text("Палитра Material You (Dark)", style = MaterialTheme.typography.titleMedium)
        }

        items(ThemeSeed.entries) { seed ->
            val selected = state.themeSeed == seed
            Surface(
                onClick = { onSelectSeed(seed) },
                shape = RoundedCornerShape(16.dp),
                color = if (selected) {
                    MaterialTheme.colorScheme.primaryContainer
                } else {
                    MaterialTheme.colorScheme.surfaceContainerLow
                }
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(seed.label)
                    RadioButton(selected = selected, onClick = { onSelectSeed(seed) })
                }
            }
        }
    }
}
`,
  },
  {
    path: 'ClipVault-Android/README.md',
    name: 'README.md',
    group: 'Docs',
    language: 'markdown',
    summary: 'Инструкция по открытию проекта в Android Studio Ladybug+ и сборке APK.',
    content: `# ClipVault — Kotlin Material You Video Downloader

Приложение для Android (Kotlin + Jetpack Compose + Material 3 / Material You), предназначенное для загрузки видео в высоком качестве (до 4K MP4) с **YouTube**, **Instagram (Reels/Posts)** и **Rutube** и автоматического сохранения в системную галерею (\`Movies/ClipVault\`).

## Ключевые возможности
1. **Material You Dark Theme**: поддержка \`dynamicDarkColorScheme\` на Android 12+ (цвета адаптируются под обои рабочего стола) и 4 встроенные тональные палитры.
2. **Автоопределение ссылок из буфера обмена**: в \`MainActivity.onWindowFocusChanged\` выполняется безопасное чтение \`ClipboardManager\` (совместимо с ограничениями Android 10–15) и автоматическое открытие \`ModalBottomSheet\` с выбором качества.
3. **Высокое качество и совместимость с галереей**: \`youtubedl-android\` + \`FFmpeg\` объединяют лучший поток видео (H.264/HEVC) и аудио (AAC) в контейнер \`.mp4\`, а \`GalleryMediaSaver\` записывает файл через \`MediaStore\` с \`IS_PENDING = 1 -> 0\`.
4. **Меню «Поделиться»**: можно отправить ссылку напрямую из приложений YouTube, Instagram или Rutube в ClipVault.

## Сборка APK на GitHub Actions (без Android Studio)
1. Распакуйте архив и загрузите **содержимое** папки \`ClipVault-Android\` в корень вашего репозитория на GitHub (чтобы папка \`.github/workflows\` находилась в корне репозитория).
2. После \`git push\` откройте вкладку **Actions → Build Android APK**.
3. Скачайте собранный файл из секции **Artifacts → ClipVault-APKs** (\`app-arm64-v8a-debug.apk\` для современных телефонов или \`app-universal-debug.apk\`).
4. При создании тега вида \`v1.0.0\` APK автоматически прикрепится в **GitHub Releases**.

## Локальная сборка в Android Studio
1. Откройте папку \`ClipVault-Android\` в **Android Studio Ladybug (2024.2)** или новее.
2. Дождитесь синхронизации Gradle и нажмите **Run** (\`Shift + F10\`).
`,
  },
];
