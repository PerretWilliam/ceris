package com.perretwilliam.flashcards.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.material3.Typography
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import com.perretwilliam.flashcards.R
import androidx.compose.ui.unit.dp

@Immutable
class Theme(
    val text: Color,
    val textSecondary: Color,
    val background: Color,
    val surface: Color,
    val border: Color,
    val muted: Color,
    val primary: Color,
    val primarySoft: Color,
    val onPrimary: Color,
    val accent: Color,
    val success: Color,
    val danger: Color,
    val warning: Color,
    val highlight: Color,
)

private fun c(hex: String) = Color(android.graphics.Color.parseColor(hex))

// Bee / honey palette. Light primary is deepened so white button text keeps >= 4.5:1.
val LightTheme = Theme(
    text = c("#2B2114"), textSecondary = c("#7A6A55"), background = c("#FFF9EF"), surface = c("#FFFFFF"),
    border = c("#EFE3CF"), muted = c("#FBF0DC"), primary = c("#B05F00"), primarySoft = c("#FFEFCF"),
    onPrimary = c("#FFFFFF"), accent = c("#E86B14"), success = c("#16A34A"), danger = c("#DC2626"),
    warning = c("#D97706"), highlight = c("#FFE08A"),
)

val DarkTheme = Theme(
    text = c("#F7EFE2"), textSecondary = c("#B5A68E"), background = c("#17130D"), surface = c("#241E15"),
    border = c("#3A3022"), muted = c("#2E261B"), primary = c("#FFBD42"), primarySoft = c("#4A3510"),
    onPrimary = c("#17130D"), accent = c("#FF8A3D"), success = c("#4ADE80"), danger = c("#F87171"),
    warning = c("#FBBF24"), highlight = c("#7A5200"),
)

/** Brand gradient (light honey to orange), same in both modes. */
val BrandGradient = listOf(Color(0xFFFFBD33), Color(0xFFE86B14))

val LocalTheme = staticCompositionLocalOf { LightTheme }

/** `#RRGGBB` folder/stat color to a Compose color. */
fun hex(value: String) = c(value)

/** A deck takes its folder's color; unfiled decks use the app's primary color. */
fun Theme.deckColor(folderColor: String?) = folderColor?.let(::hex) ?: primary

/** Tinted backgrounds. */
fun Color.alpha(a: Float) = copy(alpha = a)

/** Nunito variable font (OFL): rounded, soft look. One file, one instance per weight. */
val Nunito = FontFamily(
    listOf(
        FontWeight.Normal, FontWeight.Medium, FontWeight.SemiBold, FontWeight.Bold, FontWeight.ExtraBold, FontWeight.Black,
    ).map { Font(R.font.nunito, weight = it, variationSettings = FontVariation.Settings(FontVariation.weight(it.weight))) },
)

private val base = Typography()
private val NunitoTypography = Typography(
    displayLarge = base.displayLarge.copy(fontFamily = Nunito), displayMedium = base.displayMedium.copy(fontFamily = Nunito),
    displaySmall = base.displaySmall.copy(fontFamily = Nunito), headlineLarge = base.headlineLarge.copy(fontFamily = Nunito),
    headlineMedium = base.headlineMedium.copy(fontFamily = Nunito), headlineSmall = base.headlineSmall.copy(fontFamily = Nunito),
    titleLarge = base.titleLarge.copy(fontFamily = Nunito), titleMedium = base.titleMedium.copy(fontFamily = Nunito),
    titleSmall = base.titleSmall.copy(fontFamily = Nunito), bodyLarge = base.bodyLarge.copy(fontFamily = Nunito),
    bodyMedium = base.bodyMedium.copy(fontFamily = Nunito), bodySmall = base.bodySmall.copy(fontFamily = Nunito),
    labelLarge = base.labelLarge.copy(fontFamily = Nunito), labelMedium = base.labelMedium.copy(fontFamily = Nunito),
    labelSmall = base.labelSmall.copy(fontFamily = Nunito),
)

object Spacing {
    val xs = 4.dp
    val sm = 8.dp
    val md = 12.dp
    val lg = 16.dp
    val xl = 24.dp
    val xxl = 32.dp
}

object Radius {
    val sm = 8.dp
    val md = 12.dp
    val lg = 20.dp
}

@Composable
fun MnemoTheme(content: @Composable () -> Unit) {
    val t = if (isSystemInDarkTheme()) DarkTheme else LightTheme
    val scheme = (if (isSystemInDarkTheme()) darkColorScheme() else lightColorScheme()).copy(
        primary = t.primary, onPrimary = t.onPrimary, primaryContainer = t.primarySoft, onPrimaryContainer = t.primary,
        secondaryContainer = t.primarySoft, onSecondaryContainer = t.primary,
        background = t.background, onBackground = t.text,
        surface = t.surface, onSurface = t.text, surfaceVariant = t.muted, onSurfaceVariant = t.textSecondary,
        surfaceContainer = t.surface, surfaceContainerLow = t.surface, surfaceContainerHigh = t.surface,
        outline = t.border, outlineVariant = t.border, error = t.danger,
    )
    MaterialTheme(colorScheme = scheme, typography = NunitoTypography) {
        CompositionLocalProvider(LocalTheme provides t, content = content)
    }
}
