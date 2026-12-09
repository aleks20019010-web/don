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
