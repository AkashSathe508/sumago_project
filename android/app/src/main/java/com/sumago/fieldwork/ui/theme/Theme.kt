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
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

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
    // Semantic soft tints and foregrounds sampled from mockups
    val blueBg: Color,
    val blueFg: Color,
    val purpleBg: Color,
    val purpleFg: Color,
    val greenBg: Color,
    val greenFg: Color,
    val amberBg: Color,
    val amberFg: Color,
    val redBg: Color,
    val redFg: Color,
    val neutralIconBg: Color,
    val neutralIconFg: Color,
    // Check-in primary hero circle on Today & camera shutter ring
    val heroCircleBg: Color,
    val heroCircleFg: Color,
    val heroArc: Color,
    val heroArcTrack: Color,
    // Brand badge ("UW")
    val brandBg: Color,
    val brandFg: Color,
    // Selected day / active pill dark chip
    val selectedChipBg: Color,
    val selectedChipFg: Color,
    // Map layers
    val mapLand: Color,
    val mapBlock: Color,
    val mapRoad: Color,
    val mapRoadBorder: Color,
    val mapPark: Color,
    val mapWater: Color,
    val mapRoute: Color,
    val mapLabel: Color,
    // Camera backdrop & translucent overlays
    val cameraTop: Color,
    val cameraBottom: Color,
    val cameraControlBg: Color,
    val cameraControlBorder: Color,
    val cameraText: Color,
    val cameraTextMuted: Color,
    val sheetHandle: Color,
    val scrim: Color,
    val notificationDot: Color,
    // Progress bars & chart fills
    val barTrack: Color,
    val barGreen: Color,
    val barBlue: Color,
    val barAmber: Color,
    val chartPlanned: Color,
    val chartDone: Color,
    val white: Color
)

private val LightFieldWorkColors = FieldWorkColors(
    isDark = false,
    background = Color(0xFFEFF4F8),
    surface = Color(0xFFFFFFFF),
    surfaceVariant = Color(0xFFF7F9FC),
    border = Color(0xFFE2E9F2),
    divider = Color(0xFFE8EEF5),
    primary = Color(0xFF1D6EA8),
    onPrimary = Color(0xFFFFFFFF),
    ink = Color(0xFF16233A),
    textSecondary = Color(0xFF3D4E68),
    textMuted = Color(0xFF5B6B84),
    navActive = Color(0xFF1D6EA8),
    navInactive = Color(0xFF8A99AE),
    shadow = Color(0x1416233A),
    blueBg = Color(0xFFB8DDFA),
    blueFg = Color(0xFF0E4467),
    purpleBg = Color(0xFFD5C6FA),
    purpleFg = Color(0xFF3B2A6B),
    greenBg = Color(0xFFD8F2E9),
    greenFg = Color(0xFF0D5540),
    amberBg = Color(0xFFFBE3B8),
    amberFg = Color(0xFF6B4406),
    redBg = Color(0xFFF8D3D3),
    redFg = Color(0xFF7A2020),
    neutralIconBg = Color(0xFFF1F5F9),
    neutralIconFg = Color(0xFF3D4E68),
    heroCircleBg = Color(0xFF16233A),
    heroCircleFg = Color(0xFFFFFFFF),
    heroArc = Color(0xFF1D6EA8),
    heroArcTrack = Color(0xFFE2E9F2),
    brandBg = Color(0xFF16233A),
    brandFg = Color(0xFFFFFFFF),
    selectedChipBg = Color(0xFF16233A),
    selectedChipFg = Color(0xFFFFFFFF),
    mapLand = Color(0xFFF6F8F4),
    mapBlock = Color(0xFFE9EFE6),
    mapRoad = Color(0xFFFFFFFF),
    mapRoadBorder = Color(0xFFDCE4D8),
    mapPark = Color(0xFFD6EAD4),
    mapWater = Color(0xFFCEDFE6),
    mapRoute = Color(0xFF1D6EA8),
    mapLabel = Color(0xFF3D4E68),
    cameraTop = Color(0xFF25303E),
    cameraBottom = Color(0xFF1F2936),
    cameraControlBg = Color(0x553B4859),
    cameraControlBorder = Color(0x40FFFFFF),
    cameraText = Color(0xFFFFFFFF),
    cameraTextMuted = Color(0xFFB7C2D0),
    sheetHandle = Color(0xFFD0DAE6),
    scrim = Color(0x5216233A),
    notificationDot = Color(0xFFB93838),
    barTrack = Color(0xFFF1F5F9),
    barGreen = Color(0xFFC5EBDC),
    barBlue = Color(0xFFA7D4F8),
    barAmber = Color(0xFFF8DDA9),
    chartPlanned = Color(0xFFB8DDFA),
    chartDone = Color(0xFFD5C6FA),
    white = Color(0xFFFFFFFF)
)

private val DarkFieldWorkColors = FieldWorkColors(
    isDark = true,
    background = Color(0xFF1B2634),
    surface = Color(0xFF2D384A),
    surfaceVariant = Color(0xFF253141),
    border = Color(0xFF3B4759),
    divider = Color(0xFF374356),
    primary = Color(0xFFB8DDFA),
    onPrimary = Color(0xFF12293C),
    ink = Color(0xFFEDF2F8),
    textSecondary = Color(0xFFC6D2E1),
    textMuted = Color(0xFF9BABC0),
    navActive = Color(0xFFBFE1FA),
    navInactive = Color(0xFF7D8EA6),
    shadow = Color(0x2E0B111A),
    blueBg = Color(0xFF2C4A64),
    blueFg = Color(0xFFBFE1FA),
    purpleBg = Color(0xFF3A3559),
    purpleFg = Color(0xFFD8CCFB),
    greenBg = Color(0xFF22403A),
    greenFg = Color(0xFFA9E6CE),
    amberBg = Color(0xFF4B3C22),
    amberFg = Color(0xFFF3D49B),
    redBg = Color(0xFF4B2B2F),
    redFg = Color(0xFFF3B9BC),
    neutralIconBg = Color(0xFF344154),
    neutralIconFg = Color(0xFFC6D2E1),
    heroCircleBg = Color(0xFFB8DDFA),
    heroCircleFg = Color(0xFF12293C),
    heroArc = Color(0xFFB8DDFA),
    heroArcTrack = Color(0xFF3B4759),
    brandBg = Color(0xFFB8DDFA),
    brandFg = Color(0xFF12293C),
    selectedChipBg = Color(0xFFB8DDFA),
    selectedChipFg = Color(0xFF12293C),
    mapLand = Color(0xFF2A3646),
    mapBlock = Color(0xFF212C3B),
    mapRoad = Color(0xFF3A4759),
    mapRoadBorder = Color(0xFF232E3D),
    mapPark = Color(0xFF243A32),
    mapWater = Color(0xFF3B5065),
    mapRoute = Color(0xFF8CC7F2),
    mapLabel = Color(0xFF9BABC0),
    cameraTop = Color(0xFF25303E),
    cameraBottom = Color(0xFF1F2936),
    cameraControlBg = Color(0x663B4859),
    cameraControlBorder = Color(0x40FFFFFF),
    cameraText = Color(0xFFFFFFFF),
    cameraTextMuted = Color(0xFFB7C2D0),
    sheetHandle = Color(0xFF4A586B),
    scrim = Color(0x730A1019),
    notificationDot = Color(0xFFE58C90),
    barTrack = Color(0xFF253141),
    barGreen = Color(0xFF22403A),
    barBlue = Color(0xFF2C4A64),
    barAmber = Color(0xFF4B3C22),
    chartPlanned = Color(0xFF2C4A64),
    chartDone = Color(0xFF3A3559),
    white = Color(0xFFFFFFFF)
)

@Immutable
data class FieldWorkSpacing(
    val xxs: Dp = 4.dp,
    val xs: Dp = 8.dp,
    val sm: Dp = 12.dp,
    val md: Dp = 16.dp,
    val screenHorizontal: Dp = 20.dp,
    val lg: Dp = 20.dp,
    val xl: Dp = 24.dp,
    val xxl: Dp = 32.dp,
    val cardPadding: Dp = 18.dp,
    val buttonHeight: Dp = 54.dp,
    val bottomBarHeight: Dp = 64.dp
)

@Immutable
data class FieldWorkRadii(
    val xs: Dp = 8.dp,
    val sm: Dp = 12.dp,
    val md: Dp = 14.dp,
    val lg: Dp = 18.dp,
    val xl: Dp = 22.dp,
    val sheet: Dp = 28.dp,
    val pill: Dp = 999.dp
)

val FieldWorkTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 42.sp,
        lineHeight = 48.sp,
        letterSpacing = (-0.8).sp
    ),
    headlineLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 30.sp,
        lineHeight = 36.sp,
        letterSpacing = (-0.4).sp
    ),
    headlineMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.3).sp
    ),
    headlineSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 22.sp,
        lineHeight = 28.sp,
        letterSpacing = (-0.2).sp
    ),
    titleLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Bold,
        fontSize = 19.sp,
        lineHeight = 24.sp
    ),
    titleMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp
    ),
    titleSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodyLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 15.sp,
        lineHeight = 22.sp
    ),
    bodyMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp
    ),
    bodySmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Normal,
        fontSize = 13.sp,
        lineHeight = 18.sp
    ),
    labelLarge = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 20.sp
    ),
    labelMedium = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.sp,
        lineHeight = 16.sp
    ),
    labelSmall = TextStyle(
        fontFamily = FontFamily.SansSerif,
        fontWeight = FontWeight.Medium,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.2.sp
    )
)

val FieldWorkShapes = Shapes(
    small = RoundedCornerShape(12.dp),
    medium = RoundedCornerShape(16.dp),
    large = RoundedCornerShape(20.dp),
    extraLarge = RoundedCornerShape(28.dp)
)

private val LocalFieldWorkColors = staticCompositionLocalOf { LightFieldWorkColors }
private val LocalFieldWorkSpacing = staticCompositionLocalOf { FieldWorkSpacing() }
private val LocalFieldWorkRadii = staticCompositionLocalOf { FieldWorkRadii() }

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
}

@Composable
fun FieldWorkTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val fwColors = if (darkTheme) DarkFieldWorkColors else LightFieldWorkColors

    val materialScheme = if (darkTheme) {
        darkColorScheme(
            primary = fwColors.primary,
            onPrimary = fwColors.onPrimary,
            background = fwColors.background,
            onBackground = fwColors.ink,
            surface = fwColors.surface,
            onSurface = fwColors.ink,
            surfaceVariant = fwColors.surfaceVariant,
            onSurfaceVariant = fwColors.textSecondary,
            outline = fwColors.border,
            error = fwColors.redFg,
            errorContainer = fwColors.redBg,
            onErrorContainer = fwColors.redFg
        )
    } else {
        lightColorScheme(
            primary = fwColors.primary,
            onPrimary = fwColors.onPrimary,
            background = fwColors.background,
            onBackground = fwColors.ink,
            surface = fwColors.surface,
            onSurface = fwColors.ink,
            surfaceVariant = fwColors.surfaceVariant,
            onSurfaceVariant = fwColors.textSecondary,
            outline = fwColors.border,
            error = fwColors.redFg,
            errorContainer = fwColors.redBg,
            onErrorContainer = fwColors.redFg
        )
    }

    CompositionLocalProvider(
        LocalFieldWorkColors provides fwColors,
        LocalFieldWorkSpacing provides FieldWorkSpacing(),
        LocalFieldWorkRadii provides FieldWorkRadii()
    ) {
        MaterialTheme(
            colorScheme = materialScheme,
            typography = FieldWorkTypography,
            shapes = FieldWorkShapes,
            content = content
        )
    }
}
