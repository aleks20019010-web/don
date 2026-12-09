package com.clipvault.app.ui.theme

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
