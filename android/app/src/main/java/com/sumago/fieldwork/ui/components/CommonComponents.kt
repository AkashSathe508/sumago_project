package com.sumago.fieldwork.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

enum class BottomTab(val label: String, val icon: ImageVector) {
    Today("Today", AppIcons.Flag),
    Plan("Plan", AppIcons.ListCheck),
    Log("Log", AppIcons.Clipboard),
    Map("Map", AppIcons.Map),
    More("More", AppIcons.Grid)
}

enum class PillTone { Blue, Purple, Green, Amber, Red, Neutral }

@Composable
fun pillColors(tone: PillTone): Pair<Color, Color> {
    val c = FieldWorkTheme.colors
    return when (tone) {
        PillTone.Blue -> c.blueBg to c.blueFg
        PillTone.Purple -> c.purpleBg to c.purpleFg
        PillTone.Green -> c.greenBg to c.greenFg
        PillTone.Amber -> c.amberBg to c.amberFg
        PillTone.Red -> c.redBg to c.redFg
        PillTone.Neutral -> c.surfaceVariant to c.textSecondary
    }
}

@Composable
fun BrandHeader(modifier: Modifier = Modifier) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(44.dp)
                .clip(RoundedCornerShape(13.dp))
                .background(c.brandBg),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "UW",
                style = MaterialTheme.typography.titleMedium.copy(
                    fontWeight = FontWeight.Bold,
                    color = c.brandFg
                )
            )
        }
        Spacer(Modifier.width(12.dp))
        Column {
            Text(
                text = "Unified Work & Learning",
                style = MaterialTheme.typography.titleMedium.copy(
                    fontWeight = FontWeight.Bold,
                    color = c.ink
                )
            )
            Text(
                text = "Field Work & Attendance",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
    }
}

@Composable
fun ScreenHeader(
    title: String,
    subtitle: String,
    showBell: Boolean = true,
    showBellDot: Boolean = false,
    showFilterInsteadOfBell: Boolean = false,
    showAvatar: Boolean = true,
    rightTextAction: String? = null,
    rightTextEnabled: Boolean = true,
    onBellClick: () -> Unit = {},
    onFilterClick: () -> Unit = {},
    onAvatarClick: () -> Unit = {},
    onRightTextClick: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = FieldWorkTheme.spacing.screenHorizontal)
            .padding(top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.headlineLarge.copy(color = c.ink),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
            )
        }
        if (rightTextAction != null) {
            Text(
                text = rightTextAction,
                style = MaterialTheme.typography.titleSmall.copy(
                    color = if (rightTextEnabled) c.primary else c.textMuted
                ),
                modifier = Modifier
                    .clip(RoundedCornerShape(8.dp))
                    .clickable(enabled = rightTextEnabled, onClick = onRightTextClick)
                    .padding(horizontal = 8.dp, vertical = 6.dp)
            )
        } else {
            if (showBell || showFilterInsteadOfBell) {
                Surface(
                    modifier = Modifier
                        .size(40.dp)
                        .clickable(onClick = if (showFilterInsteadOfBell) onFilterClick else onBellClick),
                    shape = RoundedCornerShape(12.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = if (showFilterInsteadOfBell) AppIcons.Filter else AppIcons.Bell,
                            contentDescription = if (showFilterInsteadOfBell) "Filter" else "Notifications",
                            tint = c.ink,
                            modifier = Modifier.size(19.dp)
                        )
                        if (showBellDot && !showFilterInsteadOfBell) {
                            Box(
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .padding(top = 8.dp, end = 8.dp)
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(c.notificationDot)
                            )
                        }
                    }
                }
            }
            if (showAvatar) {
                Spacer(Modifier.width(10.dp))
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(c.purpleBg)
                        .clickable(onClick = onAvatarClick),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "SK",
                        style = MaterialTheme.typography.titleSmall.copy(
                            color = c.purpleFg,
                            fontWeight = FontWeight.Bold
                        )
                    )
                }
            }
        }
    }
}

@Composable
fun BackTopBar(
    title: String,
    onBack: () -> Unit,
    trailing: @Composable (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(40.dp)
                .clip(CircleShape)
                .clickable(onClick = onBack),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = AppIcons.ChevronLeft,
                contentDescription = "Back",
                tint = c.ink,
                modifier = Modifier.size(22.dp)
            )
        }
        Spacer(Modifier.width(4.dp))
        Text(
            text = title,
            style = MaterialTheme.typography.titleLarge.copy(color = c.ink),
            modifier = Modifier.weight(1f),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        if (trailing != null) {
            Spacer(Modifier.width(8.dp))
            trailing()
        }
    }
}

@Composable
fun GroupedCard(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = FieldWorkTheme.radii.lg,
    backgroundColor: Color = FieldWorkTheme.colors.surface,
    borderColor: Color = FieldWorkTheme.colors.border,
    content: @Composable ColumnScope.() -> Unit
) {
    val c = FieldWorkTheme.colors
    val shape = RoundedCornerShape(cornerRadius)
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .then(
                if (!c.isDark) Modifier.shadow(6.dp, shape, ambientColor = c.shadow, spotColor = c.shadow)
                else Modifier
            ),
        shape = shape,
        color = backgroundColor,
        border = BorderStroke(1.dp, borderColor)
    ) {
        Column(content = content)
    }
}

@Composable
fun CardDivider(modifier: Modifier = Modifier) {
    HorizontalDivider(
        modifier = modifier,
        thickness = 1.dp,
        color = FieldWorkTheme.colors.divider
    )
}

@Composable
fun StatusPill(
    text: String,
    tone: PillTone,
    leadingIcon: ImageVector? = null,
    outlined: Boolean = false,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val (bg, fg) = pillColors(tone)
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
        color = if (outlined) c.surface else bg,
        border = if (outlined) BorderStroke(1.dp, c.border) else null
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Center
        ) {
            if (leadingIcon != null) {
                Icon(
                    imageVector = leadingIcon,
                    contentDescription = null,
                    tint = if (outlined) c.ink else fg,
                    modifier = Modifier.size(14.dp)
                )
                Spacer(Modifier.width(5.dp))
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelMedium.copy(
                    color = if (outlined) c.ink else fg,
                    fontWeight = FontWeight.SemiBold
                ),
                maxLines = 1
            )
        }
    }
}

@Composable
fun IconTile(
    icon: ImageVector,
    tone: PillTone,
    size: Dp = 40.dp,
    iconSize: Dp = 20.dp,
    cornerRadius: Dp = 12.dp,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val (bg, fg) = if (tone == PillTone.Neutral) {
        c.neutralIconBg to c.neutralIconFg
    } else {
        pillColors(tone)
    }
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(cornerRadius))
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = fg,
            modifier = Modifier.size(iconSize)
        )
    }
}

@Composable
fun AvatarCircle(
    initials: String,
    tone: PillTone,
    size: Dp = 40.dp,
    borderColor: Color? = null,
    modifier: Modifier = Modifier
) {
    val (bg, fg) = pillColors(tone)
    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(bg)
            .then(
                if (borderColor != null) Modifier.border(2.5.dp, borderColor, CircleShape)
                else Modifier
            ),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = initials,
            style = MaterialTheme.typography.titleSmall.copy(
                color = fg,
                fontWeight = FontWeight.Bold,
                fontSize = if (size >= 52.dp) 18.sp else 13.sp
            )
        )
    }
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    leadingIcon: ImageVector? = null,
    enabled: Boolean = true,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier
            .fillMaxWidth()
            .height(FieldWorkTheme.spacing.buttonHeight),
        shape = RoundedCornerShape(FieldWorkTheme.radii.md),
        colors = ButtonDefaults.buttonColors(
            containerColor = c.primary,
            contentColor = c.onPrimary,
            disabledContainerColor = c.primary.copy(alpha = 0.4f),
            disabledContentColor = c.onPrimary.copy(alpha = 0.7f)
        ),
        elevation = ButtonDefaults.buttonElevation(0.dp, 0.dp),
        contentPadding = PaddingValues(horizontal = 20.dp)
    ) {
        if (leadingIcon != null) {
            Icon(
                imageVector = leadingIcon,
                contentDescription = null,
                modifier = Modifier.size(19.dp)
            )
            Spacer(Modifier.width(8.dp))
        }
        Text(
            text = text,
            style = MaterialTheme.typography.labelLarge
        )
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    leadingIcon: ImageVector? = null,
    textColor: Color = FieldWorkTheme.colors.ink,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .height(FieldWorkTheme.spacing.buttonHeight)
            .clip(RoundedCornerShape(FieldWorkTheme.radii.md))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(FieldWorkTheme.radii.md),
        color = if (c.isDark) c.surfaceVariant else c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp),
            horizontalArrangement = Arrangement.Center,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (leadingIcon != null) {
                Icon(
                    imageVector = leadingIcon,
                    contentDescription = null,
                    tint = textColor,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(8.dp))
            }
            Text(
                text = text,
                style = MaterialTheme.typography.labelLarge.copy(color = textColor)
            )
        }
    }
}

@Composable
fun SegmentedControl(
    options: List<String>,
    selectedIndex: Int,
    onSelect: (Int) -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = c.surfaceVariant,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(3.dp)
        ) {
            options.forEachIndexed { idx, label ->
                val selected = idx == selectedIndex
                val shape = RoundedCornerShape(11.dp)
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(38.dp)
                        .then(
                            if (selected) {
                                Modifier
                                    .shadow(2.dp, shape, ambientColor = c.shadow, spotColor = c.shadow)
                                    .clip(shape)
                                    .background(if (c.isDark) c.surface else c.surface)
                            } else {
                                Modifier.clip(shape)
                            }
                        )
                        .clickable { onSelect(idx) },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        style = MaterialTheme.typography.titleSmall.copy(
                            color = if (selected) c.ink else c.textSecondary,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                        ),
                        maxLines = 1
                    )
                }
            }
        }
    }
}

@Composable
fun FieldWorkBottomBar(
    selectedTab: BottomTab,
    onTabSelected: (BottomTab) -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(c.surface)
    ) {
        HorizontalDivider(thickness = 1.dp, color = c.border)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .height(FieldWorkTheme.spacing.bottomBarHeight),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BottomTab.entries.forEach { tab ->
                val selected = tab == selectedTab
                val tint = if (selected) c.navActive else c.navInactive
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { onTabSelected(tab) }
                        .padding(vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = tab.icon,
                        contentDescription = tab.label,
                        tint = tint,
                        modifier = Modifier.size(22.dp)
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = tab.label,
                        style = MaterialTheme.typography.labelSmall.copy(
                            color = tint,
                            fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium
                        )
                    )
                }
            }
        }
    }
}

@Composable
fun StyledMapCanvas(
    modifier: Modifier = Modifier,
    showRoute: Boolean = false,
    showWater: Boolean = true,
    showDimOverlay: Boolean = false,
    overlayContent: @Composable () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    Box(modifier = modifier) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Base land
            drawRect(color = c.mapLand)

            // Park zones
            drawRoundRect(
                color = c.mapPark,
                topLeft = Offset(w * 0.56f, h * 0.14f),
                size = Size(w * 0.28f, h * 0.20f),
                cornerRadius = CornerRadius(12f, 12f)
            )
            drawRoundRect(
                color = c.mapPark,
                topLeft = Offset(w * 0.08f, h * 0.44f),
                size = Size(w * 0.22f, h * 0.12f),
                cornerRadius = CornerRadius(12f, 12f)
            )

            // Water diagonal near bottom
            if (showWater) {
                val water = Path().apply {
                    moveTo(0f, h * 0.68f)
                    lineTo(w * 0.28f, h * 0.78f)
                    lineTo(w * 0.54f, h * 0.71f)
                    lineTo(w * 0.85f, h * 0.78f)
                    lineTo(w, h * 0.74f)
                    lineTo(w, h)
                    lineTo(0f, h)
                    close()
                }
                drawPath(water, color = c.mapWater)
            }

            // City blocks grid
            val vRoads = listOf(0.06f, 0.24f, 0.44f, 0.64f, 0.84f)
            val hRoads = listOf(0.08f, 0.20f, 0.34f, 0.48f, 0.62f, 0.76f)
            val pad = 10f
            for (i in 0 until vRoads.size - 1) {
                for (j in 0 until hRoads.size - 1) {
                    val x = w * vRoads[i] + pad
                    val y = h * hRoads[j] + pad
                    val bw = w * (vRoads[i + 1] - vRoads[i]) - pad * 2
                    val bh = h * (hRoads[j + 1] - hRoads[j]) - pad * 2
                    if ((i + j) % 3 != 1) {
                        drawRoundRect(
                            color = c.mapBlock,
                            topLeft = Offset(x, y),
                            size = Size(bw.coerceAtLeast(8f), bh.coerceAtLeast(8f)),
                            cornerRadius = CornerRadius(8f, 8f)
                        )
                    }
                }
            }

            // Road borders then roads
            vRoads.forEachIndexed { idx, fx ->
                val rw = if (idx == 1) 24f else 13f
                drawLine(
                    color = c.mapRoadBorder,
                    start = Offset(w * fx, 0f),
                    end = Offset(w * fx, h),
                    strokeWidth = rw + 4f
                )
            }
            hRoads.forEachIndexed { idx, fy ->
                val rw = if (idx == 2 || idx == 4) 20f else 12f
                drawLine(
                    color = c.mapRoadBorder,
                    start = Offset(0f, h * fy),
                    end = Offset(w, h * fy),
                    strokeWidth = rw + 4f
                )
            }
            vRoads.forEachIndexed { idx, fx ->
                val rw = if (idx == 1) 24f else 13f
                drawLine(
                    color = c.mapRoad,
                    start = Offset(w * fx, 0f),
                    end = Offset(w * fx, h),
                    strokeWidth = rw
                )
            }
            hRoads.forEachIndexed { idx, fy ->
                val rw = if (idx == 2 || idx == 4) 20f else 12f
                drawLine(
                    color = c.mapRoad,
                    start = Offset(0f, h * fy),
                    end = Offset(w, h * fy),
                    strokeWidth = rw
                )
            }

            // Optional route line
            if (showRoute) {
                val routePath = Path().apply {
                    moveTo(w * 0.16f, h * 0.90f)
                    lineTo(w * 0.16f, h * 0.65f)
                    lineTo(w * 0.31f, h * 0.57f)
                    lineTo(w * 0.39f, h * 0.45f)
                    lineTo(w * 0.54f, h * 0.40f)
                    lineTo(w * 0.61f, h * 0.31f)
                    lineTo(w * 0.77f, h * 0.25f)
                }
                drawPath(
                    path = routePath,
                    color = c.mapRoute.copy(alpha = 0.28f),
                    style = Stroke(width = 22f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                )
                drawPath(
                    path = routePath,
                    color = c.mapRoute,
                    style = Stroke(width = 9f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                )
            }
        }
        if (showDimOverlay) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.scrim)
            )
        }
        overlayContent()
    }
}

@Composable
fun SectionTitleRow(
    title: String,
    trailingText: String? = null,
    trailingPill: (@Composable () -> Unit)? = null,
    onTrailingClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = FieldWorkTheme.spacing.screenHorizontal),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.titleLarge.copy(color = c.ink),
            modifier = Modifier.weight(1f)
        )
        if (trailingPill != null) {
            trailingPill()
        } else if (trailingText != null) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = if (onTrailingClick != null) {
                    Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable(onClick = onTrailingClick)
                        .padding(horizontal = 4.dp, vertical = 2.dp)
                } else Modifier
            ) {
                Text(
                    text = trailingText,
                    style = MaterialTheme.typography.titleSmall.copy(
                        color = if (onTrailingClick != null) c.primary else c.textMuted
                    )
                )
                if (onTrailingClick != null) {
                    Spacer(Modifier.width(2.dp))
                    Icon(
                        imageVector = AppIcons.ChevronRight,
                        contentDescription = null,
                        tint = c.primary,
                        modifier = Modifier.size(15.dp)
                    )
                }
            }
        }
    }
}
