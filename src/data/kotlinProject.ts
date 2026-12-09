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
    path: '.github/workflows/android-apk.yml',
    name: 'android-apk.yml',
    group: 'GitHub CI/CD',
    language: 'yaml',
    summary: 'GitHub Actions: автосборка единого Debug APK (app-debug.apk) на каждый push в любую ветку или тег.',
    content: `name: Build Android APK

on: [push, pull_request, workflow_dispatch]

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

      - name: Accept Android SDK licenses
        run: |
          yes | sdkmanager --licenses > /dev/null || true

      - name: Setup Gradle 8.10.2
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: 8.10.2

      - name: Build Single Debug APK
        run: |
          if [ -f ./gradlew ]; then
            chmod +x ./gradlew
            ./gradlew assembleDebug --no-daemon --stacktrace
          else
            gradle assembleDebug --no-daemon --stacktrace
          fi

      - name: Upload Debug APK Artifact
        uses: actions/upload-artifact@v4
        with:
          name: ClipVault-Debug-APK-\${{ github.ref_name }}-\${{ github.run_number }}
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error

      - name: Publish GitHub Release on Tag
        if: startsWith(github.ref, 'refs/tags/v')
        uses: softprops/action-gh-release@v2
        with:
          files: app/build/outputs/apk/debug/app-debug.apk`,
  },
  {
    path: 'gradle.properties',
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
    path: 'settings.gradle.kts',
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
    path: 'gradle/libs.versions.toml',
    name: 'libs.versions.toml',
    group: 'Gradle & Manifest',
    language: 'toml',
    summary: 'Каталог версий Compose BOM, Material 3, Media3 (ExoPlayer/Transformer), Coroutines, OkHttp, Coil и youtubedl-android.',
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
androidx-media3-transformer = { group = "androidx.media3", name = "media3-transformer", version.ref = "media3" }
androidx-media3-effect = { group = "androidx.media3", name = "media3-effect", version.ref = "media3" }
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
    path: 'build.gradle.kts',
    name: 'build.gradle.kts',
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
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    group: 'Gradle & Manifest',
    language: 'kotlin',
    summary: 'Конфигурация модуля :app (SDK 35, единый Debug APK, Media3 ExoPlayer & Transformer, Material 3).',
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
    implementation(libs.androidx.media3.transformer)
    implementation(libs.androidx.media3.effect)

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
    path: 'app/src/main/AndroidManifest.xml',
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
    path: 'app/proguard-rules.pro',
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
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml',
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
    path: 'app/src/main/res/drawable/ic_launcher_background.xml',
    name: 'ic_launcher_background.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Неоновый многослойный градиентный фон адаптивной иконки (фиолетовый, маджента, циан).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Deep cosmic violet-indigo base gradient -->
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="0"
                android:startY="0"
                android:endX="108"
                android:endY="108">
                <item android:offset="0.0" android:color="#FF24124A" />
                <item android:offset="0.52" android:color="#FF161338" />
                <item android:offset="1.0" android:color="#FF091B36" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Upper-left neon magenta aura -->
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="radial"
                android:centerX="22"
                android:centerY="20"
                android:gradientRadius="68">
                <item android:offset="0.0" android:color="#B8FF2E88" />
                <item android:offset="0.55" android:color="#409D4EDD" />
                <item android:offset="1.0" android:color="#0024124A" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Lower-right electric cyan aura -->
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="radial"
                android:centerX="88"
                android:centerY="88"
                android:gradientRadius="70">
                <item android:offset="0.0" android:color="#B000E5FF" />
                <item android:offset="0.55" android:color="#380088FF" />
                <item android:offset="1.0" android:color="#00091B36" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Subtle warm golden highlight near top-right -->
    <path android:pathData="M0,0h108v108h-108z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="radial"
                android:centerX="86"
                android:centerY="18"
                android:gradientRadius="46">
                <item android:offset="0.0" android:color="#55FF9E44" />
                <item android:offset="1.0" android:color="#0024124A" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Geometric diagonal light sheen ribbons -->
    <path
        android:fillColor="#14FFFFFF"
        android:pathData="M-12,34 L48,-12 L68,-12 L-12,54 Z" />
    <path
        android:fillColor="#0DFFFFFF"
        android:pathData="M56,120 L120,68 L120,90 L80,120 Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_foreground.xml',
    name: 'ic_launcher_foreground.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Детализированный стеклянный медиаплеер с неоновой рамкой, индикаторами площадок и светящейся стрелкой загрузки.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">

    <!-- Soft ambient shadow beneath main glass tile (safe zone 24..84) -->
    <path
        android:fillColor="#88050312"
        android:pathData="M39,29 L69,29 A15,15 0 0,1 84,44 L84,72 A15,15 0 0,1 69,87 L39,87 A15,15 0 0,1 24,72 L24,44 A15,15 0 0,1 39,29 Z" />

    <!-- Outer iridescent neon gradient border tile -->
    <path android:pathData="M39,25 L69,25 A15,15 0 0,1 84,40 L84,68 A15,15 0 0,1 69,83 L39,83 A15,15 0 0,1 24,68 L24,40 A15,15 0 0,1 39,25 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="24"
                android:startY="25"
                android:endX="84"
                android:endY="83">
                <item android:offset="0.0" android:color="#FFFF4B91" />
                <item android:offset="0.35" android:color="#FFFF9F43" />
                <item android:offset="0.68" android:color="#FF9B5DE5" />
                <item android:offset="1.0" android:color="#FF00F5D4" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Inner dark glass vault surface (uniform 3dp glowing rim) -->
    <path android:pathData="M39,28 L69,28 A12,12 0 0,1 81,40 L81,68 A12,12 0 0,1 69,80 L39,80 A12,12 0 0,1 27,68 L27,40 A12,12 0 0,1 39,28 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="27"
                android:startY="28"
                android:endX="81"
                android:endY="80">
                <item android:offset="0.0" android:color="#FF251A4B" />
                <item android:offset="0.55" android:color="#FF171334" />
                <item android:offset="1.0" android:color="#FF0F1B33" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Specular top glass sheen -->
    <path
        android:fillColor="#26FFFFFF"
        android:pathData="M39,28 L69,28 A12,12 0 0,1 81,40 L81,44 Q54,36 27,44 L27,40 A12,12 0 0,1 39,28 Z" />

    <!-- Top platform indicator dots inside frame (YouTube, Instagram, Rutube) -->
    <path
        android:fillColor="#FFFF3B5C"
        android:pathData="M35.5,33.5 m-2.1,0 a2.1,2.1 0 1,0 4.2,0 a2.1,2.1 0 1,0 -4.2,0" />
    <path
        android:fillColor="#FFFFB703"
        android:pathData="M41.5,33.5 m-2.1,0 a2.1,2.1 0 1,0 4.2,0 a2.1,2.1 0 1,0 -4.2,0" />
    <path
        android:fillColor="#FF00E5FF"
        android:pathData="M47.5,33.5 m-2.1,0 a2.1,2.1 0 1,0 4.2,0 a2.1,2.1 0 1,0 -4.2,0" />

    <!-- Mini video header progress accent line -->
    <path
        android:fillColor="#29FFFFFF"
        android:pathData="M54,32.3 L73,32.3 A1.2,1.2 0 0,1 74.2,33.5 L74.2,33.5 A1.2,1.2 0 0,1 73,34.7 L54,34.7 A1.2,1.2 0 0,1 52.8,33.5 L52.8,33.5 A1.2,1.2 0 0,1 54,32.3 Z" />
    <path android:pathData="M54,32.3 L65.5,32.3 A1.2,1.2 0 0,1 66.7,33.5 L66.7,33.5 A1.2,1.2 0 0,1 65.5,34.7 L54,34.7 A1.2,1.2 0 0,1 52.8,33.5 L52.8,33.5 A1.2,1.2 0 0,1 54,32.3 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="53"
                android:startY="33"
                android:endX="67"
                android:endY="33">
                <item android:offset="0.0" android:color="#FF00F5D4" />
                <item android:offset="1.0" android:color="#FF00BBF9" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Luminous play emblem backdrop -->
    <path
        android:fillColor="#55060410"
        android:pathData="M42.5,41.8 C40.5,40.6 38,42.0 38,44.4 L38,67.6 C38,70.0 40.5,71.4 42.5,70.2 L62.8,58.6 C64.8,57.4 64.8,54.6 62.8,53.4 Z" />

    <!-- Vibrant sunset-coral to gold Play Triangle -->
    <path android:pathData="M42.5,39.8 C40.5,38.6 38,40.0 38,42.4 L38,65.6 C38,68.0 40.5,69.4 42.5,68.2 L62.8,56.6 C64.8,55.4 64.8,52.6 62.8,51.4 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="38"
                android:startY="39"
                android:endX="63"
                android:endY="67">
                <item android:offset="0.0" android:color="#FFFF3D77" />
                <item android:offset="0.5" android:color="#FFFF7B54" />
                <item android:offset="1.0" android:color="#FFFFD166" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Specular bevel highlight inside Play Triangle -->
    <path
        android:fillColor="#48FFFFFF"
        android:pathData="M41.8,41.3 C40.7,40.6 39.5,41.3 39.5,42.5 L39.5,53.5 L60.5,53.0 Z" />

    <!-- Dark protective halo behind the overlapping Download Badge for crisp readability -->
    <path
        android:fillColor="#FF14112E"
        android:pathData="M65,55.5 m-14,0 a14,14 0 1,0 28,0 a14,14 0 1,0 -28,0" />

    <!-- Glowing cyan-mint circular Download Badge -->
    <path android:pathData="M65,55.5 m-11.5,0 a11.5,11.5 0 1,0 23,0 a11.5,11.5 0 1,0 -23,0">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="55"
                android:startY="45"
                android:endX="75"
                android:endY="66">
                <item android:offset="0.0" android:color="#FF56FFFF" />
                <item android:offset="0.55" android:color="#FF00D2FF" />
                <item android:offset="1.0" android:color="#FF3A86FF" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Glossy white inner download arrow + tray inside cyan badge -->
    <path
        android:fillColor="#FF0D142B"
        android:pathData="M65,48.5 C65.8,48.5 66.5,49.2 66.5,50 L66.5,56.2 L69.1,53.6 C69.7,53.0 70.6,53.0 71.2,53.6 C71.8,54.2 71.8,55.1 71.2,55.7 L66.1,60.8 C65.5,61.4 64.5,61.4 63.9,60.8 L58.8,55.7 C58.2,55.1 58.2,54.2 58.8,53.6 C59.4,53.0 60.3,53.0 60.9,53.6 L63.5,56.2 L63.5,50 C63.5,49.2 64.2,48.5 65,48.5 Z M59.5,62.3 L70.5,62.3 C71.2,62.3 71.8,62.9 71.8,63.6 C71.8,64.3 71.2,64.9 70.5,64.9 L59.5,64.9 C58.8,64.9 58.2,64.3 58.2,63.6 C58.2,62.9 58.8,62.3 59.5,62.3 Z" />

    <!-- Bottom vault gallery dock accent bar -->
    <path android:pathData="M35,73.5 L73,73.5 A1.5,1.5 0 0,1 74.5,75 L74.5,75 A1.5,1.5 0 0,1 73,76.5 L35,76.5 A1.5,1.5 0 0,1 33.5,75 L33.5,75 A1.5,1.5 0 0,1 35,73.5 Z">
        <aapt:attr name="android:fillColor">
            <gradient
                android:type="linear"
                android:startX="33.5"
                android:startY="75"
                android:endX="74.5"
                android:endY="75">
                <item android:offset="0.0" android:color="#FFFF4B91" />
                <item android:offset="0.5" android:color="#FF9B5DE5" />
                <item android:offset="1.0" android:color="#FF00F5D4" />
            </gradient>
        </aapt:attr>
    </path>

    <!-- Crisp star glint in upper-right corner of glass frame -->
    <path
        android:fillColor="#E6FFFFFF"
        android:pathData="M71.5,37.5 L72.5,40.0 L75.0,41.0 L72.5,42.0 L71.5,44.5 L70.5,42.0 L68.0,41.0 L70.5,40.0 Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/drawable/ic_launcher_monochrome.xml',
    name: 'ic_launcher_monochrome.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Монохромный силуэт для тематических иконок Android 13+ Material You.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <!-- Outlined glass tile silhouette for Android 13+ Material You themed icons -->
    <path
        android:strokeColor="#FFFFFFFF"
        android:strokeWidth="4.2"
        android:pathData="M39,27 L69,27 A13,13 0 0,1 82,40 L82,68 A13,13 0 0,1 69,81 L39,81 A13,13 0 0,1 26,68 L26,40 A13,13 0 0,1 39,27 Z" />
    <!-- Crisp centered Play + Download arrow silhouette without overlap -->
    <path
        android:fillColor="#FFFFFFFF"
        android:pathData="M40.5,40.5 C38.8,39.5 36.8,40.7 36.8,42.7 L36.8,61.3 C36.8,63.3 38.8,64.5 40.5,63.5 L55.2,54.2 C56.8,53.2 56.8,50.8 55.2,49.8 Z M64,41.5 C65.1,41.5 66,42.4 66,43.5 L66,54.2 L68.8,51.4 C69.6,50.6 70.8,50.6 71.6,51.4 C72.4,52.2 72.4,53.4 71.6,54.2 L65.4,60.4 C64.6,61.2 63.4,61.2 62.6,60.4 L56.4,54.2 C55.6,53.4 55.6,52.2 56.4,51.4 C57.2,50.6 58.4,50.6 59.2,51.4 L62,54.2 L62,43.5 C62,42.4 62.9,41.5 64,41.5 Z M36.5,68.5 L71.5,68.5 A2,2 0 0,1 73.5,70.5 A2,2 0 0,1 71.5,72.5 L36.5,72.5 A2,2 0 0,1 34.5,70.5 A2,2 0 0,1 36.5,68.5 Z" />
</vector>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml',
    name: 'ic_launcher.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Адаптивная иконка приложения (Material You / Android 8+).',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml',
    name: 'ic_launcher_round.xml',
    group: 'Gradle & Manifest',
    language: 'xml',
    summary: 'Круглая адаптивная иконка приложения.',
    content: `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />
</adaptive-icon>
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/ClipVaultApp.kt',
    name: 'ClipVaultApp.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Инициализация YoutubeDL и FFmpeg при старте процесса приложения с защитой от гонок.',
    content: `package com.clipvault.app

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
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/ui/theme/Theme.kt',
    name: 'Theme.kt',
    group: 'Material You Theme',
    language: 'kotlin',
    summary: 'Неоновый стекломорфизм (Cyan · Green · Red) поверх живого шейдерного фона LiquidWaveBackgroundView.',
    content: `package com.clipvault.app.ui.theme

import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.ColorScheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView

object NeonTokens {
    val DeepSpace = Color(0xFF050813)
    val GlassBase = Color(0xBD0D162C)
    val GlassElevated = Color(0xD9111C38)
    val GlassField = Color(0x99070D1D)
    val GlassSheet = Color(0xF2091124)

    val Cyan = Color(0xFF00E5FF)
    val SkyBlue = Color(0xFF38BDF8)
    val Green = Color(0xFF00FF9D)
    val Red = Color(0xFFFF2E63)

    val TextPrimary = Color(0xFFF3F7FF)
    val TextSecondary = Color(0xFFA7B7D6)
    val SpecularTop = Color(0x28FFFFFF)
}

@Immutable
data class NeonGlassPalette(
    val primaryAccent: Color = NeonTokens.Cyan,
    val secondaryAccent: Color = NeonTokens.Green,
    val dangerAccent: Color = NeonTokens.Red,
    val glassSurface: Color = NeonTokens.GlassBase,
    val glassElevated: Color = NeonTokens.GlassElevated,
    val borderBrush: Brush = Brush.linearGradient(
        colors = listOf(
            NeonTokens.Cyan.copy(alpha = 0.55f),
            NeonTokens.Green.copy(alpha = 0.35f),
            NeonTokens.Red.copy(alpha = 0.45f)
        )
    )
)

val LocalNeonPalette = staticCompositionLocalOf { NeonGlassPalette() }

enum class ThemeSeed(val label: String, val accent: Color, val secondary: Color, val tertiary: Color) {
    NEON_TRIAD(
        label = "Неон-триада (Голубой · Зелёный · Красный)",
        accent = Color(0xFF00E5FF),
        secondary = Color(0xFF00FF9D),
        tertiary = Color(0xFFFF2E63)
    ),
    NEON_CYAN(
        label = "Голубой неон (Стекло)",
        accent = Color(0xFF38BDF8),
        secondary = Color(0xFF00FF9D),
        tertiary = Color(0xFFFF2E63)
    ),
    NEON_GREEN(
        label = "Неоновый изумруд",
        accent = Color(0xFF00FF9D),
        secondary = Color(0xFF00E5FF),
        tertiary = Color(0xFFFF2E63)
    ),
    NEON_RED(
        label = "Красный импульс",
        accent = Color(0xFFFF2E63),
        secondary = Color(0xFF00E5FF),
        tertiary = Color(0xFF00FF9D)
    ),
    DYNAMIC(
        label = "Системная (Material You)",
        accent = Color(0xFF7DD3FC),
        secondary = Color(0xFF00FF9D),
        tertiary = Color(0xFFFF2E63)
    )
}

private val NeonTriadScheme = darkColorScheme(
    primary = NeonTokens.Cyan,
    onPrimary = Color(0xFF03141F),
    primaryContainer = Color(0xFF0B354D),
    onPrimaryContainer = Color(0xFFD5F9FF),
    secondary = NeonTokens.Green,
    onSecondary = Color(0xFF021C11),
    secondaryContainer = Color(0xFF0B3B2B),
    onSecondaryContainer = Color(0xFFC8FFE8),
    tertiary = NeonTokens.Red,
    onTertiary = Color(0xFFFFFFFF),
    tertiaryContainer = Color(0xFF471225),
    onTertiaryContainer = Color(0xFFFFD6E0),
    background = NeonTokens.DeepSpace,
    onBackground = NeonTokens.TextPrimary,
    surface = Color(0xFF0B1224),
    onSurface = NeonTokens.TextPrimary,
    surfaceContainerLow = Color(0xB30D162C),
    surfaceContainer = Color(0xCC111D38),
    surfaceContainerHigh = Color(0xEA152242),
    surfaceVariant = Color(0xFF1D2B4A),
    onSurfaceVariant = NeonTokens.TextSecondary,
    outline = Color(0xFF34517A),
    outlineVariant = Color(0x4000E5FF),
    error = NeonTokens.Red,
    onError = Color.White
)

private val NeonCyanScheme = NeonTriadScheme.copy(
    primary = NeonTokens.SkyBlue,
    primaryContainer = Color(0xFF0E3252),
    onPrimaryContainer = Color(0xFFE0F2FE)
)

private val NeonGreenScheme = NeonTriadScheme.copy(
    primary = NeonTokens.Green,
    onPrimary = Color(0xFF031A10),
    primaryContainer = Color(0xFF0B3E2B),
    onPrimaryContainer = Color(0xFFD2FFEC),
    secondary = NeonTokens.Cyan,
    secondaryContainer = Color(0xFF0B354D),
    onSecondaryContainer = Color(0xFFD5F9FF)
)

private val NeonRedScheme = NeonTriadScheme.copy(
    primary = NeonTokens.Red,
    onPrimary = Color.White,
    primaryContainer = Color(0xFF4F1228),
    onPrimaryContainer = Color(0xFFFFD9E2),
    secondary = NeonTokens.Cyan,
    secondaryContainer = Color(0xFF0B354D),
    onSecondaryContainer = Color(0xFFD5F9FF)
)

private val ClipVaultTypography = Typography(
    headlineMedium = TextStyle(
        fontWeight = FontWeight.Bold,
        fontSize = 27.sp,
        lineHeight = 33.sp,
        letterSpacing = (-0.4).sp
    ),
    titleLarge = TextStyle(
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp
    ),
    titleMedium = TextStyle(
        fontWeight = FontWeight.SemiBold,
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
    seed: ThemeSeed = ThemeSeed.NEON_TRIAD,
    content: @Composable () -> Unit
) {
    val context = LocalContext.current
    val colorScheme: ColorScheme = when {
        seed == ThemeSeed.DYNAMIC && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> {
            dynamicDarkColorScheme(context).copy(
                background = NeonTokens.DeepSpace,
                surface = Color(0xFF0B1224),
                surfaceContainerLow = Color(0xB30D162C),
                surfaceContainer = Color(0xCC111D38),
                surfaceContainerHigh = Color(0xEA152242)
            )
        }
        seed == ThemeSeed.NEON_CYAN -> NeonCyanScheme
        seed == ThemeSeed.NEON_GREEN -> NeonGreenScheme
        seed == ThemeSeed.NEON_RED -> NeonRedScheme
        else -> NeonTriadScheme
    }

    val neonPalette = NeonGlassPalette(
        primaryAccent = seed.accent,
        secondaryAccent = seed.secondary,
        dangerAccent = seed.tertiary,
        borderBrush = Brush.linearGradient(
            colors = listOf(
                seed.accent.copy(alpha = 0.52f),
                seed.secondary.copy(alpha = 0.34f),
                seed.tertiary.copy(alpha = 0.44f)
            )
        )
    )

    CompositionLocalProvider(LocalNeonPalette provides neonPalette) {
        MaterialTheme(
            colorScheme = colorScheme,
            typography = ClipVaultTypography,
            content = content
        )
    }
}

@Composable
fun NeonGlassBackdrop(
    modifier: Modifier = Modifier,
    content: @Composable BoxScope.() -> Unit
) {
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(NeonTokens.DeepSpace)
    ) {
        AndroidView(
            factory = { ctx -> LiquidWaveBackgroundView(ctx) },
            modifier = Modifier.fillMaxSize()
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0x47050813))
        )
        content()
    }
}

@Composable
fun NeonGlassCard(
    modifier: Modifier = Modifier,
    shape: Shape = RoundedCornerShape(22.dp),
    borderColors: List<Color> = listOf(
        NeonTokens.Cyan.copy(alpha = 0.45f),
        NeonTokens.Green.copy(alpha = 0.25f),
        NeonTokens.Red.copy(alpha = 0.35f)
    ),
    borderWidth: Dp = 1.dp,
    glassAlpha: Float = 0.72f,
    onClick: (() -> Unit)? = null,
    content: @Composable ColumnScope.() -> Unit
) {
    val border = BorderStroke(borderWidth, Brush.linearGradient(colors = borderColors))
    val bgBrush = Brush.verticalGradient(
        colors = listOf(
            Color(0xFF152344).copy(alpha = glassAlpha),
            Color(0xFF0A1123).copy(alpha = (glassAlpha + 0.08f).coerceAtMost(0.92f))
        )
    )

    if (onClick != null) {
        Surface(
            onClick = onClick,
            shape = shape,
            color = Color.Transparent,
            border = border,
            modifier = modifier
        ) {
            Column(modifier = Modifier.background(bgBrush), content = content)
        }
    } else {
        Surface(
            shape = shape,
            color = Color.Transparent,
            border = border,
            modifier = modifier
        ) {
            Column(modifier = Modifier.background(bgBrush), content = content)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/ui/theme/LiquidWaveBackgroundView.kt',
    name: 'LiquidWaveBackgroundView.kt',
    group: 'Material You Theme',
    language: 'kotlin',
    summary: 'Анимированный AGSL RuntimeShader фон (Android 13+) со сглаженным центром и запасным RadialGradient для Android 8–12.',
    content: `package com.clipvault.app.ui.theme

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RadialGradient
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import android.util.AttributeSet
import android.view.Choreographer
import android.view.View
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/**
 * Единые монотонные часы для всех экземпляров LiquidWaveBackgroundView,
 * чтобы при переходах между экранами волны и цвет не прыгали в начало.
 */
private object LiquidWaveClock {
    val startNanos: Long = System.nanoTime()
    fun elapsedSeconds(): Double = (System.nanoTime() - startNanos) / 1_000_000_000.0
}

class LiquidWaveBackgroundView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null,
    defStyleAttr: Int = 0,
) : View(context, attrs, defStyleAttr) {

    private data class WavePalette(
        val c1: FloatArray,
        val c2: FloatArray,
        val c3: FloatArray,
    )

    var isLightTheme: Boolean = false
        set(value) {
            if (field != value) {
                field = value
                invalidate()
            }
        }

    private val shaderPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val fallbackPaint = Paint(Paint.ANTI_ALIAS_FLAG)

    private val runtimeShader: RuntimeShader? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        RuntimeShader(CLIPVAULT_LIQUID_WAVE_AGSL)
    } else {
        null
    }

    private val c1Cur = FloatArray(3)
    private val c2Cur = FloatArray(3)
    private val c3Cur = FloatArray(3)

    private var isAnimating = false

    private val frameCallback = object : Choreographer.FrameCallback {
        override fun doFrame(frameTimeNanos: Long) {
            if (!isAnimating) return
            invalidate()
            Choreographer.getInstance().postFrameCallback(this)
        }
    }

    init {
        setWillNotDraw(false)
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        updateAnimationState()
    }

    override fun onDetachedFromWindow() {
        stopAnimation()
        super.onDetachedFromWindow()
    }

    override fun onVisibilityChanged(changedView: View, visibility: Int) {
        super.onVisibilityChanged(changedView, visibility)
        updateAnimationState()
    }

    override fun onWindowVisibilityChanged(visibility: Int) {
        super.onWindowVisibilityChanged(visibility)
        updateAnimationState()
    }

    private fun updateAnimationState() {
        val shouldRun = isAttachedToWindow && isShown && windowVisibility == VISIBLE
        if (shouldRun) startAnimation() else stopAnimation()
    }

    private fun startAnimation() {
        if (isAnimating) return
        isAnimating = true
        Choreographer.getInstance().postFrameCallback(frameCallback)
    }

    private fun stopAnimation() {
        if (!isAnimating) return
        isAnimating = false
        Choreographer.getInstance().removeFrameCallback(frameCallback)
    }

    private fun computeCurrentColors(timeSec: Double) {
        val palettes = if (isLightTheme) LIGHT_PALETTES else DARK_PALETTES
        val cyclePos = (timeSec / PALETTE_DURATION_SEC) % palettes.size
        val idxA = cyclePos.toInt() % palettes.size
        val idxB = (idxA + 1) % palettes.size
        val rawFrac = (cyclePos - idxA).toFloat()
        val t = (0.5 - 0.5 * cos(rawFrac * PI)).toFloat()

        val pA = palettes[idxA]
        val pB = palettes[idxB]
        for (i in 0..2) {
            c1Cur[i] = pA.c1[i] + (pB.c1[i] - pA.c1[i]) * t
            c2Cur[i] = pA.c2[i] + (pB.c2[i] - pA.c2[i]) * t
            c3Cur[i] = pA.c3[i] + (pB.c3[i] - pA.c3[i]) * t
        }
    }

    override fun onDraw(canvas: Canvas) {
        val w = width.toFloat()
        val h = height.toFloat()
        if (w <= 4f || h <= 4f) return

        val timeSec = LiquidWaveClock.elapsedSeconds()
        computeCurrentColors(timeSec)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && runtimeShader != null) {
            val t = timeSec.toFloat()
            val flowX = (sin(timeSec * 0.065) * 0.85 + cos(timeSec * 0.037) * 0.45).toFloat()
            val flowY = (cos(timeSec * 0.055) * 0.85 + sin(timeSec * 0.031) * 0.45).toFloat()

            runtimeShader.setFloatUniform("iResolution", w, h)
            runtimeShader.setFloatUniform("iTime", t)
            runtimeShader.setFloatUniform("iFlow", flowX, flowY)
            runtimeShader.setFloatUniform("iLightMode", if (isLightTheme) 1.0f else 0.0f)
            runtimeShader.setFloatUniform("c1", c1Cur[0], c1Cur[1], c1Cur[2])
            runtimeShader.setFloatUniform("c2", c2Cur[0], c2Cur[1], c2Cur[2])
            runtimeShader.setFloatUniform("c3", c3Cur[0], c3Cur[1], c3Cur[2])

            shaderPaint.shader = runtimeShader
            canvas.drawRect(0f, 0f, w, h, shaderPaint)
        } else {
            drawFallbackCanvas(canvas, w, h, timeSec.toFloat())
        }
    }

    private fun drawFallbackCanvas(canvas: Canvas, w: Float, h: Float, timeSec: Float) {
        val baseColor = if (isLightTheme) Color.rgb(244, 241, 234) else Color.rgb(5, 7, 14)
        canvas.drawColor(baseColor)

        val phase = timeSec * 0.14f
        val maxDim = maxOf(w, h)
        val alpha1 = if (isLightTheme) 90 else 155
        val alpha2 = if (isLightTheme) 75 else 130

        val col1 = Color.argb(alpha1, (c1Cur[0] * 255).toInt(), (c1Cur[1] * 255).toInt(), (c1Cur[2] * 255).toInt())
        val col2 = Color.argb(alpha2, (c2Cur[0] * 255).toInt(), (c2Cur[1] * 255).toInt(), (c2Cur[2] * 255).toInt())

        val x1 = w * (0.50f + 0.24f * cos(phase))
        val y1 = h * (0.42f + 0.18f * sin(phase * 1.15f))
        val r1 = maxDim * 0.78f
        fallbackPaint.shader = RadialGradient(x1, y1, r1, col1, Color.TRANSPARENT, Shader.TileMode.CLAMP)
        canvas.drawCircle(x1, y1, r1, fallbackPaint)

        val x2 = w * (0.48f + 0.26f * sin(phase * 0.8f + 1.4f))
        val y2 = h * (0.58f + 0.18f * cos(phase * 0.9f))
        val r2 = maxDim * 0.75f
        fallbackPaint.shader = RadialGradient(x2, y2, r2, col2, Color.TRANSPARENT, Shader.TileMode.CLAMP)
        canvas.drawCircle(x2, y2, r2, fallbackPaint)
    }

    companion object {
        private const val PALETTE_DURATION_SEC = 22.0

        private fun rgb(hex: Int): FloatArray = floatArrayOf(
            ((hex shr 16) and 0xFF) / 255f,
            ((hex shr 8) and 0xFF) / 255f,
            (hex and 0xFF) / 255f,
        )

        private val DARK_PALETTES = listOf(
            WavePalette(rgb(0x00E5FF), rgb(0x00FF9D), rgb(0xFF2E63)), // Голубой -> Изумруд -> Красный неон
            WavePalette(rgb(0x00E5FF), rgb(0x7C4DFF), rgb(0x3D5AFE)), // Циан -> Фиолет -> Индиго
            WavePalette(rgb(0xFF2E63), rgb(0xD500F9), rgb(0x00E5FF)), // Красный -> Пурпур -> Голубой
            WavePalette(rgb(0x00F5D4), rgb(0x00B0FF), rgb(0x651FFF)), // Изумруд -> Небо -> Индиго
            WavePalette(rgb(0xFFB000), rgb(0xFF2E63), rgb(0x8E24AA)), // Янтарь -> Красный -> Слива
        )

        private val LIGHT_PALETTES = listOf(
            WavePalette(rgb(0x64B5F6), rgb(0xB39DDB), rgb(0x80DEEA)),
            WavePalette(rgb(0xCE93D8), rgb(0xF48FB1), rgb(0x9FA8DA)),
            WavePalette(rgb(0xFFCC80), rgb(0xFFAB91), rgb(0xCE93D8)),
            WavePalette(rgb(0x80CBC4), rgb(0x81D4FA), rgb(0xB39DDB)),
        )

        private const val CLIPVAULT_LIQUID_WAVE_AGSL = """
            uniform float2 iResolution;
            uniform float iTime;
            uniform float2 iFlow;
            uniform float iLightMode;
            uniform float3 c1;
            uniform float3 c2;
            uniform float3 c3;

            half4 main(float2 fragCoord) {
                float2 uv = fragCoord / max(iResolution, float2(1.0));
                float aspect = iResolution.x / max(iResolution.y, 1.0);
                // Строгий центр экрана
                float2 p = float2((uv.x - 0.5) * aspect, uv.y - 0.50);

                // Медленное медитативное течение
                float t = iTime * 0.14;

                // Искривление пространства (жидкий шёлк) по всему экрану
                float2 q = p + iFlow * 0.45;
                q.x += 0.34 * sin(q.y * 2.8 + t * 1.1) + 0.16 * cos(q.x * 2.2 - t * 0.7);
                q.y += 0.32 * cos(q.x * 2.6 - t * 0.9) + 0.14 * sin(q.y * 2.5 + t * 0.8);

                float2 r = q;
                r.x += 0.24 * sin(q.y * 4.0 - t * 1.2 + 1.2);
                r.y += 0.24 * cos(q.x * 3.8 + t * 0.95 + 0.6);

                // Перетекание трёх цветов текущей палитры
                float m1 = 0.5 + 0.5 * sin(r.x * 2.1 + r.y * 1.7 + t);
                float m2 = 0.5 + 0.5 * cos(r.x * 1.8 - r.y * 2.2 - t * 0.8);
                float3 baseCol = mix(c1, c2, m1);
                baseCol = mix(baseCol, c3, m2 * 0.55);

                // Тонкие светящиеся «жилки» каустики
                float w1 = abs(sin(r.x * 3.2 + r.y * 2.5 + t * 0.85));
                float w2 = abs(sin(r.x * 2.2 - r.y * 3.4 - t * 1.0 + 1.7));
                float ridge1 = pow(clamp(1.0 - w1, 0.0, 1.0), 6.5);
                float ridge2 = pow(clamp(1.0 - w2, 0.0, 1.0), 7.5);
                float veins = (ridge1 * 0.58 + ridge2 * 0.40);

                // Мягкое фоновое свечение без резкого узла в центре экрана
                float dist = length(p);
                float angle = atan(p.y, p.x);
                float radialFade = smoothstep(0.08, 0.58, dist);
                float rays = pow(0.5 + 0.5 * sin(angle * 5.0 + r.x * 0.6 + t * 0.5), 3.0) * 0.10 * radialFade;

                // Полное заполнение экрана с мягкой круговой виньеткой от центра
                float vignette = 1.0 - smoothstep(0.32, 1.35, dist) * 0.38;

                float3 darkResult = (baseCol * (0.48 + rays) + mix(baseCol, float3(1.0), 0.52) * veins * 0.78) * vignette;
                float3 lightBase = float3(0.957, 0.945, 0.918);
                float3 lightResult = mix(lightBase, baseCol * 0.95 + float3(0.12) * veins, 0.36 * vignette);

                float3 color = mix(darkResult, lightResult, iLightMode);
                return half4(clamp(color, 0.0, 1.0), 1.0);
            }
        """
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/data/ClipboardLinkMonitor.kt',
    name: 'ClipboardLinkMonitor.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Надёжное чтение буфера обмена и распознавание ссылок YouTube, Instagram, TikTok, VK Видео, X и Rutube.',
    content: `package com.clipvault.app.data

import android.content.ClipboardManager
import android.content.Context
import android.net.Uri

enum class VideoPlatform(val displayName: String, val folderName: String) {
    YOUTUBE("YouTube", "YouTube"),
    INSTAGRAM("Instagram", "Instagram"),
    RUTUBE("Rutube", "Rutube"),
    TIKTOK("TikTok", "TikTok"),
    VK("VK Видео", "VK"),
    X("X (Twitter)", "X")
}

data class DetectedVideoLink(
    val rawUrl: String,
    val canonicalUrl: String,
    val platform: VideoPlatform,
    val videoId: String
)

sealed interface ClipboardInspectResult {
    data class Found(val link: DetectedVideoLink) : ClipboardInspectResult
    data class Unsupported(val text: String) : ClipboardInspectResult
    data object Empty : ClipboardInspectResult
}

class ClipboardLinkMonitor(private val context: Context) {

    private var lastHandledUrl: String? = null

    fun inspectClipboardIfFresh(): DetectedVideoLink? {
        val result = readAndParseClipboard()
        val found = (result as? ClipboardInspectResult.Found)?.link ?: return null
        if (found.canonicalUrl == lastHandledUrl) {
            return null
        }
        lastHandledUrl = found.canonicalUrl
        return found
    }

    fun inspectClipboardForce(): ClipboardInspectResult {
        val result = readAndParseClipboard()
        if (result is ClipboardInspectResult.Found) {
            lastHandledUrl = result.link.canonicalUrl
        }
        return result
    }

    fun markHandled(url: String) {
        lastHandledUrl = url
    }

    private fun readAndParseClipboard(): ClipboardInspectResult {
        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as? ClipboardManager
            ?: return ClipboardInspectResult.Empty
        if (!clipboard.hasPrimaryClip()) return ClipboardInspectResult.Empty

        val clip = clipboard.primaryClip ?: return ClipboardInspectResult.Empty
        if (clip.itemCount <= 0) return ClipboardInspectResult.Empty

        val candidates = buildList {
            for (i in 0 until clip.itemCount) {
                val item = clip.getItemAt(i) ?: continue
                item.uri?.toString()?.takeIf { it.isNotBlank() }?.let { add(it) }
                item.text?.toString()?.takeIf { it.isNotBlank() }?.let { add(it) }
                item.htmlText?.takeIf { it.isNotBlank() }?.let { add(it) }
                runCatching { item.coerceToText(context)?.toString() }
                    .getOrNull()
                    ?.takeIf { it.isNotBlank() }
                    ?.let { add(it) }
            }
        }

        if (candidates.isEmpty()) return ClipboardInspectResult.Empty

        for (candidate in candidates) {
            val link = extractSupportedLink(candidate)
            if (link != null) {
                return ClipboardInspectResult.Found(link)
            }
        }

        val firstText = candidates.firstOrNull()?.trim().orEmpty()
        return if (firstText.isBlank()) {
            ClipboardInspectResult.Empty
        } else {
            ClipboardInspectResult.Unsupported(firstText)
        }
    }

    companion object {
        private val URL_REGEX = Regex(
            """(?:https?://)?(?:www\\.|m\\.|music\\.|vm\\.|vt\\.|mobile\\.)?(?:youtube\\.com|youtu\\.be|instagram\\.com|rutube\\.ru|tiktok\\.com|vk\\.com|vk\\.ru|vkvideo\\.ru|x\\.com|twitter\\.com|fxtwitter\\.com|vxtwitter\\.com)/[^\\s"<>]+""",
            RegexOption.IGNORE_CASE
        )

        private val VK_ID_REGEX = Regex("""(video|clip)(-?\\d+_\\d+)""", RegexOption.IGNORE_CASE)

        fun extractSupportedLink(input: String): DetectedVideoLink? {
            val rawMatch = URL_REGEX.find(input)?.value ?: return null
            val cleaned = rawMatch.trimEnd('.', ',', ';', '!', '?', ')', ']', '"', '\\'')
            val normalized = if (cleaned.startsWith("http://", ignoreCase = true) ||
                cleaned.startsWith("https://", ignoreCase = true)
            ) {
                cleaned
            } else {
                "https://$cleaned"
            }

            val uri = runCatching { Uri.parse(normalized) }.getOrNull() ?: return null
            val host = uri.host?.lowercase() ?: return null

            return when {
                host == "youtu.be" -> {
                    val id = uri.pathSegments.firstOrNull()?.takeIf { it.length in 6..20 } ?: return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("youtube.com") -> {
                    val vId = uri.getQueryParameter("v")?.takeIf { it.length in 6..20 }
                    val segs = uri.pathSegments
                    val pathId = if (segs.size >= 2 && segs[0] in listOf("shorts", "embed", "live", "v")) {
                        segs[1]
                    } else null
                    val id = vId ?: pathId ?: return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.youtube.com/watch?v=$id",
                        platform = VideoPlatform.YOUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("instagram.com") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    if (segs[0] == "share" && segs.size >= 2) {
                        val id = segs.last()
                        return DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = normalized.substringBefore("?"),
                            platform = VideoPlatform.INSTAGRAM,
                            videoId = id
                        )
                    }
                    val idx = segs.indexOfFirst { it in listOf("reel", "reels", "p", "tv") }
                    val code = if (idx >= 0 && idx + 1 < segs.size) segs[idx + 1] else return null
                    val kind = when (segs[idx]) {
                        "p" -> "p"
                        "tv" -> "tv"
                        else -> "reel"
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://www.instagram.com/$kind/$code/",
                        platform = VideoPlatform.INSTAGRAM,
                        videoId = code
                    )
                }
                host.endsWith("rutube.ru") -> {
                    val segs = uri.pathSegments
                    val idx = segs.indexOfFirst { it == "video" || it == "shorts" }
                    if (idx < 0 || idx + 1 >= segs.size) return null
                    val type = segs[idx]
                    val isPrivate = segs.getOrNull(idx + 1) == "private" && idx + 2 < segs.size
                    val id = if (isPrivate) segs[idx + 2] else segs[idx + 1]
                    val privateKey = uri.getQueryParameter("p")
                    val canonical = if (isPrivate && !privateKey.isNullOrBlank()) {
                        "https://rutube.ru/video/private/$id/?p=$privateKey"
                    } else {
                        "https://rutube.ru/$type/$id/"
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = canonical,
                        platform = VideoPlatform.RUTUBE,
                        videoId = id
                    )
                }
                host.endsWith("tiktok.com") -> {
                    val segs = uri.pathSegments
                    if (segs.isEmpty()) return null
                    val videoIdx = segs.indexOf("video")
                    val id = when {
                        videoIdx >= 0 && videoIdx + 1 < segs.size -> segs[videoIdx + 1]
                        else -> segs.lastOrNull()?.takeIf { it.isNotBlank() } ?: return null
                    }
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = normalized.substringBefore("?"),
                        platform = VideoPlatform.TIKTOK,
                        videoId = id
                    )
                }
                host.endsWith("vk.com") || host.endsWith("vk.ru") || host.endsWith("vkvideo.ru") -> {
                    val zParam = uri.getQueryParameter("z")
                    val match = (zParam?.let { VK_ID_REGEX.find(it) }) ?: VK_ID_REGEX.find(normalized)
                    if (match != null) {
                        val kind = match.groupValues[1].lowercase()
                        val numericId = match.groupValues[2]
                        val domain = if (host.endsWith("vkvideo.ru")) "vkvideo.ru" else "vk.com"
                        DetectedVideoLink(
                            rawUrl = normalized,
                            canonicalUrl = "https://$domain/$kind$numericId",
                            platform = VideoPlatform.VK,
                            videoId = "\${kind}$numericId"
                        )
                    } else {
                        val oid = uri.getQueryParameter("oid")
                        val vid = uri.getQueryParameter("id")
                        if (!oid.isNullOrBlank() && !vid.isNullOrBlank()) {
                            DetectedVideoLink(
                                rawUrl = normalized,
                                canonicalUrl = "https://vk.com/video\${oid}_$vid",
                                platform = VideoPlatform.VK,
                                videoId = "video\${oid}_$vid"
                            )
                        } else null
                    }
                }
                host.endsWith("x.com") || host.endsWith("twitter.com") ||
                    host == "fxtwitter.com" || host == "vxtwitter.com" -> {
                    val segs = uri.pathSegments
                    val statusIdx = segs.indexOf("status")
                    val statusId = if (statusIdx >= 0 && statusIdx + 1 < segs.size) {
                        segs[statusIdx + 1].takeWhile { it.isDigit() }
                    } else null
                    if (statusId.isNullOrBlank()) return null
                    DetectedVideoLink(
                        rawUrl = normalized,
                        canonicalUrl = "https://x.com/i/status/$statusId",
                        platform = VideoPlatform.X,
                        videoId = statusId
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
    path: 'app/src/main/java/com/clipvault/app/data/VideoExtractorRepository.kt',
    name: 'VideoExtractorRepository.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Многопоточное извлечение до 4K (вкл. TikTok без вотермарки, VK, X, Instagram) с повтором и oEmbed.',
    content: `package com.clipvault.app.data

import android.content.Context
import android.net.Uri
import com.clipvault.app.ClipVaultApp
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
import java.net.URLEncoder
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
        .followRedirects(true)
        .followSslRedirects(true)
        .build()

    private val json = Json { ignoreUnknownKeys = true }
    private val speedRegex = Regex("""(\\d+(?:\\.\\d+)?\\s*[KMG]i?B/s)""")

    suspend fun fetchMetadata(link: DetectedVideoLink): VideoMetadata = withContext(Dispatchers.IO) {
        val targetUrl = resolveTargetUrl(link)

        if (link.platform == VideoPlatform.RUTUBE) {
            runCatching { fetchRutubeMetadata(link.videoId) }.getOrNull()?.let { return@withContext it }
        }

        if (link.platform == VideoPlatform.TIKTOK) {
            runCatching { fetchTikTokOEmbed(targetUrl) }.getOrNull()?.let { return@withContext it }
        }

        val youtubeFallbackThumb = if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/\${link.videoId}/hqdefault.jpg"
        } else null

        val info = runCatching {
            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            val request = YoutubeDLRequest(targetUrl).apply {
                addOption("--skip-download")
                addOption("--no-playlist")
                addOption("--no-warnings")
            }
            YoutubeDL.getInstance().getInfo(request)
        }.getOrNull()

        val ytOEmbed = if (info == null && link.platform == VideoPlatform.YOUTUBE) {
            runCatching { fetchYoutubeOEmbed(targetUrl) }.getOrNull()
        } else null

        val title = info?.title
            ?: ytOEmbed?.first
            ?: "\${link.platform.displayName} · \${link.videoId}"
        val author = info?.uploader
            ?: ytOEmbed?.second
            ?: link.platform.displayName
        val description = info?.description?.takeIf { it.isNotBlank() }
            ?: "$title\\nАвтор: $author\\nИсточник: $targetUrl"
        val thumb = info?.thumbnail?.takeIf { it.isNotBlank() }
            ?: ytOEmbed?.third
            ?: youtubeFallbackThumb

        VideoMetadata(
            title = title,
            author = author,
            description = description,
            durationSec = (info?.duration ?: 0).toLong(),
            thumbnailUrl = thumb
        )
    }

    suspend fun downloadAndSaveToGallery(
        link: DetectedVideoLink,
        quality: VideoQuality,
        folderSubdir: String? = null,
        onProgress: (DownloadProgressUpdate) -> Unit
    ): Result<Uri> = withContext(Dispatchers.IO) {
        runCatching {
            onProgress(
                DownloadProgressUpdate(
                    progress = 0.03f,
                    stageLabel = "Подготовка движка...",
                    speedText = "Старт",
                    etaText = ""
                )
            )

            ClipVaultApp.ensureInitialized(context, tryUpdate = false)
            val targetUrl = resolveTargetUrl(link)

            val cacheDir = File(context.cacheDir, "clipvault_tmp").apply { mkdirs() }
            val safePrefix = "cv_\${link.platform.name.lowercase()}_\${System.currentTimeMillis()}"
            val outputTemplate = File(cacheDir, "$safePrefix.%(ext)s").absolutePath

            onProgress(
                DownloadProgressUpdate(
                    progress = 0.04f,
                    stageLabel = "Анализ потоков \${link.platform.displayName}...",
                    speedText = "Поиск...",
                    etaText = ""
                )
            )

            var lastErrorLine: String? = null
            val firstAttempt = runCatching {
                val request = buildDownloadRequest(
                    link = link,
                    targetUrl = targetUrl,
                    outputTemplate = outputTemplate,
                    quality = quality,
                    compatibilityFallback = false
                )
                executeWithProgress(request, safePrefix, onProgress) { line ->
                    if (line.contains("ERROR:", ignoreCase = true)) {
                        lastErrorLine = line.substringAfter("ERROR:", line).trim()
                    }
                }
            }

            if (firstAttempt.isFailure) {
                cacheDir.listFiles()
                    ?.filter { it.name.startsWith(safePrefix) }
                    ?.forEach { it.delete() }

                onProgress(
                    DownloadProgressUpdate(
                        progress = 0.05f,
                        stageLabel = "Обновление правил и повтор...",
                        speedText = "Повтор",
                        etaText = ""
                    )
                )

                ClipVaultApp.forceUpdateExtractor(context)

                val fallbackAttempt = runCatching {
                    val fallbackRequest = buildDownloadRequest(
                        link = link,
                        targetUrl = targetUrl,
                        outputTemplate = outputTemplate,
                        quality = quality,
                        compatibilityFallback = true
                    )
                    executeWithProgress(fallbackRequest, "\${safePrefix}_fb", onProgress) { line ->
                        if (line.contains("ERROR:", ignoreCase = true)) {
                            lastErrorLine = line.substringAfter("ERROR:", line).trim()
                        }
                    }
                }

                fallbackAttempt.getOrElse { err ->
                    val detail = lastErrorLine
                        ?: err.localizedMessage
                        ?: firstAttempt.exceptionOrNull()?.localizedMessage
                        ?: "Не удалось скачать видео"
                    throw IllegalStateException(formatReadableError(detail))
                }
            }

            val downloadedFile = cacheDir.listFiles()
                ?.firstOrNull {
                    it.name.startsWith(safePrefix) &&
                        !it.name.endsWith(".part") &&
                        !it.name.endsWith(".ytdl") &&
                        it.length() > 0
                }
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
                isAudio = isAudio,
                folderSubdir = folderSubdir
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

    private fun buildDownloadRequest(
        link: DetectedVideoLink,
        targetUrl: String,
        outputTemplate: String,
        quality: VideoQuality,
        compatibilityFallback: Boolean
    ): YoutubeDLRequest = YoutubeDLRequest(targetUrl).apply {
        addOption("--no-playlist")
        addOption("--no-mtime")
        addOption("--no-part")
        addOption("--retries", "5")
        addOption("--fragment-retries", "5")
        addOption("--geo-bypass")
        if (!compatibilityFallback) {
            addOption("--concurrent-fragments", "4")
            addOption("--http-chunk-size", "10M")
            addOption("--buffer-size", "16K")
        }
        addOption("-o", outputTemplate)

        if (quality == VideoQuality.AUDIO_M4A) {
            addOption("-x")
            addOption("--audio-format", "m4a")
            addOption("--audio-quality", "0")
        } else {
            val h = quality.maxHeight ?: 1080
            val formatSpec = when {
                compatibilityFallback -> "bestvideo+bestaudio/best"
                link.platform == VideoPlatform.TIKTOK -> {
                    // Предпочитаем чистый поток без водяного знака TikTok
                    "best[format_id!*=-watermark][vcodec^=avc1][height<=$h]/" +
                        "best[format_id!*=-watermark][height<=$h]/" +
                        "bestvideo[height<=$h]+bestaudio/best[height<=$h]/best"
                }
                else -> {
                    "bestvideo[height<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                        "bestvideo[width<=$h][vcodec^=avc1]+bestaudio[acodec^=mp4a]/" +
                        "bestvideo[height<=$h]+bestaudio/" +
                        "bestvideo[width<=$h]+bestaudio/" +
                        "best[height<=$h]/best[width<=$h]/bestvideo+bestaudio/best"
                }
            }
            addOption("-f", formatSpec)
            addOption("--merge-output-format", "mp4")
            if (!compatibilityFallback) {
                addOption("--embed-metadata")
            }
        }
    }

    private fun executeWithProgress(
        request: YoutubeDLRequest,
        processId: String,
        onProgress: (DownloadProgressUpdate) -> Unit,
        onLogLine: (String) -> Unit
    ) {
        YoutubeDL.getInstance().execute(request, processId) { progress, etaInSeconds, line ->
            onLogLine(line)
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
    }

    private fun resolveTargetUrl(link: DetectedVideoLink): String {
        val shouldFollowShortLink =
            (link.platform == VideoPlatform.INSTAGRAM && link.canonicalUrl.contains("/share/")) ||
                (link.platform == VideoPlatform.TIKTOK && (link.canonicalUrl.contains("vm.tiktok.com") || link.canonicalUrl.contains("vt.tiktok.com") || link.canonicalUrl.contains("/t/")))

        if (shouldFollowShortLink) {
            val resolved = runCatching {
                val req = Request.Builder()
                    .url(link.canonicalUrl)
                    .header("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36")
                    .build()
                httpClient.newCall(req).execute().use { resp ->
                    resp.request.url.toString().substringBefore("?")
                }
            }.getOrNull()
            if (!resolved.isNullOrBlank()) {
                return resolved
            }
        }
        return link.canonicalUrl
    }

    private fun formatReadableError(raw: String): String {
        val clean = raw.replace("com.yausername.youtubedl_android.YoutubeDLException:", "").trim()
        return when {
            clean.contains("Sign in to confirm", ignoreCase = true) ||
                clean.contains("login required", ignoreCase = true) ->
                "Видео требует авторизации на площадке"
            clean.contains("Requested format is not available", ignoreCase = true) ->
                "Нужное качество недоступно для этого ролика"
            clean.contains("Unable to download webpage", ignoreCase = true) ||
                clean.contains("Failed to resolve", ignoreCase = true) ->
                "Нет доступа к площадке (проверьте интернет или VPN)"
            else -> clean.take(180)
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
                ?: "$title\\nАвтор: $author"
            return VideoMetadata(
                title = title,
                author = author,
                description = desc,
                durationSec = root["duration"]?.jsonPrimitive?.content?.toLongOrNull() ?: 0L,
                thumbnailUrl = root["thumbnail_url"]?.jsonPrimitive?.content
            )
        }
    }

    private fun fetchTikTokOEmbed(canonicalUrl: String): VideoMetadata? {
        val encoded = URLEncoder.encode(canonicalUrl, "UTF-8")
        val req = Request.Builder()
            .url("https://www.tiktok.com/oembed?url=$encoded")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content?.takeIf { it.isNotBlank() } ?: "TikTok Видео"
            val author = root["author_name"]?.jsonPrimitive?.content ?: "TikTok"
            val thumb = root["thumbnail_url"]?.jsonPrimitive?.content
            return VideoMetadata(
                title = title,
                author = author,
                description = "$title\\nАвтор: @$author\\nИсточник: $canonicalUrl",
                durationSec = 0L,
                thumbnailUrl = thumb
            )
        }
    }

    private fun fetchYoutubeOEmbed(canonicalUrl: String): Triple<String, String, String?>? {
        val encoded = URLEncoder.encode(canonicalUrl, "UTF-8")
        val req = Request.Builder()
            .url("https://www.youtube.com/oembed?url=$encoded&format=json")
            .header("User-Agent", "Mozilla/5.0 (Android 14; Mobile)")
            .build()
        httpClient.newCall(req).execute().use { resp ->
            if (!resp.isSuccessful) return null
            val body = resp.body?.string() ?: return null
            val root = json.parseToJsonElement(body).jsonObject
            val title = root["title"]?.jsonPrimitive?.content ?: return null
            val author = root["author_name"]?.jsonPrimitive?.content ?: "YouTube"
            val thumb = root["thumbnail_url"]?.jsonPrimitive?.content
            return Triple(title, author, thumb)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/data/MediaToolsProcessor.kt',
    name: 'MediaToolsProcessor.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Локальная обработка на Jetpack Media3 Transformer: сжатие 720p для мессенджеров, обрезка и извлечение звука M4A.',
    content: `package com.clipvault.app.data

import android.content.Context
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Handler
import android.os.Looper
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.ProgressHolder
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

enum class MediaToolAction {
    COMPRESS_MESSENGER,
    TRIM,
    EXTRACT_AUDIO
}

data class LocalMediaStats(
    val durationMs: Long,
    val sizeMb: Float
)

class MediaToolsProcessor(
    private val context: Context,
    private val gallerySaver: GalleryMediaSaver
) {
    suspend fun inspectLocalMedia(uri: Uri): LocalMediaStats = withContext(Dispatchers.IO) {
        val durationMs = runCatching {
            val retriever = MediaMetadataRetriever()
            try {
                retriever.setDataSource(context, uri)
                retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)
                    ?.toLongOrNull() ?: 0L
            } finally {
                retriever.release()
            }
        }.getOrDefault(0L)

        val sizeBytes = runCatching {
            context.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length } ?: 0L
        }.getOrDefault(0L)

        LocalMediaStats(
            durationMs = durationMs.coerceAtLeast(0L),
            sizeMb = (sizeBytes.coerceAtLeast(0L) / (1024f * 1024f))
        )
    }

    @OptIn(UnstableApi::class)
    suspend fun processSavedMedia(
        sourceUri: Uri,
        baseName: String,
        action: MediaToolAction,
        trimStartMs: Long = 0L,
        trimEndMs: Long = 0L,
        folderSubdir: String? = null,
        onProgress: (Float) -> Unit
    ): Result<Uri> = runCatching {
        val cacheDir = File(context.cacheDir, "clipvault_tools").apply { mkdirs() }
        val cleanBase = baseName
            .replace(Regex("[^a-zA-Z0-9а-яА-Я_-]"), "_")
            .take(36)
            .ifBlank { "clipvault" }

        val (suffix, ext, isAudio) = when (action) {
            MediaToolAction.COMPRESS_MESSENGER -> Triple("compact", "mp4", false)
            MediaToolAction.TRIM -> Triple("trim", "mp4", false)
            MediaToolAction.EXTRACT_AUDIO -> Triple("audio", "m4a", true)
        }
        val outputFile = File(cacheDir, "\${cleanBase}_\${suffix}_\${System.currentTimeMillis()}.$ext")

        val mediaItemBuilder = MediaItem.Builder().setUri(sourceUri)
        if (action == MediaToolAction.TRIM && trimEndMs > trimStartMs + 300L) {
            mediaItemBuilder.setClippingConfiguration(
                MediaItem.ClippingConfiguration.Builder()
                    .setStartPositionMs(trimStartMs.coerceAtLeast(0L))
                    .setEndPositionMs(trimEndMs)
                    .build()
            )
        }

        val editedBuilder = EditedMediaItem.Builder(mediaItemBuilder.build())
        when (action) {
            MediaToolAction.COMPRESS_MESSENGER -> {
                editedBuilder.setEffects(
                    Effects(
                        emptyList(),
                        listOf(Presentation.createForHeight(720))
                    )
                )
            }
            MediaToolAction.EXTRACT_AUDIO -> {
                editedBuilder.setRemoveVideo(true)
            }
            MediaToolAction.TRIM -> Unit
        }
        val editedItem = editedBuilder.build()

        withContext(Dispatchers.Main) {
            suspendCancellableCoroutine { cont ->
                val handler = Handler(Looper.getMainLooper())
                val progressHolder = ProgressHolder()
                var pollRunnable: Runnable? = null

                val builder = Transformer.Builder(context)
                if (action == MediaToolAction.COMPRESS_MESSENGER) {
                    val encoderFactory = DefaultEncoderFactory.Builder(context)
                        .setRequestedVideoEncoderSettings(
                            VideoEncoderSettings.Builder()
                                .setBitrate(1_600_000)
                                .build()
                        )
                        .setEnableFallback(true)
                        .build()
                    builder.setEncoderFactory(encoderFactory)
                }

                val transformer = builder.addListener(object : Transformer.Listener {
                    override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                        pollRunnable?.let(handler::removeCallbacks)
                        onProgress(0.95f)
                        if (cont.isActive) cont.resume(Unit)
                    }

                    override fun onError(
                        composition: Composition,
                        exportResult: ExportResult,
                        exportException: ExportException
                    ) {
                        pollRunnable?.let(handler::removeCallbacks)
                        if (cont.isActive) cont.resumeWithException(exportException)
                    }
                }).build()

                cont.invokeOnCancellation {
                    pollRunnable?.let(handler::removeCallbacks)
                    handler.post { transformer.cancel() }
                    outputFile.delete()
                }

                pollRunnable = object : Runnable {
                    override fun run() {
                        val state = transformer.getProgress(progressHolder)
                        if (state == Transformer.PROGRESS_STATE_AVAILABLE) {
                            onProgress((progressHolder.progress / 100f).coerceIn(0.05f, 0.92f))
                        }
                        if (state != Transformer.PROGRESS_STATE_NOT_STARTED) {
                            handler.postDelayed(this, 200L)
                        }
                    }
                }

                transformer.start(editedItem, outputFile.absolutePath)
                handler.postDelayed(pollRunnable, 200L)
            }
        }

        val savedUri = withContext(Dispatchers.IO) {
            gallerySaver.saveToPublicGallery(
                sourceFile = outputFile,
                displayName = outputFile.name,
                isAudio = isAudio,
                folderSubdir = folderSubdir
            ).also {
                outputFile.delete()
            }
        }
        onProgress(1f)
        savedUri
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/data/GalleryMediaSaver.kt',
    name: 'GalleryMediaSaver.kt',
    group: 'Data & MediaStore',
    language: 'kotlin',
    summary: 'Запись MP4/M4A в MediaStore (общая папка или подпапки площадок), проверка дубликатов и прямое удаление.',
    content: `package com.clipvault.app.data

import android.app.RecoverableSecurityException
import android.content.ContentValues
import android.content.Context
import android.content.IntentSender
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import java.io.File

sealed interface DeleteMediaResult {
    data object Deleted : DeleteMediaResult
    data class NeedsPermission(val intentSender: IntentSender) : DeleteMediaResult
    data object Failed : DeleteMediaResult
}

class GalleryMediaSaver(private val context: Context) {

    fun exists(uri: Uri): Boolean {
        return when (uri.scheme) {
            "file" -> uri.path?.let { File(it).exists() } ?: false
            "content" -> runCatching {
                context.contentResolver.query(
                    uri,
                    arrayOf(MediaStore.MediaColumns._ID),
                    null,
                    null,
                    null
                )?.use { cursor -> cursor.moveToFirst() } ?: false
            }.getOrDefault(false)
            else -> false
        }
    }

    fun deleteFromGallery(uri: Uri): DeleteMediaResult {
        return try {
            when (uri.scheme) {
                "file" -> {
                    val file = uri.path?.let { File(it) }
                    if (file != null && file.exists()) {
                        file.delete()
                    }
                    DeleteMediaResult.Deleted
                }
                "content" -> {
                    val deletedRows = context.contentResolver.delete(uri, null, null)
                    if (deletedRows > 0 || !exists(uri)) {
                        DeleteMediaResult.Deleted
                    } else {
                        DeleteMediaResult.Failed
                    }
                }
                else -> DeleteMediaResult.Deleted
            }
        } catch (security: SecurityException) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q &&
                security is RecoverableSecurityException
            ) {
                DeleteMediaResult.NeedsPermission(security.userAction.actionIntent.intentSender)
            } else {
                DeleteMediaResult.Failed
            }
        } catch (_: Throwable) {
            DeleteMediaResult.Failed
        }
    }

    fun saveToPublicGallery(
        sourceFile: File,
        displayName: String,
        isAudio: Boolean,
        folderSubdir: String? = null
    ): Uri {
        val resolver = context.contentResolver
        val mimeType = if (isAudio) "audio/mp4" else "video/mp4"
        val cleanSubdir = folderSubdir
            ?.trim()
            ?.replace(Regex("[^a-zA-Z0-9_-]"), "")
            ?.takeIf { it.isNotEmpty() }
        val baseDir = if (isAudio) Environment.DIRECTORY_MUSIC else Environment.DIRECTORY_MOVIES
        val relativeDir = if (cleanSubdir != null) {
            "$baseDir/ClipVault/$cleanSubdir"
        } else {
            "$baseDir/ClipVault"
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
            val publicRoot = Environment.getExternalStoragePublicDirectory(baseDir)
            val clipVaultRoot = File(publicRoot, "ClipVault")
            val targetDir = if (cleanSubdir != null) {
                File(clipVaultRoot, cleanSubdir)
            } else {
                clipVaultRoot
            }.apply { mkdirs() }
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
    path: 'app/src/main/java/com/clipvault/app/data/DownloadForegroundService.kt',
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
    path: 'app/src/main/java/com/clipvault/app/ui/MainViewModel.kt',
    name: 'MainViewModel.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Состояние очереди, дубликатов, настроек папок по площадкам и локальной обработки видео.',
    content: `package com.clipvault.app.ui

import android.app.Application
import android.content.Context
import android.content.Intent
import android.content.IntentSender
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.clipvault.app.data.ClipboardInspectResult
import com.clipvault.app.data.ClipboardLinkMonitor
import com.clipvault.app.data.DeleteMediaResult
import com.clipvault.app.data.DetectedVideoLink
import com.clipvault.app.data.DownloadForegroundService
import com.clipvault.app.data.GalleryMediaSaver
import com.clipvault.app.data.LocalMediaStats
import com.clipvault.app.data.MediaToolAction
import com.clipvault.app.data.MediaToolsProcessor
import com.clipvault.app.data.VideoExtractorRepository
import com.clipvault.app.data.VideoMetadata
import com.clipvault.app.data.VideoPlatform
import com.clipvault.app.data.VideoQuality
import com.clipvault.app.ui.theme.ThemeSeed
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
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
    val thumbnailUrl: String? = null,
    val sourceLink: DetectedVideoLink? = null
)

@Serializable
private data class PersistedTaskRecord(
    val id: String,
    val title: String,
    val author: String,
    val description: String,
    val platformName: String,
    val qualityId: String,
    val galleryUriString: String?,
    val thumbnailUrl: String?,
    val rawUrl: String?,
    val canonicalUrl: String?,
    val videoId: String?
)

data class MainUiState(
    val inputUrl: String = "",
    val clipboardPromptLink: DetectedVideoLink? = null,
    val clipboardMetadata: VideoMetadata? = null,
    val isLoadingMetadata: Boolean = false,
    val duplicateMatchTask: DownloadTaskUi? = null,
    val selectedQuality: VideoQuality = VideoQuality.FHD_1080,
    val autoDetectClipboard: Boolean = true,
    val organizeByPlatform: Boolean = false,
    val themeSeed: ThemeSeed = ThemeSeed.NEON_TRIAD,
    val tasks: List<DownloadTaskUi> = emptyList(),
    val activePlayerTask: DownloadTaskUi? = null,
    val mediaToolTargetTask: DownloadTaskUi? = null,
    val mediaToolStats: LocalMediaStats? = null,
    val isProcessingMediaTool: Boolean = false,
    val mediaToolProgress: Float = 0f,
    val mediaToolLabel: String = "",
    val clipboardNotice: String? = null,
    val pendingDeleteIntentSender: IntentSender? = null
)

class MainViewModel(application: Application) : AndroidViewModel(application) {

    private val clipboardMonitor = ClipboardLinkMonitor(application)
    private val gallerySaver = GalleryMediaSaver(application)
    private val repository = VideoExtractorRepository(application, gallerySaver)
    private val mediaTools = MediaToolsProcessor(application, gallerySaver)
    private val prefs = application.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
    private val historyJson = Json { ignoreUnknownKeys = true }

    private val activeJobs = mutableMapOf<String, Job>()
    private var mediaToolJob: Job? = null
    private var pendingPermissionDeleteTask: DownloadTaskUi? = null

    private val _uiState = MutableStateFlow(
        MainUiState(
            organizeByPlatform = prefs.getBoolean(KEY_ORGANIZE_BY_PLATFORM, false)
        )
    )
    val uiState: StateFlow<MainUiState> = _uiState.asStateFlow()

    init {
        loadPersistedHistory()
    }

    fun onUrlInputChange(value: String) {
        _uiState.update { it.copy(inputUrl = value) }
    }

    fun onWindowFocusGained() {
        if (!_uiState.value.autoDetectClipboard) return
        if (_uiState.value.clipboardPromptLink != null) return
        val freshLink = clipboardMonitor.inspectClipboardIfFresh() ?: return
        presentDownloadPrompt(freshLink)
    }

    fun checkClipboardManually() {
        when (val result = clipboardMonitor.inspectClipboardForce()) {
            is ClipboardInspectResult.Found -> {
                _uiState.update { it.copy(inputUrl = result.link.canonicalUrl) }
                presentDownloadPrompt(result.link)
            }
            is ClipboardInspectResult.Unsupported -> {
                _uiState.update {
                    it.copy(
                        inputUrl = result.text.take(300),
                        clipboardNotice = "В буфере нет ссылки YouTube, Instagram, TikTok, VK, X или Rutube"
                    )
                }
            }
            ClipboardInspectResult.Empty -> {
                _uiState.update {
                    it.copy(clipboardNotice = "Буфер обмена пуст — вставьте ссылку вручную или через «Поделиться»")
                }
            }
        }
    }

    fun clearClipboardNotice() {
        _uiState.update { it.copy(clipboardNotice = null) }
    }

    fun onSharedTextReceived(sharedText: String) {
        val link = ClipboardLinkMonitor.extractSupportedLink(sharedText) ?: return
        clipboardMonitor.markHandled(link.canonicalUrl)
        presentDownloadPrompt(link)
    }

    fun inspectManualUrl() {
        val link = ClipboardLinkMonitor.extractSupportedLink(_uiState.value.inputUrl)
        if (link == null) {
            _uiState.update {
                it.copy(clipboardNotice = "Укажите ссылку YouTube, Instagram, TikTok, VK, X или Rutube")
            }
            return
        }
        presentDownloadPrompt(link)
    }

    fun dismissClipboardPrompt() {
        _uiState.update {
            it.copy(
                clipboardPromptLink = null,
                clipboardMetadata = null,
                isLoadingMetadata = false,
                duplicateMatchTask = null
            )
        }
    }

    fun openPlayer(task: DownloadTaskUi) {
        _uiState.update { it.copy(activePlayerTask = task) }
    }

    fun closePlayer() {
        _uiState.update { it.copy(activePlayerTask = null) }
    }

    fun openMediaTools(task: DownloadTaskUi) {
        if (task.galleryUri == null) return
        _uiState.update {
            it.copy(
                activePlayerTask = null,
                mediaToolTargetTask = task,
                mediaToolStats = null,
                isProcessingMediaTool = false,
                mediaToolProgress = 0f,
                mediaToolLabel = ""
            )
        }
        viewModelScope.launch {
            val stats = mediaTools.inspectLocalMedia(task.galleryUri)
            _uiState.update { state ->
                if (state.mediaToolTargetTask?.id == task.id) {
                    state.copy(mediaToolStats = stats)
                } else state
            }
        }
    }

    fun closeMediaTools() {
        mediaToolJob?.cancel()
        mediaToolJob = null
        _uiState.update {
            it.copy(
                mediaToolTargetTask = null,
                mediaToolStats = null,
                isProcessingMediaTool = false,
                mediaToolProgress = 0f,
                mediaToolLabel = ""
            )
        }
    }

    fun runMediaTool(
        task: DownloadTaskUi,
        action: MediaToolAction,
        trimStartMs: Long = 0L,
        trimEndMs: Long = 0L
    ) {
        val sourceUri = task.galleryUri ?: return
        if (_uiState.value.isProcessingMediaTool) return

        val actionTitle = when (action) {
            MediaToolAction.COMPRESS_MESSENGER -> "Сжатие для мессенджера (720p)..."
            MediaToolAction.TRIM -> "Обрезка видео..."
            MediaToolAction.EXTRACT_AUDIO -> "Извлечение аудиодорожки M4A..."
        }
        val subdir = if (_uiState.value.organizeByPlatform) task.platform.folderName else null

        _uiState.update {
            it.copy(
                isProcessingMediaTool = true,
                mediaToolProgress = 0.04f,
                mediaToolLabel = actionTitle
            )
        }

        mediaToolJob = viewModelScope.launch {
            val result = mediaTools.processSavedMedia(
                sourceUri = sourceUri,
                baseName = task.title,
                action = action,
                trimStartMs = trimStartMs,
                trimEndMs = trimEndMs,
                folderSubdir = subdir,
                onProgress = { progress ->
                    _uiState.update { state ->
                        state.copy(mediaToolProgress = progress)
                    }
                }
            )

            result.onSuccess { savedUri ->
                val suffix = when (action) {
                    MediaToolAction.COMPRESS_MESSENGER -> " · Сжато"
                    MediaToolAction.TRIM -> " · Обрезано"
                    MediaToolAction.EXTRACT_AUDIO -> " · Аудио M4A"
                }
                val newQuality = when (action) {
                    MediaToolAction.COMPRESS_MESSENGER -> VideoQuality.HD_720
                    MediaToolAction.TRIM -> task.quality
                    MediaToolAction.EXTRACT_AUDIO -> VideoQuality.AUDIO_M4A
                }
                val folderLabel = if (action == MediaToolAction.EXTRACT_AUDIO) {
                    if (subdir != null) "Music/ClipVault/$subdir" else "Music/ClipVault"
                } else {
                    if (subdir != null) "Movies/ClipVault/$subdir" else "Movies/ClipVault"
                }

                val newTask = DownloadTaskUi(
                    title = "\${task.title}$suffix",
                    author = task.author,
                    description = task.description,
                    platform = task.platform,
                    quality = newQuality,
                    progress = 1f,
                    stageLabel = "Сохранено в $folderLabel",
                    speedText = "Готово",
                    isCompleted = true,
                    galleryUri = savedUri,
                    thumbnailUrl = task.thumbnailUrl,
                    sourceLink = null
                )

                _uiState.update { state ->
                    state.copy(
                        tasks = listOf(newTask) + state.tasks,
                        mediaToolTargetTask = null,
                        mediaToolStats = null,
                        isProcessingMediaTool = false,
                        mediaToolProgress = 0f,
                        mediaToolLabel = "",
                        clipboardNotice = "Готово! Сохранено в $folderLabel"
                    )
                }
                persistCompletedHistory()
            }.onFailure { err ->
                _uiState.update { state ->
                    state.copy(
                        isProcessingMediaTool = false,
                        mediaToolProgress = 0f,
                        mediaToolLabel = "",
                        clipboardNotice = "Ошибка обработки: \${err.localizedMessage ?: "неизвестный сбой"}"
                    )
                }
            }
        }
    }

    fun selectQuality(quality: VideoQuality) {
        _uiState.update { it.copy(selectedQuality = quality) }
    }

    fun setAutoDetectClipboard(enabled: Boolean) {
        _uiState.update { it.copy(autoDetectClipboard = enabled) }
    }

    fun setOrganizeByPlatform(enabled: Boolean) {
        prefs.edit().putBoolean(KEY_ORGANIZE_BY_PLATFORM, enabled).apply()
        _uiState.update { it.copy(organizeByPlatform = enabled) }
    }

    fun setThemeSeed(seed: ThemeSeed) {
        _uiState.update { it.copy(themeSeed = seed) }
    }

    private fun findDuplicateMatch(link: DetectedVideoLink): DownloadTaskUi? {
        return _uiState.value.tasks.firstOrNull { task ->
            if (task.error != null) return@firstOrNull false
            val existing = task.sourceLink ?: return@firstOrNull false
            val sameId = existing.platform == link.platform && existing.videoId == link.videoId
            val sameUrl = existing.canonicalUrl == link.canonicalUrl
            if (!sameId && !sameUrl) return@firstOrNull false
            if (task.isCompleted && task.galleryUri != null) {
                gallerySaver.exists(task.galleryUri)
            } else {
                !task.isCompleted
            }
        }
    }

    private fun presentDownloadPrompt(link: DetectedVideoLink) {
        viewModelScope.launch {
            val duplicate = withContext(Dispatchers.IO) { findDuplicateMatch(link) }
            _uiState.update {
                it.copy(
                    clipboardPromptLink = link,
                    clipboardMetadata = null,
                    isLoadingMetadata = true,
                    duplicateMatchTask = duplicate
                )
            }
            val meta = runCatching { repository.fetchMetadata(link) }.getOrNull()
            _uiState.update {
                it.copy(clipboardMetadata = meta, isLoadingMetadata = false)
            }
        }
    }

    fun openDuplicateInPlayer(task: DownloadTaskUi) {
        dismissClipboardPrompt()
        openPlayer(task)
    }

    fun startDownloadFromPrompt() {
        val link = _uiState.value.clipboardPromptLink ?: return
        val meta = _uiState.value.clipboardMetadata
        val quality = _uiState.value.selectedQuality
        dismissClipboardPrompt()

        val initialThumb = meta?.thumbnailUrl ?: if (link.platform == VideoPlatform.YOUTUBE) {
            "https://i.ytimg.com/vi/\${link.videoId}/hqdefault.jpg"
        } else null

        val task = DownloadTaskUi(
            title = meta?.title ?: "\${link.platform.displayName} · \${link.videoId}",
            author = meta?.author ?: link.platform.displayName,
            description = meta?.description ?: link.canonicalUrl,
            platform = link.platform,
            quality = quality,
            thumbnailUrl = initialThumb,
            sourceLink = link
        )

        _uiState.update { it.copy(tasks = listOf(task) + it.tasks, inputUrl = "") }

        if (meta == null) {
            viewModelScope.launch {
                val lateMeta = runCatching { repository.fetchMetadata(link) }.getOrNull() ?: return@launch
                _uiState.update { state ->
                    state.copy(
                        tasks = state.tasks.map { item ->
                            if (item.id == task.id) {
                                item.copy(
                                    title = lateMeta.title,
                                    author = lateMeta.author,
                                    description = lateMeta.description,
                                    thumbnailUrl = lateMeta.thumbnailUrl ?: item.thumbnailUrl
                                )
                            } else item
                        }
                    )
                }
                persistCompletedHistory()
            }
        }

        launchDownloadTask(task.id, link, quality, task.title)
    }

    fun retryTask(task: DownloadTaskUi) {
        val link = task.sourceLink ?: return
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.map { item ->
                    if (item.id == task.id) {
                        item.copy(
                            progress = 0f,
                            error = null,
                            isCompleted = false,
                            stageLabel = "Повторная попытка...",
                            speedText = "Старт"
                        )
                    } else item
                }
            )
        }
        launchDownloadTask(task.id, link, task.quality, task.title)
    }

    fun deleteTask(task: DownloadTaskUi) {
        activeJobs.remove(task.id)?.cancel()

        viewModelScope.launch {
            val uri = task.galleryUri
            if (uri != null) {
                val deleteResult = withContext(Dispatchers.IO) {
                    gallerySaver.deleteFromGallery(uri)
                }
                when (deleteResult) {
                    is DeleteMediaResult.NeedsPermission -> {
                        pendingPermissionDeleteTask = task
                        _uiState.update {
                            it.copy(pendingDeleteIntentSender = deleteResult.intentSender)
                        }
                        return@launch
                    }
                    DeleteMediaResult.Deleted -> {
                        removeTaskFromState(task.id, "Файл удалён из приложения и галереи")
                    }
                    DeleteMediaResult.Failed -> {
                        removeTaskFromState(task.id, "Удалено из списка приложения")
                    }
                }
            } else {
                removeTaskFromState(task.id, "Запись удалена")
            }
        }
    }

    fun onDeletePermissionResult(granted: Boolean) {
        val task = pendingPermissionDeleteTask
        pendingPermissionDeleteTask = null
        _uiState.update { it.copy(pendingDeleteIntentSender = null) }

        if (task == null) return
        if (granted) {
            removeTaskFromState(task.id, "Файл удалён из галереи")
        } else {
            _uiState.update { it.copy(clipboardNotice = "Удаление из галереи отменено") }
        }
    }

    private fun removeTaskFromState(taskId: String, notice: String) {
        _uiState.update { state ->
            state.copy(
                tasks = state.tasks.filterNot { it.id == taskId },
                activePlayerTask = if (state.activePlayerTask?.id == taskId) null else state.activePlayerTask,
                mediaToolTargetTask = if (state.mediaToolTargetTask?.id == taskId) null else state.mediaToolTargetTask,
                clipboardNotice = notice
            )
        }
        persistCompletedHistory()
    }

    private fun launchDownloadTask(
        taskId: String,
        link: DetectedVideoLink,
        quality: VideoQuality,
        notificationTitle: String
    ) {
        val subdir = if (_uiState.value.organizeByPlatform) link.platform.folderName else null
        val job = viewModelScope.launch {
            val app = getApplication<Application>()
            val serviceIntent = Intent(app, DownloadForegroundService::class.java).apply {
                putExtra(DownloadForegroundService.EXTRA_TITLE, notificationTitle)
                putExtra(DownloadForegroundService.EXTRA_PROGRESS, 0)
            }
            runCatching { ContextCompat.startForegroundService(app, serviceIntent) }
            var lastNotifiedPercent = -1

            try {
                val result = repository.downloadAndSaveToGallery(link, quality, subdir) { update ->
                    val percent = (update.progress * 100).toInt().coerceIn(0, 100)
                    if (percent - lastNotifiedPercent >= 3 || percent >= 99) {
                        lastNotifiedPercent = percent
                        runCatching {
                            app.startService(
                                Intent(app, DownloadForegroundService::class.java).apply {
                                    putExtra(DownloadForegroundService.EXTRA_TITLE, notificationTitle)
                                    putExtra(DownloadForegroundService.EXTRA_PROGRESS, percent)
                                }
                            )
                        }
                    }
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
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
                    val savedPath = if (quality == VideoQuality.AUDIO_M4A) {
                        if (subdir != null) "Music/ClipVault/$subdir" else "Music/ClipVault"
                    } else {
                        if (subdir != null) "Movies/ClipVault/$subdir" else "Movies/ClipVault"
                    }
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
                                    item.copy(
                                        progress = 1f,
                                        isCompleted = true,
                                        error = null,
                                        stageLabel = "Сохранено в $savedPath",
                                        speedText = "Готово",
                                        etaText = "",
                                        galleryUri = uri
                                    )
                                } else item
                            }
                        )
                    }
                    persistCompletedHistory()
                }.onFailure { err ->
                    _uiState.update { state ->
                        state.copy(
                            tasks = state.tasks.map { item ->
                                if (item.id == taskId) {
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
                activeJobs.remove(taskId)
                app.stopService(Intent(app, DownloadForegroundService::class.java))
            }
        }
        activeJobs[taskId] = job
    }

    private fun loadPersistedHistory() {
        viewModelScope.launch(Dispatchers.IO) {
            val raw = prefs.getString(KEY_HISTORY, null) ?: return@launch
            val records = runCatching {
                historyJson.decodeFromString<List<PersistedTaskRecord>>(raw)
            }.getOrDefault(emptyList())

            val validTasks = records.mapNotNull { rec ->
                val uri = rec.galleryUriString?.let { runCatching { Uri.parse(it) }.getOrNull() }
                if (uri != null && !gallerySaver.exists(uri)) {
                    return@mapNotNull null
                }
                val platform = VideoPlatform.entries.firstOrNull { it.name == rec.platformName }
                    ?: return@mapNotNull null
                val quality = VideoQuality.entries.firstOrNull { it.id == rec.qualityId }
                    ?: VideoQuality.FHD_1080
                val sourceLink = if (!rec.canonicalUrl.isNullOrBlank() && !rec.videoId.isNullOrBlank()) {
                    DetectedVideoLink(
                        rawUrl = rec.rawUrl ?: rec.canonicalUrl,
                        canonicalUrl = rec.canonicalUrl,
                        platform = platform,
                        videoId = rec.videoId
                    )
                } else null

                DownloadTaskUi(
                    id = rec.id,
                    title = rec.title,
                    author = rec.author,
                    description = rec.description,
                    platform = platform,
                    quality = quality,
                    progress = 1f,
                    stageLabel = "Сохранено в галерее",
                    speedText = "Готово",
                    isCompleted = true,
                    galleryUri = uri,
                    thumbnailUrl = rec.thumbnailUrl,
                    sourceLink = sourceLink
                )
            }

            if (validTasks.isNotEmpty()) {
                _uiState.update { state ->
                    val currentIds = state.tasks.map { it.id }.toSet()
                    state.copy(tasks = state.tasks + validTasks.filterNot { it.id in currentIds })
                }
            }
            if (validTasks.size != records.size) {
                persistCompletedHistory()
            }
        }
    }

    private fun persistCompletedHistory() {
        val completed = _uiState.value.tasks.filter { it.isCompleted }.take(80)
        viewModelScope.launch(Dispatchers.IO) {
            val records = completed.map { task ->
                PersistedTaskRecord(
                    id = task.id,
                    title = task.title,
                    author = task.author,
                    description = task.description,
                    platformName = task.platform.name,
                    qualityId = task.quality.id,
                    galleryUriString = task.galleryUri?.toString(),
                    thumbnailUrl = task.thumbnailUrl,
                    rawUrl = task.sourceLink?.rawUrl,
                    canonicalUrl = task.sourceLink?.canonicalUrl,
                    videoId = task.sourceLink?.videoId
                )
            }
            prefs.edit().putString(KEY_HISTORY, historyJson.encodeToString(records)).apply()
        }
    }

    private companion object {
        const val PREFS_NAME = "clipvault_history_prefs"
        const val KEY_HISTORY = "completed_tasks_json"
        const val KEY_ORGANIZE_BY_PLATFORM = "organize_by_platform"
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/MainActivity.kt',
    name: 'MainActivity.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Точка входа: навигация, приём Share-ссылок, отправка файлов в мессенджеры, фокус буфера и удаление из MediaStore.',
    content: `package com.clipvault.app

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
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/ui/screens/HomeScreen.kt',
    name: 'HomeScreen.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Главный экран: буфер обмена, сетка загрузок с Share/Play/Copy/Delete и защита от повторного скачивания.',
    content: `package com.clipvault.app.ui.screens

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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.DeleteOutline
import androidx.compose.material.icons.rounded.Download
import androidx.compose.material.icons.rounded.ErrorOutline
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Share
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
    onDeleteTask: (DownloadTaskUi) -> Unit = {}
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
                    text = "YouTube · Instagram · TikTok · VK · X · Rutube",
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
                        singleLine = true,
                        shape = RoundedCornerShape(16.dp),
                        placeholder = {
                            Text(
                                "Вставьте ссылку на видео...",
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
            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Активные и недавние загрузки",
                        style = MaterialTheme.typography.titleMedium,
                        color = NeonTokens.TextPrimary
                    )
                    Text(
                        text = "\${state.tasks.size}",
                        style = MaterialTheme.typography.labelLarge,
                        color = neon.primaryAccent
                    )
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
                    text = "«\${target.title}» будет удалено из приложения и из галереи устройства.",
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
    }

    NeonGlassCard(
        onClick = {
            when {
                task.isCompleted -> onOpenPlayer(task)
                task.error != null -> onShowError(task)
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
                        text = "$percent%",
                        color = neon.primaryAccent,
                        fontSize = 14.sp,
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
                                    listOf(neon.primaryAccent, neon.secondaryAccent)
                                )
                            )
                    )
                }
                Text(
                    text = task.speedText.ifEmpty { task.stageLabel },
                    fontSize = 10.sp,
                    lineHeight = 12.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    color = neon.primaryAccent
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
    duplicateTask: DownloadTaskUi?,
    selectedQuality: VideoQuality,
    onSelectQuality: (VideoQuality) -> Unit,
    onOpenExisting: (DownloadTaskUi) -> Unit,
    onConfirmDownload: () -> Unit,
    onDismiss: () -> Unit
) {
    val clipboard = LocalClipboardManager.current
    val context = LocalContext.current
    val neon = LocalNeonPalette.current
    var showDuplicateConfirm by remember(link.canonicalUrl) { mutableStateOf(false) }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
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
                .padding(horizontal = 20.dp)
                .padding(bottom = 28.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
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
                                    "Это видео уже скачано (\${duplicateTask.quality.label})"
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
                            text = "\${link.platform.displayName} · \${metadata?.author ?: link.videoId}",
                            style = MaterialTheme.typography.bodyMedium,
                            color = NeonTokens.TextSecondary
                        )
                    }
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
                        "Видео «\${duplicateTask.title}» уже есть в галерее (\${duplicateTask.quality.label}). Всё равно скачать ещё одну копию?"
                    } else {
                        "Видео «\${duplicateTask.title}» уже загружается прямо сейчас. Запустить ещё одну загрузку?"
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
`,
  },
  {
    path: 'app/src/main/java/com/clipvault/app/ui/screens/GalleryScreen.kt',
    name: 'GalleryScreen.kt',
    group: 'Jetpack Compose UI',
    language: 'kotlin',
    summary: 'Галерея, встроенный плеер Media3, панель локальной обработки (сжать/обрезать/M4A), отправка и настройки.',
    content: `package com.clipvault.app.ui.screens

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
                                text = "\${item.platform.displayName} · \${item.quality.label}",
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
                Text("«\${target.title}» будет удалено из приложения и из галереи устройства.")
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
                    text = "\${task.platform.displayName} · \${task.quality.label}",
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
                Text("«\${task.title}» будет удалено из приложения и из системной галереи.")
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
                            append(" · \${formatDurationMs(stats.durationMs)}")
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
                                text = "Интервал: \${formatDurationMs(startMs.toLong())} — \${formatDurationMs(endMs.toLong())}",
                                style = MaterialTheme.typography.labelLarge,
                                color = Color(0xFFE9D5FF)
                            )
                            Text(
                                text = "Начало (\${formatDurationMs(startMs.toLong())})",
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
                                text = "Конец (\${formatDurationMs(endMs.toLong())})",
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
`,
  },
  {
    path: 'README.md',
    name: 'README.md',
    group: 'Docs',
    language: 'markdown',
    summary: 'Подробная документация ClipVault: 6 площадок, инструменты обработки, архитектура и сборка APK.',
    content: `# ClipVault — Android Video Downloader

Локальный загрузчик видео для Android (**Kotlin · Jetpack Compose · Android 8–15**) без рекламы, подписок, серверов-посредников и аналитики. Скачивает ролики с **YouTube**, **Instagram** (Reels, Posts, \`/share/\`), **TikTok** (без водяного знака), **VK Видео / VK Клипы**, **X (Twitter)** и **Rutube** напрямую с устройства на максимальной скорости интернет-канала.

---

## Возможности

- **6 площадок без рекламы и подписок** — локальное извлечение потоков и сборка MP4 прямо на телефоне через встроенные \`youtubedl-android\` + \`FFmpeg\`.
- **Максимальная скорость** — многопоточная загрузка фрагментов (\`--concurrent-fragments 4\`, \`--http-chunk-size 10M\`), поддержка разрешений вплоть до \`2160p 4K\` (включая вертикальные Reels/Shorts/TikTok) и извлечения аудио \`M4A\`.
- **Умный перехват ссылок**:
  - автоматическое чтение буфера обмена при открытии/возврате фокуса (\`ClipboardManager\`, совместимо с Android 10–15);
  - ручная кнопка **«Из буфера»** на главном экране;
  - приём ссылок через системное меню **«Поделиться»** из любого приложения.
- **Быстрая отправка файла («Поделиться»)** — отправка готового MP4 или M4A напрямую из карточки загрузки, галереи или встроенного плеера в Telegram и другие мессенджеры (\`Intent.ACTION_SEND\`).
- **Локальная обработка видео (Media3 Transformer)** — сжатие тяжёлого ролика в компактный \`720p MP4\` для быстрой отправки, обрезка по краям (\`Start — End\`) и извлечение только аудиодорожки (\`M4A\` в \`Music/ClipVault\`) прямо на устройстве.
- **Сортировка по папкам площадок** — опция в настройках позволяет сохранять файлы либо в общую папку \`Movies/ClipVault\`, либо по подпапкам (\`Movies/ClipVault/TikTok\`, \`Instagram\`, \`YouTube\`, \`VK\`, \`X\`, \`Rutube\`).
- **Защита от дубликатов и управление галереей** — проверка истории и наличия файла в \`MediaStore\`, встроенный плеер \`Media3 ExoPlayer\`, копирование описания и удаление роликов прямо из приложения (\`RecoverableSecurityException\` на Android 10+).
- **Неоновый стекломорфизм и живой шейдерный фон** — плавный \`AGSL RuntimeShader\` (\`LiquidWaveBackgroundView\` на Android 13+ и \`RadialGradient\` fallback для Android 8–12) без резкой точки схождения в центре.

---

## Структура проекта

\`\`\`text
├── .github/workflows/android-apk.yml          # Автосборка app-debug.apk в GitHub Actions
├── app/src/main/java/com/clipvault/app/
│   ├── ClipVaultApp.kt                        # Инициализация YoutubeDL, FFmpeg и автообновления
│   ├── MainActivity.kt                        # Навигация, Share-intent, экспорт файла, MediaStore delete
│   ├── data/
│   │   ├── ClipboardLinkMonitor.kt            # Парсинг URL (YT, IG, TikTok, VK, X, Rutube)
│   │   ├── VideoExtractorRepository.kt        # Извлечение, многопоточная загрузка, retry-логика
│   │   ├── MediaToolsProcessor.kt             # Локальное сжатие 720p, обрезка и извлечение M4A (Media3)
│   │   ├── GalleryMediaSaver.kt               # Запись/удаление в MediaStore и папки по площадкам
│   │   └── DownloadForegroundService.kt       # Уведомление и прогресс фоновой загрузки
│   └── ui/
│       ├── MainViewModel.kt                   # Состояние очереди, дубликатов, настроек и обработки
│       ├── screens/HomeScreen.kt              # Главный экран, буфер, сетка загрузок, шторка качества
│       ├── screens/GalleryScreen.kt           # Галерея, плеер, инструменты обработки и настройки
│       └── theme/
│           ├── Theme.kt                       # Токены неонового стекломорфизма и карточки
│           └── LiquidWaveBackgroundView.kt    # Живой AGSL RuntimeShader фон (Android 13+)
└── gradle/                                    # Конфигурация Gradle 8.10.2 & Kotlin 2.0
\`\`\`

---

## Сборка APK на GitHub Actions (без Android Studio)

1. Распакуйте скачанный архив в корень репозитория так, чтобы workflow-файл находился по пути \`.github/workflows/android-apk.yml\`.
2. Отправьте проект в репозиторий:
   \`\`\`bash
   git add .
   git commit -m "Update ClipVault"
   git push
   \`\`\`
3. Откройте вкладку **Actions → Build Android APK** и скачайте готовый **app-debug.apk** из раздела **Artifacts** (\`ClipVault-Debug-APK-...\`).

---

## Локальная сборка в Android Studio

1. Откройте корневую папку проекта в **Android Studio Ladybug (2024.2)** или новее (JDK 17).
2. Дождитесь завершения синхронизации Gradle и нажмите **Run** (\`Shift + F10\`), либо выполните \`./gradlew assembleDebug\`.
`,
  },
];
