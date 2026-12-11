package com.clipvault.app.data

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
        val mimeType = if (isAudio) "audio/mp4" else "video/mp4"
        val baseDir = if (isAudio) Environment.DIRECTORY_MUSIC else Environment.DIRECTORY_MOVIES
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
        return saveFileToCollection(
            sourceFile = sourceFile,
            displayName = displayName,
            mimeType = mimeType,
            baseDir = baseDir,
            collectionUri = collectionUri,
            folderSubdir = folderSubdir
        )
    }

    fun saveImageToPictures(
        sourceFile: File,
        displayName: String,
        folderSubdir: String? = null
    ): Uri {
        val collectionUri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            MediaStore.Images.Media.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY)
        } else {
            MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        }
        return saveFileToCollection(
            sourceFile = sourceFile,
            displayName = displayName,
            mimeType = "image/jpeg",
            baseDir = Environment.DIRECTORY_PICTURES,
            collectionUri = collectionUri,
            folderSubdir = folderSubdir
        )
    }

    fun saveDocumentToDownloads(
        sourceFile: File,
        displayName: String,
        mimeType: String = "text/plain",
        folderSubdir: String? = null
    ): Uri {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            return saveFileToCollection(
                sourceFile = sourceFile,
                displayName = displayName,
                mimeType = mimeType,
                baseDir = Environment.DIRECTORY_DOWNLOADS,
                collectionUri = MediaStore.Downloads.getContentUri(MediaStore.VOLUME_EXTERNAL_PRIMARY),
                folderSubdir = folderSubdir
            )
        }
        @Suppress("DEPRECATION")
        val publicRoot = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)
        val cleanSubdir = sanitizeSubdir(folderSubdir)
        val targetDir = File(publicRoot, if (cleanSubdir != null) "ClipVault/$cleanSubdir" else "ClipVault")
            .apply { mkdirs() }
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

    private fun sanitizeSubdir(folderSubdir: String?): String? {
        if (folderSubdir.isNullOrBlank()) return null
        val cleanedSegments = folderSubdir
            .replace('\\', '/')
            .split('/')
            .mapNotNull { seg ->
                seg.trim()
                    .replace(Regex("""[\\/:*?"<>|]"""), "_")
                    .replace(Regex("""\s+"""), " ")
                    .trim('.', ' ')
                    .take(48)
                    .takeIf { it.isNotEmpty() && it != "." && it != ".." }
            }
        return cleanedSegments.takeIf { it.isNotEmpty() }?.joinToString("/")
    }

    private fun saveFileToCollection(
        sourceFile: File,
        displayName: String,
        mimeType: String,
        baseDir: String,
        collectionUri: Uri,
        folderSubdir: String?
    ): Uri {
        val resolver = context.contentResolver
        val cleanSubdir = sanitizeSubdir(folderSubdir)
        val relativeDir = if (cleanSubdir != null) {
            "$baseDir/ClipVault/$cleanSubdir"
        } else {
            "$baseDir/ClipVault"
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
            val targetFile = run {
                val initial = File(targetDir, displayName)
                if (!initial.exists()) {
                    initial
                } else {
                    val base = displayName.substringBeforeLast('.')
                    val ext = displayName.substringAfterLast('.', "")
                    val suffix = System.currentTimeMillis() % 100000
                    File(targetDir, if (ext.isNotEmpty()) "${base}_$suffix.$ext" else "${base}_$suffix")
                }
            }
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
