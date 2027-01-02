package com.sumago.fieldwork.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Snackbar
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.foundation.selection.selectable
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.text.style.TextAlign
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

enum class ChipTone { Neutral, Sky, Lilac, Mint, Warning, Danger, Accent }

@Composable
fun BrandHeader(modifier: Modifier = Modifier) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier,
        verticalAlignment = Alignment.CenterVertically
    ) {
        // The brand mark is the real logo on a light plate, in both themes: its edge is light and
        // would fringe straight onto a dark surface.
        Box(
            modifier = Modifier
                .size(44.dp)
                .clip(RoundedCornerShape(14.dp))
                .background(if (c.isDark) c.surfaceVariant else c.tileSky),
            contentAlignment = Alignment.Center
        ) {
            androidx.compose.foundation.Image(
                painter = androidx.compose.ui.res.painterResource(id = com.sumago.fieldwork.R.drawable.sumago_logo_small),
                contentDescription = null,
                modifier = Modifier.size(32.dp)
            )
        }
        Spacer(Modifier.width(12.dp))
        Text(
            text = "Sumago",
            style = t.rowTitle.copy(color = c.ink)
        )
    }
}

@Composable
fun ScreenHeader(
    title: String,
    subtitle: String? = null,
    titleSize: androidx.compose.ui.unit.TextUnit = 30.sp,
    topPadding: androidx.compose.ui.unit.Dp = 8.dp,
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
    avatarInitials: String = "",
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = FieldWorkTheme.spacing.screenHorizontal)
            // Mockup header is 22dp shorter than the previous build; fixed here once so every
            // screen inherits it instead of each screen compensating.
            .padding(top = topPadding, bottom = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = t.screenTitle.copy(fontSize = titleSize, color = c.ink),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (!subtitle.isNullOrBlank()) {
                Spacer(Modifier.height(4.dp))
                Text(
                    text = subtitle,
                    style = t.support.copy(color = c.textMuted),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
        if (rightTextAction != null) {
            Box(
                modifier = Modifier
                    .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .clickable(enabled = rightTextEnabled, onClick = onRightTextClick)
                    .padding(horizontal = 8.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = rightTextAction,
                    style = t.chip.copy(color = if (rightTextEnabled) c.accent else c.textFaint)
                )
            }
        } else {
            if (showBell || showFilterInsteadOfBell) {
                // 42dp visual button inside 48x48dp touch target (Item 13).
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .clickable(onClick = if (showFilterInsteadOfBell) onFilterClick else onBellClick),
                    contentAlignment = Alignment.Center
                ) {
                    Surface(
                        modifier = Modifier.size(42.dp),
                        shape = RoundedCornerShape(FieldWorkTheme.radii.iconButton),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.controlBorder)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Icon(
                                imageVector = if (showFilterInsteadOfBell) AppIcons.Filter else AppIcons.Bell,
                                contentDescription = if (showFilterInsteadOfBell) "Filter" else "Notifications",
                                tint = c.ink,
                                modifier = Modifier.size(21.dp)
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
            }
            if (showAvatar && avatarInitials.isNotBlank()) {
                Spacer(Modifier.width(8.dp))
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .clickable(onClick = onAvatarClick),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(CircleShape)
                            .background(c.tileLilac),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = avatarInitials,
                            style = t.chip.copy(color = c.onTileLilac)
                        )
                    }
                }
            }
        }
    }
}

@Composable
fun BackTopBar(
    title: String,
    subtitle: String? = null,
    onBack: () -> Unit,
    trailing: @Composable (() -> Unit)? = null,
    topPadding: Dp = 8.dp,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(start = 12.dp, end = 12.dp, top = topPadding, bottom = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(48.dp)
                .clip(RoundedCornerShape(14.dp))
                .clickable(onClick = onBack),
            contentAlignment = Alignment.Center
        ) {
            Surface(
                modifier = Modifier.size(42.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.iconButton),
                color = c.surface,
                border = BorderStroke(1.dp, c.controlBorder)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Icon(
                        imageVector = AppIcons.ChevronLeft,
                        contentDescription = "Back",
                        tint = c.ink,
                        modifier = Modifier.size(21.dp)
                    )
                }
            }
        }
        Spacer(Modifier.width(8.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = t.heroFigure.copy(color = c.ink),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (!subtitle.isNullOrBlank()) {
                Spacer(Modifier.height(2.dp))
                Text(
                    text = subtitle,
                    style = t.support.copy(color = c.textMuted),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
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
            .shadow(
                elevation = if (c.isDark) 6.dp else 4.dp,
                shape = shape,
                ambientColor = c.shadow,
                spotColor = c.shadow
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
        color = FieldWorkTheme.colors.hairline
    )
}

@Composable
fun IconTile(
    icon: ImageVector,
    modifier: Modifier = Modifier,
    tone: ChipTone = ChipTone.Neutral
) {
    val c = FieldWorkTheme.colors
    val (bg, fg) = when (tone) {
        ChipTone.Sky -> c.tileSky to c.onTileSky
        ChipTone.Lilac -> c.tileLilac to c.onTileLilac
        ChipTone.Mint -> c.tileMint to c.onTileMint
        ChipTone.Warning -> c.warningBg to c.warningText
        ChipTone.Danger -> c.dangerBg to c.dangerText
        ChipTone.Accent -> c.accentSubtle to c.accent
        ChipTone.Neutral -> c.surfaceVariant to c.textMuted
    }
    Box(
        modifier = modifier
            .size(36.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = fg,
            modifier = Modifier.size(17.dp)
        )
    }
}

@Composable
fun StatusChip(
    text: String,
    modifier: Modifier = Modifier,
    tone: ChipTone = ChipTone.Neutral,
    leadingIcon: ImageVector? = null,
    outlined: Boolean = false
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = when (tone) {
        ChipTone.Sky -> c.tileSky to c.onTileSky
        ChipTone.Lilac -> c.tileLilac to c.onTileLilac
        ChipTone.Mint -> c.tileMint to c.onTileMint
        ChipTone.Warning -> c.warningBg to c.warningText
        ChipTone.Danger -> c.dangerBg to c.dangerText
        ChipTone.Accent -> c.accentSubtle to c.accent
        ChipTone.Neutral -> c.surfaceVariant to c.textMuted
    }
    Surface(
        modifier = modifier.heightIn(min = 28.dp),
        shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
        color = if (outlined) c.surface else bg,
        border = if (outlined) BorderStroke(1.dp, c.controlBorder) else null
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 11.dp, vertical = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(5.dp)
        ) {
            if (leadingIcon != null) {
                Icon(
                    imageVector = leadingIcon,
                    contentDescription = null,
                    tint = fg,
                    modifier = Modifier.size(13.dp)
                )
            }
            Text(
                text = text,
                style = t.chip.copy(color = fg),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun NeutralRow(
    title: String,
    modifier: Modifier = Modifier,
    subtitle: String? = null,
    leadingIcon: ImageVector? = null,
    leadingTone: ChipTone = ChipTone.Neutral,
    useIconTile: Boolean = false,
    trailingText: String? = null,
    trailingColor: Color = FieldWorkTheme.colors.textFaint,
    showChevron: Boolean = false,
    onClick: (() -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier
            .fillMaxWidth()
            .sizeIn(minHeight = 48.dp)
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        if (leadingIcon != null) {
            if (useIconTile) {
                IconTile(icon = leadingIcon, tone = leadingTone)
            } else {
                Icon(
                    imageVector = leadingIcon,
                    contentDescription = null,
                    tint = c.textSecondary,
                    modifier = Modifier.size(18.dp)
                )
            }
            Spacer(Modifier.width(12.dp))
        }
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = t.rowTitle.copy(color = c.ink),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            if (!subtitle.isNullOrBlank()) {
                Spacer(Modifier.height(4.dp))
                Text(
                    text = subtitle,
                    style = t.support.copy(color = c.textMuted),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
        if (!trailingText.isNullOrBlank()) {
            Spacer(Modifier.width(12.dp))
            Text(
                text = trailingText,
                style = t.meta.copy(color = trailingColor),
                maxLines = 1
            )
        }
        if (showChevron) {
            Spacer(Modifier.width(6.dp))
            Icon(
                imageVector = AppIcons.ChevronRight,
                contentDescription = null,
                tint = c.textFaint,
                modifier = Modifier.size(16.dp)
            )
        }
    }
}

@Composable
fun EmptyStateCard(
    title: String,
    icon: ImageVector? = null,
    subtitle: String? = null,
    actionText: String? = null,
    onActionClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    GroupedCard(modifier = modifier) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 28.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (icon != null) {
                IconTile(icon = icon, tone = ChipTone.Neutral)
            }
            if (title.isNotBlank()) {
                Text(
                    text = title,
                    style = t.rowTitle.copy(color = c.ink),
                    textAlign = TextAlign.Center
                )
            }
            if (!subtitle.isNullOrBlank()) {
                Text(
                    text = subtitle,
                    style = t.support.copy(color = c.textMuted),
                    textAlign = TextAlign.Center
                )
            }
            if (!actionText.isNullOrBlank() && onActionClick != null) {
                Spacer(Modifier.height(4.dp))
                Box(
                    modifier = Modifier
                        .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onActionClick)
                        .padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = actionText,
                        style = t.chip.copy(color = c.accent)
                    )
                }
            }
        }
    }
}

@Composable
fun StatusText(
    text: String,
    accented: Boolean = false,
    isError: Boolean = false,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val tone = when {
        isError -> ChipTone.Danger
        accented -> ChipTone.Accent
        else -> ChipTone.Neutral
    }
    StatusChip(text = text, tone = tone, modifier = modifier)
}

@Composable
fun AvatarCircle(
    initials: String,
    size: Dp = 42.dp,
    tone: ChipTone = ChipTone.Sky,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = when (tone) {
        ChipTone.Lilac -> c.tileLilac to c.onTileLilac
        ChipTone.Mint -> c.tileMint to c.onTileMint
        ChipTone.Neutral -> c.surfaceVariant to c.ink
        else -> c.tileSky to c.onTileSky
    }
    Box(
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = initials,
            style = t.chip.copy(color = fg)
        )
    }
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    leadingIcon: ImageVector? = null,
    enabled: Boolean = true,
    modifier: Modifier = Modifier,
    loading: Boolean = false
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val view = androidx.compose.ui.platform.LocalView.current
    val animationsOn = rememberAnimationsEnabled()
    val interactionSource = remember { MutableInteractionSource() }

    val btnHeight = FieldWorkTheme.spacing.buttonHeight
    // Interruptible spring morph: button smoothly becomes a circle spinner while preserving velocity.
    val collapsed by androidx.compose.animation.core.animateFloatAsState(
        targetValue = if (loading && animationsOn) 1f else 0f,
        animationSpec = if (animationsOn) {
            androidx.compose.animation.core.spring(
                dampingRatio = Motion.SETTLE_DAMPING,
                stiffness = Motion.SETTLE_STIFFNESS
            )
        } else {
            androidx.compose.animation.core.snap()
        },
        label = "collapse"
    )
    val labelAlpha by androidx.compose.animation.core.animateFloatAsState(
        targetValue = if (loading && animationsOn) 0f else 1f,
        animationSpec = androidx.compose.animation.core.tween(durationMillis = 100),
        label = "labelAlpha"
    )
    val spinnerAlpha by androidx.compose.animation.core.animateFloatAsState(
        targetValue = if (loading && animationsOn) 1f else 0f,
        animationSpec = androidx.compose.animation.core.tween(durationMillis = 100, delayMillis = 100),
        label = "spinnerAlpha"
    )

    androidx.compose.foundation.layout.BoxWithConstraints(
        modifier = modifier.fillMaxWidth(),
        contentAlignment = Alignment.Center
    ) {
        val fullWidth = maxWidth
        val width = androidx.compose.ui.unit.lerp(fullWidth, btnHeight, collapsed)
        val corner = androidx.compose.ui.unit.lerp(FieldWorkTheme.radii.md, btnHeight / 2f, collapsed)
        val activeContainer = if (loading) c.accent else c.surfaceVariant
        Button(
            onClick = {
                SumagoHaptics.click(view)
                onClick()
            },
            enabled = enabled && !loading,
            interactionSource = interactionSource,
            modifier = Modifier
                .width(width)
                .height(btnHeight)
                .squashPress(interactionSource),
            shape = RoundedCornerShape(corner),
            colors = ButtonDefaults.buttonColors(
                containerColor = c.accent,
                contentColor = c.onAccent,
                disabledContainerColor = activeContainer,
                disabledContentColor = if (loading) c.onAccent else c.textFaint
            ),
            elevation = ButtonDefaults.buttonElevation(0.dp, 0.dp),
            contentPadding = PaddingValues(horizontal = 16.dp)
        ) {
            androidx.compose.foundation.layout.Box(
                modifier = Modifier.fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.graphicsLayer { alpha = labelAlpha }
                ) {
                    if (leadingIcon != null) {
                        Icon(
                            imageVector = leadingIcon,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                    }
                    Text(
                        text = text,
                        style = t.rowTitle.copy(color = if (enabled || loading) c.onAccent else c.textFaint),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                if (spinnerAlpha > 0.01f) {
                    androidx.compose.material3.CircularProgressIndicator(
                        modifier = Modifier
                            .size(18.dp)
                            .graphicsLayer { alpha = spinnerAlpha },
                        color = c.onAccent,
                        strokeWidth = 2.dp
                    )
                }
            }
        }
    }
}

@Composable
fun SecondaryButton(
    text: String,
    onClick: () -> Unit,
    leadingIcon: ImageVector? = null,
    textColor: Color = FieldWorkTheme.colors.ink,
    enabled: Boolean = true,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val view = androidx.compose.ui.platform.LocalView.current
    val interactionSource = remember { MutableInteractionSource() }
    val fg = if (enabled) textColor else c.textFaint
    Surface(
        modifier = modifier
            .fillMaxWidth()
            .height(FieldWorkTheme.spacing.buttonHeight)
            .squashPress(interactionSource)
            .clip(RoundedCornerShape(FieldWorkTheme.radii.md))
            .clickable(
                enabled = enabled,
                interactionSource = interactionSource,
                indication = androidx.compose.material3.ripple(),
                role = Role.Button,
                onClick = {
                    SumagoHaptics.click(view)
                    onClick()
                }
            ),
        shape = RoundedCornerShape(FieldWorkTheme.radii.md),
        color = if (enabled) c.surface else c.surfaceVariant,
        border = BorderStroke(1.dp, if (enabled) c.controlBorder else c.border)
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
                    tint = fg,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(8.dp))
            }
            Text(
                text = text,
                style = t.rowTitle.copy(color = fg),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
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
    val t = FieldWorkTheme.type
    val view = androidx.compose.ui.platform.LocalView.current
    Surface(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = c.surfaceVariant,
        border = BorderStroke(1.dp, c.controlBorder)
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
                        .heightIn(min = 42.dp)
                        .clip(shape)
                        .background(if (selected) c.surface else Color.Transparent)
                        .then(if (selected) Modifier.border(1.dp, c.border, shape) else Modifier)
                        .selectable(
                            selected = selected,
                            role = Role.Tab,
                            onClick = {
                                if (idx != selectedIndex) SumagoHaptics.tick(view)
                                onSelect(idx)
                            }
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        style = t.support.copy(color = if (selected) c.ink else c.textMuted),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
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
    val t = FieldWorkTheme.type
    val view = androidx.compose.ui.platform.LocalView.current
    Column(
        modifier = modifier
            .fillMaxWidth()
            .background(if (c.isDark) c.surfaceVariant else c.surface)
    ) {
        HorizontalDivider(thickness = 1.dp, color = c.border)
        Row(
            // heightIn, not height: at 1.3x font scale the icon + label need more than 53 dp and
            // a fixed height clips the descenders off the labels.
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .heightIn(min = FieldWorkTheme.spacing.bottomBarHeight),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BottomTab.entries.forEach { tab ->
                val selected = tab == selectedTab
                val tint = if (selected) c.navActive else c.navInactive
                val localized = com.sumago.fieldwork.data.Language.t(tab.label.lowercase())
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .sizeIn(minHeight = 48.dp)
                        .selectable(
                            selected = selected,
                            role = Role.Tab,
                            onClick = { onTabSelected(tab) }
                        )
                        .padding(vertical = 6.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center
                ) {
                    Icon(
                        imageVector = tab.icon,
                        contentDescription = localized,
                        tint = tint,
                        modifier = Modifier.size(24.dp)
                    )
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = localized,
                        style = t.meta.copy(
                            color = tint,
                            // Natural line box: the mono style's 14 sp lineHeight clips descenders
                            // once the system font scale is above 1.
                            lineHeight = androidx.compose.ui.unit.TextUnit.Unspecified
                        ),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}

/**
 * Plain single-line input used by the add-plan-item and field-meeting forms.
 * Restored here because two screens call it and it lives with the other shared components.
 */
@Composable
fun SimpleInputField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String = "",
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Box(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(12.dp))
            .padding(horizontal = 14.dp),
        contentAlignment = Alignment.CenterStart
    ) {
        androidx.compose.foundation.text.BasicTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = true,
            textStyle = t.rowTitle.copy(color = c.ink),
            cursorBrush = androidx.compose.ui.graphics.SolidColor(c.navActive),
            modifier = Modifier.fillMaxWidth(),
            decorationBox = { inner ->
                if (value.isEmpty() && hint.isNotEmpty()) {
                    Text(hint, style = t.rowTitle.copy(color = c.textFaint))
                }
                inner()
            }
        )
    }
}

/**
 * Shared bottom CTA: 56 dp button, 20 dp side margins (same as the cards), and a 16 dp
 * gradient scrim beneath it running down to the nav divider. Measured from the 06 mockup:
 * blue 2082..2249 = 56 dp, scrim 2250..2297 = 16 dp, divider 2298.
 * Do not re-tune this per screen.
 */
@Composable
fun ScreenBottomCta(
    text: String,
    onClick: () -> Unit,
    leadingIcon: ImageVector? = null,
    enabled: Boolean = true,
    loading: Boolean = false
) {
    val c = FieldWorkTheme.colors
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .background(
                androidx.compose.ui.graphics.Brush.verticalGradient(
                    0f to Color.Transparent,
                    0.45f to c.background,
                    1f to c.background
                )
            )
            .padding(start = 20.dp, end = 20.dp, top = 0.dp, bottom = 16.dp)
    ) {
        PrimaryButton(
            text = text,
            leadingIcon = leadingIcon,
            enabled = enabled,
            loading = loading,
            onClick = onClick,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
fun SectionTitleRow(
    title: String,
    trailingText: String? = null,
    onTrailingClick: (() -> Unit)? = null,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = FieldWorkTheme.spacing.screenHorizontal),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title.uppercase(),
            style = t.sectionLabel.copy(color = c.textMuted),
            modifier = Modifier.weight(1f)
        )
        if (!trailingText.isNullOrBlank()) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = if (onTrailingClick != null) {
                    Modifier
                        .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .clickable(onClick = onTrailingClick)
                        .padding(horizontal = 4.dp)
                } else Modifier
            ) {
                Text(
                    text = trailingText,
                    style = t.support.copy(
                        color = if (onTrailingClick != null) c.accent else c.textFaint
                    )
                )
                if (onTrailingClick != null) {
                    Spacer(Modifier.width(2.dp))
                    Icon(
                        imageVector = AppIcons.ChevronRight,
                        contentDescription = null,
                        tint = c.accent,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }
    }
}

/**
 * Token-styled snackbar host with polite liveRegion semantics for Undo toasts (Item 5).
 */
@Composable
fun SumagoSnackbarHost(
    hostState: SnackbarHostState,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    SnackbarHost(
        hostState = hostState,
        modifier = modifier.semantics { liveRegion = LiveRegionMode.Polite }
    ) { data ->
        Snackbar(
            snackbarData = data,
            containerColor = c.ink,
            contentColor = c.onPrimary,
            actionColor = c.tileSky,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)
        )
    }
}

