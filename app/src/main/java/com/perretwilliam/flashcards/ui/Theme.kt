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
    val borderStrong: Color,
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
    border = c("#EFE3CF"), borderStrong = c("#8C7A5E"), muted = c("#FBF0DC"), primary = c("#9A5200"), primarySoft = c("#FFEFCF"),
    onPrimary = c("#FFFFFF"), accent = c("#E86B14"), success = c("#166534"), danger = c("#B91C1C"),
    warning = c("#A44A06"), highlight = c("#FFE08A"),
)

val DarkTheme = Theme(
    text = c("#F7EFE2"), textSecondary = c("#B5A68E"), background = c("#17130D"), surface = c("#241E15"),
    border = c("#3A3022"), borderStrong = c("#857660"), muted = c("#2E261B"), primary = c("#FFBD42"), primarySoft = c("#4A3510"),
    onPrimary = c("#17130D"), accent = c("#FF8A3D"), success = c("#4ADE80"), danger = c("#FA8A8A"),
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

/** Ruche Sans (OFL) for body/UI and Ruche Display for headings >= 24sp only. One variable file each, one instance per weight. */
private fun ruche(res: Int, vararg w: FontWeight) = FontFamily(
    w.map { Font(res, weight = it, variationSettings = FontVariation.Settings(FontVariation.weight(it.weight))) },
)
val RucheSans = ruche(R.font.ruche_sans, FontWeight.Normal, FontWeight.Medium, FontWeight.SemiBold, FontWeight.Bold, FontWeight.ExtraBold, FontWeight.Black)
val RucheDisplay = ruche(R.font.ruche_display, FontWeight.Normal, FontWeight.Medium, FontWeight.SemiBold, FontWeight.Bold)

private val base = Typography()
private val RucheTypography = Typography(
    displayLarge = base.displayLarge.copy(fontFamily = RucheDisplay), displayMedium = base.displayMedium.copy(fontFamily = RucheDisplay),
    displaySmall = base.displaySmall.copy(fontFamily = RucheDisplay), headlineLarge = base.headlineLarge.copy(fontFamily = RucheDisplay),
    headlineMedium = base.headlineMedium.copy(fontFamily = RucheDisplay), headlineSmall = base.headlineSmall.copy(fontFamily = RucheDisplay),
    titleLarge = base.titleLarge.copy(fontFamily = RucheSans), titleMedium = base.titleMedium.copy(fontFamily = RucheSans),
    titleSmall = base.titleSmall.copy(fontFamily = RucheSans), bodyLarge = base.bodyLarge.copy(fontFamily = RucheSans),
    bodyMedium = base.bodyMedium.copy(fontFamily = RucheSans), bodySmall = base.bodySmall.copy(fontFamily = RucheSans),
    labelLarge = base.labelLarge.copy(fontFamily = RucheSans), labelMedium = base.labelMedium.copy(fontFamily = RucheSans),
    labelSmall = base.labelSmall.copy(fontFamily = RucheSans),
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
        outline = t.borderStrong, outlineVariant = t.border, error = t.danger,
    )
    MaterialTheme(colorScheme = scheme, typography = RucheTypography) {
        CompositionLocalProvider(LocalTheme provides t, content = content)
    }
}
