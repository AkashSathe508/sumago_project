@file:OptIn(androidx.compose.ui.text.ExperimentalTextApi::class)

package com.sumago.fieldwork.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.ReadOnlyComposable
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat
import android.app.Activity
import android.graphics.drawable.ColorDrawable
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontVariation
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineBreak
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.R

// Bundled faces (SIL OFL 1.1, licence text in res/raw). Inter is variable, so each
// weight is an instance rather than a static file: 420/520/640/680 are all used.
private fun interInstance(weight: Int) = Font(
    resId = R.font.inter_variable,
    weight = FontWeight(weight),
    variationSettings = FontVariation.Settings(FontVariation.weight(weight))
)

val InterFamily = FontFamily(
    interInstance(400), interInstance(420), interInstance(500), interInstance(520),
    interInstance(600), interInstance(640), interInstance(680), interInstance(700)
)

val PlexMonoFamily = FontFamily(
    Font(R.font.ibm_plex_mono_regular, FontWeight(400)),
    Font(R.font.ibm_plex_mono_medium, FontWeight(600))
)

// Company website brand typeface (sumagoinfotech.com, SIL OFL 1.1 in res/raw).
private fun lexendInstance(weight: Int) = Font(
    resId = R.font.lexend_deca_variable,
    weight = FontWeight(weight),
    variationSettings = FontVariation.Settings(FontVariation.weight(weight))
)

val LexendDecaFamily = FontFamily(
    lexendInstance(400),
    lexendInstance(500),
    lexendInstance(600),
    lexendInstance(700),
    lexendInstance(800)
)

@Immutable
data class FieldWorkColors(
    val isDark: Boolean,
    val background: Color,
    val surface: Color,
    val surfaceVariant: Color,
    val border: Color,
    val divider: Color,
    val primary: Color,
    val onPrimary: Color,
    val ink: Color,
    val textSecondary: Color,
    val textMuted: Color,
    val navActive: Color,
    val navInactive: Color,
    val shadow: Color,
    val accent: Color,
    val onAccent: Color,
    val accentSubtle: Color,
    val error: Color,
    val errorSubtle: Color,
    val mapBackground: Color,
    val mapAttribution: Color,
    val mapDot: Color,
    val mapDotSelected: Color,
    val mapRoute: Color,
    val cameraBackdrop: Color,
    val cameraControlBg: Color,
    val cameraControlBorder: Color,
    val cameraText: Color,
    val cameraTextMuted: Color,
    val sheetHandle: Color,
    val scrim: Color,
    val notificationDot: Color,
    val white: Color,
    val tileSky: Color,
    val tileLilac: Color,
    val tileMint: Color,
    val onTileSky: Color,
    val onTileLilac: Color,
    val onTileMint: Color,
    // Additive contrast / control-edge / semantic alert tokens (existing palette untouched).
    val textFaint: Color,
    val controlBorder: Color,
    val hairline: Color,
    val successText: Color,
    val successBg: Color,
    val warningText: Color,
    val warningBg: Color,
    val dangerText: Color,
    val dangerBg: Color,
    val infoText: Color,
    val infoBg: Color,
    val alertInfoBorder: Color,
    val alertInfoIcon: Color,
    val alertWarningBorder: Color,
    val alertWarningIcon: Color,
    val alertWarningText: Color,
    val alertDangerBorder: Color,
    val alertDangerIcon: Color,
    val alertDangerText: Color,
    val alertSuccessBorder: Color,
    val alertSuccessIcon: Color,
    val alertSuccessText: Color
)

// Existing light mode colour values are preserved verbatim.
private val LightFieldWorkColors = FieldWorkColors(
    isDark = false,
    background = Color(0xFFEFF4F8),
    surface = Color(0xFFFFFFFF),
    surfaceVariant = Color(0xFFF7F9FC),
    border = Color(0xFFDCE5EF),
    divider = Color(0xFFE6EDF4),
    primary = Color(0xFF16233A),
    onPrimary = Color(0xFFFFFFFF),
    ink = Color(0xFF16233A),
    textSecondary = Color(0xFF3D4E68),
    textMuted = Color(0xFF5B6B84),
    navActive = Color(0xFF1D6EA8),
    navInactive = Color(0xFF5E6B7F),
    shadow = Color(0x1416233A),
    accent = Color(0xFF1D6EA8),
    onAccent = Color(0xFFFFFFFF),
    accentSubtle = Color(0xFFDCEBF8),
    error = Color(0xFFB3261E),
    errorSubtle = Color(0xFFF7E7E5),
    mapBackground = Color(0xFFE6EDF4),
    mapAttribution = Color(0xFF5B6B84),
    mapDot = Color(0xFF16233A),
    mapDotSelected = Color(0xFF1D6EA8),
    mapRoute = Color(0xFF1D6EA8),
    cameraBackdrop = Color(0xFF0E1622),
    cameraControlBg = Color(0x6616233A),
    cameraControlBorder = Color(0x33FFFFFF),
    cameraText = Color(0xFFF7F9FC),
    cameraTextMuted = Color(0xFFC6D2E1),
    sheetHandle = Color(0xFFCFDAE8),
    scrim = Color(0x52101B2A),
    notificationDot = Color(0xFFD14343),
    white = Color(0xFFFFFFFF),
    tileSky = Color(0xFFB8DDFA),
    tileLilac = Color(0xFFD5C6FA),
    tileMint = Color(0xFFD8F2E9),
    onTileSky = Color(0xFF123A5C),
    onTileLilac = Color(0xFF2C1E52),
    onTileMint = Color(0xFF10402F),
    textFaint = Color(0xFF656E7D),
    controlBorder = Color(0xFF7C8A9C),
    hairline = Color(0x1416233A),
    successText = Color(0xFF1B6B50),
    successBg = Color(0xFFD8F2E9),
    warningText = Color(0xFF8A5F14),
    warningBg = Color(0xFFF6DCA8),
    dangerText = Color(0xFF8C3A35),
    dangerBg = Color(0xFFF4CFCF),
    infoText = Color(0xFF16233A),
    infoBg = Color(0xFFDCE9F6),
    alertInfoBorder = Color(0xFF1D6EA8),
    alertInfoIcon = Color(0xFF1D6EA8),
    alertWarningBorder = Color(0xFF8A5F14),
    alertWarningIcon = Color(0xFF8A5F14),
    alertWarningText = Color(0xFF4A3410),
    alertDangerBorder = Color(0xFF8C3A35),
    alertDangerIcon = Color(0xFF8C3A35),
    alertDangerText = Color(0xFF5C2220),
    alertSuccessBorder = Color(0xFF1B6B50),
    alertSuccessIcon = Color(0xFF1B6B50),
    alertSuccessText = Color(0xFF14503C)
)

// Existing dark mode colour values are preserved verbatim.
private val DarkFieldWorkColors = FieldWorkColors(
    isDark = true,
    background = Color(0xFF1B2634),
    surface = Color(0xFF2D384A),
    surfaceVariant = Color(0xFF253141),
    border = Color(0xFF3B4759),
    divider = Color(0xFF33404F),
    primary = Color(0xFFB8DDFA),
    onPrimary = Color(0xFF12293C),
    ink = Color(0xFFEDF2F8),
    textSecondary = Color(0xFFC6D2E1),
    textMuted = Color(0xFF9BABC0),
    navActive = Color(0xFFB8DDFA),
    navInactive = Color(0xFF95A3B7),
    shadow = Color(0x47000000),
    accent = Color(0xFFB8DDFA),
    onAccent = Color(0xFF12293C),
    accentSubtle = Color(0xFF2C4A64),
    error = Color(0xFFF2B8B5),
    errorSubtle = Color(0xFF3B2A2A),
    mapBackground = Color(0xFF161F2B),
    mapAttribution = Color(0xFF9BABC0),
    mapDot = Color(0xFFEDF2F8),
    mapDotSelected = Color(0xFFB8DDFA),
    mapRoute = Color(0xFFB8DDFA),
    cameraBackdrop = Color(0xFF0C131C),
    cameraControlBg = Color(0x882D384A),
    cameraControlBorder = Color(0x33FFFFFF),
    cameraText = Color(0xFFEDF2F8),
    cameraTextMuted = Color(0xFF9BABC0),
    sheetHandle = Color(0xFF4A5769),
    scrim = Color(0x73000000),
    notificationDot = Color(0xFFF0837A),
    white = Color(0xFFFFFFFF),
    tileSky = Color(0xFF2C4A64),
    tileLilac = Color(0xFF3A3559),
    tileMint = Color(0xFF22403A),
    onTileSky = Color(0xFFBFE1FA),
    onTileLilac = Color(0xFFD9CDFB),
    onTileMint = Color(0xFFBFEDD8),
    textFaint = Color(0xFF9CA4AF),
    controlBorder = Color(0xFF7C8798),
    hairline = Color(0x17EDF2F8),
    successText = Color(0xFF8FDCC0),
    successBg = Color(0xFF223A34),
    warningText = Color(0xFFE5BE7E),
    warningBg = Color(0x33F6DCA8),
    dangerText = Color(0xFFF0A9A3),
    dangerBg = Color(0xFF3A2A2C),
    infoText = Color(0xFFEDF2F8),
    infoBg = Color(0xFF24384F),
    alertInfoBorder = Color(0xFFB8DDFA),
    alertInfoIcon = Color(0xFFB8DDFA),
    alertWarningBorder = Color(0xFFE5BE7E),
    alertWarningIcon = Color(0xFFE5BE7E),
    alertWarningText = Color(0xFFF0D9A8),
    alertDangerBorder = Color(0xFFF0A9A3),
    alertDangerIcon = Color(0xFFF0A9A3),
    alertDangerText = Color(0xFFF2B3AE),
    alertSuccessBorder = Color(0xFF8FDCC0),
    alertSuccessIcon = Color(0xFF8FDCC0),
    alertSuccessText = Color(0xFF8FDCC0)
)

@Immutable
data class FieldWorkSpacing(
    val related: Dp = 4.dp,
    val tight: Dp = 8.dp,
    val inRow: Dp = 12.dp,
    val cardPadding: Dp = 16.dp,
    val sibling: Dp = 12.dp,
    val group: Dp = 28.dp,
    val screenHorizontal: Dp = 20.dp,
    val buttonHeight: Dp = 54.dp,
    val bottomBarHeight: Dp = 53.dp,   // mockup nav region is 78 dp total incl. divider and system inset
    // Backward-compatible aliases used across screens
    val xxs: Dp = 4.dp,
    val xs: Dp = 8.dp,
    val sm: Dp = 12.dp,
    val md: Dp = 16.dp,
    val lg: Dp = 20.dp,
    val xl: Dp = 24.dp,
    val xxl: Dp = 28.dp
)

@Immutable
data class FieldWorkRadii(
    val xs: Dp = 8.dp,
    val sm: Dp = 12.dp,
    val iconButton: Dp = 14.dp,
    val md: Dp = 16.dp,
    val lg: Dp = 22.dp,
    val xl: Dp = 22.dp,
    val sheet: Dp = 28.dp,
    val pill: Dp = 999.dp
)

// Visual-system type scale (Section 2.3): Screen title, Hero figure, Section label,
// Row title, Body, Support, Meta (mono/tabular), Micro label.
@Immutable
data class FieldWorkTypeRoles(
    // Mockup type scale: Inter variable for UI, IBM Plex Mono for meta/table figures.
    val screenTitle: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(700),
        fontSize = 30.sp,
        lineHeight = 34.sp,
        letterSpacing = (-0.035).em
    ),
    val heroFigure: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(680),
        fontSize = 24.sp,
        lineHeight = 28.sp,
        letterSpacing = (-0.028).em,
        fontFeatureSettings = "tnum"
    ),
    val cardTitle: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(640),
        fontSize = 15.5.sp,
        lineHeight = 20.sp,
        letterSpacing = (-0.022).em
    ),
    val sectionLabel: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(640),
        fontSize = 18.sp,
        lineHeight = 22.sp,
        letterSpacing = 0.06.em
    ),
    val rowTitle: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(600),
        fontSize = 15.5.sp,
        lineHeight = 20.sp,
        letterSpacing = (-0.012).em
    ),
    val body: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(420),
        fontSize = 15.sp,
        lineHeight = 22.sp,
        letterSpacing = (-0.005).em
    ),
    val support: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(500),
        fontSize = 12.5.sp,
        lineHeight = 17.sp,
        letterSpacing = (-0.005).em
    ),
    val meta: TextStyle = TextStyle(
        fontFamily = PlexMonoFamily,
        fontWeight = FontWeight(400),
        fontSize = 11.5.sp,
        lineHeight = 14.sp,
        letterSpacing = (-0.01).em
    ),
    val microLabel: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(640),
        fontSize = 10.sp,
        lineHeight = 13.sp,
        letterSpacing = 0.10.em
    ),
    val chip: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(600),
        fontSize = 12.sp,
        lineHeight = 16.sp,
        letterSpacing = (-0.01).em
    ),
    val tileLabel: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(680),
        fontSize = 10.sp,
        lineHeight = 12.sp,
        letterSpacing = 0.11.em
    ),
    val tileValue: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(700),
        fontSize = 20.sp,
        lineHeight = 22.sp,
        letterSpacing = (-0.04).em,
        fontFeatureSettings = "tnum"
    ),
    val tileFoot: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(520),
        fontSize = 10.5.sp,
        lineHeight = 13.sp
    ),
    val donutFigure: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(700),
        fontSize = 24.sp,
        lineHeight = 28.sp,
        letterSpacing = (-0.04).em,
        fontFeatureSettings = "tnum"
    ),
    val reportsHeadline: TextStyle = TextStyle(
        fontFamily = InterFamily,
        fontWeight = FontWeight(700),
        fontSize = 16.sp,
        lineHeight = 20.sp,
        letterSpacing = (-0.035).em,
        fontFeatureSettings = "tnum"
    )
)

private val DefaultRoles = FieldWorkTypeRoles()

val FieldWorkTypography = Typography(
    displayLarge = DefaultRoles.screenTitle,
    displayMedium = DefaultRoles.screenTitle,
    displaySmall = DefaultRoles.heroFigure,
    headlineLarge = DefaultRoles.screenTitle,
    headlineMedium = DefaultRoles.heroFigure,
    headlineSmall = DefaultRoles.heroFigure,
    titleLarge = DefaultRoles.screenTitle,
    titleMedium = DefaultRoles.rowTitle,
    titleSmall = DefaultRoles.support,
    bodyLarge = DefaultRoles.body,
    bodyMedium = DefaultRoles.support,
    bodySmall = DefaultRoles.meta,
    labelLarge = DefaultRoles.rowTitle,
    labelMedium = DefaultRoles.chip,
    labelSmall = DefaultRoles.microLabel
)

val FieldWorkShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(22.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

private val LocalFieldWorkColors = staticCompositionLocalOf { LightFieldWorkColors }
private val LocalFieldWorkSpacing = staticCompositionLocalOf { FieldWorkSpacing() }
private val LocalFieldWorkRadii = staticCompositionLocalOf { FieldWorkRadii() }
private val LocalFieldWorkTypeRoles = staticCompositionLocalOf { DefaultRoles }

object FieldWorkTheme {
    val colors: FieldWorkColors
        @Composable
        @ReadOnlyComposable
        get() = LocalFieldWorkColors.current

    val spacing: FieldWorkSpacing
        @Composable
        @ReadOnlyComposable
        get() = LocalFieldWorkSpacing.current

    val radii: FieldWorkRadii
        @Composable
        @ReadOnlyComposable
        get() = LocalFieldWorkRadii.current

    val type: FieldWorkTypeRoles
        @Composable
        @ReadOnlyComposable
        get() = LocalFieldWorkTypeRoles.current
}

@Composable
fun FieldWorkTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val fwColors = if (darkTheme) DarkFieldWorkColors else LightFieldWorkColors

    val materialScheme = if (darkTheme) {
        darkColorScheme(
            primary = fwColors.accent,
            onPrimary = fwColors.onAccent,
            background = fwColors.background,
            onBackground = fwColors.ink,
            surface = fwColors.surface,
            onSurface = fwColors.ink,
            surfaceVariant = fwColors.surfaceVariant,
            onSurfaceVariant = fwColors.textSecondary,
            outline = fwColors.border,
            error = fwColors.error,
            errorContainer = fwColors.errorSubtle,
            onErrorContainer = fwColors.error
        )
    } else {
        lightColorScheme(
            primary = fwColors.accent,
            onPrimary = fwColors.onAccent,
            background = fwColors.background,
            onBackground = fwColors.ink,
            surface = fwColors.surface,
            onSurface = fwColors.ink,
            surfaceVariant = fwColors.surfaceVariant,
            onSurfaceVariant = fwColors.textSecondary,
            outline = fwColors.border,
            error = fwColors.error,
            errorContainer = fwColors.errorSubtle,
            onErrorContainer = fwColors.error
        )
    }

    val view = LocalView.current
    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as? Activity)?.window ?: return@SideEffect
            val controller = WindowCompat.getInsetsController(window, view)
            controller.isAppearanceLightStatusBars = !darkTheme
            controller.isAppearanceLightNavigationBars = !darkTheme
            // Replace the splash window background (#B8DDFA) once Compose renders so route
            // transitions, predictive back, and IME resizing never flash light blue behind screens.
            window.setBackgroundDrawable(ColorDrawable(fwColors.background.toArgb()))
        }
    }

    CompositionLocalProvider(
        LocalFieldWorkColors provides fwColors,
        LocalFieldWorkSpacing provides FieldWorkSpacing(),
        LocalFieldWorkRadii provides FieldWorkRadii(),
        LocalFieldWorkTypeRoles provides DefaultRoles
    ) {
        MaterialTheme(
            colorScheme = materialScheme,
            typography = FieldWorkTypography,
            shapes = FieldWorkShapes,
            content = content
        )
    }
}
