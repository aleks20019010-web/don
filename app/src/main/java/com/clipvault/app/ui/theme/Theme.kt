package com.clipvault.app.ui.theme

import android.os.Build
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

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
    val palette = LocalNeonPalette.current
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(NeonTokens.DeepSpace)
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Top-left bright cyan/blue neon aura
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        palette.primaryAccent.copy(alpha = 0.26f),
                        palette.primaryAccent.copy(alpha = 0.08f),
                        Color.Transparent
                    ),
                    center = Offset(w * 0.12f, h * 0.10f),
                    radius = w * 0.85f
                ),
                radius = w * 0.85f,
                center = Offset(w * 0.12f, h * 0.10f)
            )

            // Center-right neon green aura
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        palette.secondaryAccent.copy(alpha = 0.20f),
                        palette.secondaryAccent.copy(alpha = 0.06f),
                        Color.Transparent
                    ),
                    center = Offset(w * 0.92f, h * 0.44f),
                    radius = w * 0.78f
                ),
                radius = w * 0.78f,
                center = Offset(w * 0.92f, h * 0.44f)
            )

            // Bottom-left vibrant neon red aura
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(
                        palette.dangerAccent.copy(alpha = 0.22f),
                        palette.dangerAccent.copy(alpha = 0.06f),
                        Color.Transparent
                    ),
                    center = Offset(w * 0.18f, h * 0.86f),
                    radius = w * 0.80f
                ),
                radius = w * 0.80f,
                center = Offset(w * 0.18f, h * 0.86f)
            )
        }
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
