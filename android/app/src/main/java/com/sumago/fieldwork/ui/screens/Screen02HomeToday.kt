package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.layout.heightIn
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import androidx.compose.ui.draw.drawBehind
import com.sumago.fieldwork.ui.components.staggerIn
import com.sumago.fieldwork.data.PlanRow
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.EmptyStateCard
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.SkeletonCardList
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.components.SumagoAlert
import com.sumago.fieldwork.ui.components.SumagoAlertVariant
import com.sumago.fieldwork.ui.components.growFromOrigin
import com.sumago.fieldwork.ui.components.rememberDelayedLoading
import com.sumago.fieldwork.ui.components.rubberBand
import com.sumago.fieldwork.ui.components.sumagoPressScale
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 02 Home today — matches 02-home-today mockup:
 * Hero card (status + inline tracking pill, site, distance, shift bar, round check-in control),
 * 3-tile stat group (Sky / Lilac / Mint), TODAY'S PLAN section with skeleton gate.
 * No footnote row under the plan list (Section 5).
 */
@Composable
fun Screen02HomeToday(
    teamScope: Boolean = false,
    planItems: List<PlanRow>,
    hasUnreadNotifications: Boolean,
    onCheckInClick: () -> Unit,
    locationAvailable: Boolean = true,
    onLocationUnavailable: () -> Unit = {},
    onCheckOutClick: () -> Unit,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onPlanClick: () -> Unit,
    onPlacesClick: () -> Unit,
    onAttendanceClick: () -> Unit,
    onLeaveClick: () -> Unit,
    onPlanItemClick: () -> Unit,
    isLoading: Boolean = false,
    locationPermissionRevoked: Boolean = false,
    deviceLocationOff: Boolean = false,
    onOpenLocationSettings: () -> Unit = {},
    headerSubtitle: String? = null,
    checkInLabel: String = "Not checked in",
    siteLabel: String? = null,
    siteSubtitle: String? = null,
    checkInTime: String? = null,
    checkOutTime: String? = null,
    hoursLabel: String? = null,
    weekHoursLabel: String? = null,
    weekDaysLabel: String? = null,
    presentPercentLabel: String? = null,
    siteRadiusM: Int? = null,
    hoursBars: List<Float> = emptyList(),
    weekBars: List<Float> = emptyList(),
    presentFraction: Float? = null,
    casualLeaveLeft: Int? = null,
    casualLeaveTotal: Int? = null,
    avatarInitials: String = ""
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val t = FieldWorkTheme.type
    val showSkeleton = rememberDelayedLoading(isLoading && planItems.isEmpty())
    // True once the first load has had its one stagger pass; refreshes and returns never replay it.
    var firstLoadDone by remember { mutableStateOf(false) }
    LaunchedEffect(planItems.isNotEmpty()) {
        if (planItems.isNotEmpty()) {
            kotlinx.coroutines.delay(420)
            firstLoadDone = true
        }
    }

    val isCheckedIn = checkInTime != null && checkOutTime == null
    // One check-in and one check-out per day: once both exist the day is finished, so the
    // control stops offering a check-in that the server will refuse.
    val dayComplete = checkInTime != null && checkOutTime != null
    val leaveValue = when {
        casualLeaveLeft != null && casualLeaveTotal != null -> "$casualLeaveLeft/$casualLeaveTotal"
        casualLeaveLeft != null -> casualLeaveLeft.toString()
        else -> "—"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .rubberBand()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Today",
            subtitle = headerSubtitle,
            showBell = true,
            showBellDot = hasUnreadNotifications,
            avatarInitials = avatarInitials,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        if (locationPermissionRevoked) {
            SumagoAlert(
                variant = SumagoAlertVariant.Danger,
                title = "Location permission off",
                body = "Enable location access to check in.",
                actionLabel = "Grant access",
                onActionClick = { if (locationAvailable) onCheckInClick() else onLocationUnavailable() },
                modifier = Modifier
                    .padding(horizontal = sp.screenHorizontal)
                    .padding(bottom = sp.sibling)
                    .growFromOrigin(origin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f))
            )
        } else if (deviceLocationOff) {
            SumagoAlert(
                variant = SumagoAlertVariant.Warning,
                title = "GPS is off",
                body = "Turn on location to check in and update site distance.",
                actionLabel = "Settings",
                onActionClick = onOpenLocationSettings,
                modifier = Modifier
                    .padding(horizontal = sp.screenHorizontal)
                    .padding(bottom = sp.sibling)
                    .growFromOrigin(origin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f))
            )
        }

        // Group 1: Hero check-in card
        GroupedCard(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            Column(modifier = Modifier.padding(sp.cardPadding)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clickable(onClick = onPlacesClick)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier
                                    .size(7.dp)
                                    .clip(CircleShape)
                                    .background(if (isCheckedIn) c.accent else c.textFaint)
                            )
                            Spacer(Modifier.width(6.dp))
                            Text(
                                text = checkInLabel.uppercase(),
                                style = t.microLabel.copy(color = c.textMuted)
                            )
                        }
                        Spacer(Modifier.height(8.dp))
                        Text(
                            text = siteLabel ?: "No assigned site",
                            style = t.heroFigure.copy(color = c.ink)
                        )
                        if (!siteSubtitle.isNullOrBlank()) {
                            Spacer(Modifier.height(4.dp))
                            Text(
                                text = siteSubtitle,
                                style = t.support.copy(color = c.textMuted)
                            )
                        }
                    }

                    Spacer(Modifier.width(12.dp))

                    val checkInInteraction = remember { MutableInteractionSource() }
                    Box(
                        modifier = Modifier
                            .size(116.dp)
                            .sumagoPressScale(checkInInteraction, pressedScale = 0.94f)
                            .clip(CircleShape)
                            .clickable(
                                enabled = !dayComplete,
                                interactionSource = checkInInteraction,
                                indication = null,
                                onClick = when {
                                    isCheckedIn -> onCheckOutClick
                                    !locationAvailable -> onLocationUnavailable
                                    else -> onCheckInClick
                                }
                            ),
                        contentAlignment = Alignment.Center
                    ) {
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            val stroke = 4.dp.toPx()
                            val inset = stroke / 2f
                            drawArc(
                                color = c.border,
                                startAngle = 0f,
                                sweepAngle = 360f,
                                useCenter = false,
                                topLeft = Offset(inset, inset),
                                size = Size(size.width - stroke, size.height - stroke),
                                style = Stroke(width = stroke)
                            )
                            drawArc(
                                color = c.accent,
                                startAngle = -90f,
                                sweepAngle = if (isCheckedIn) 220f else 85f,
                                useCenter = false,
                                topLeft = Offset(inset, inset),
                                size = Size(size.width - stroke, size.height - stroke),
                                style = Stroke(width = stroke, cap = StrokeCap.Round)
                            )
                        }
                        Box(
                            modifier = Modifier
                                .size(94.dp)
                                .clip(CircleShape)
                                .background(if (dayComplete) c.surfaceVariant else c.primary),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(
                                    imageVector = when {
                                        dayComplete -> AppIcons.Check
                                        isCheckedIn -> AppIcons.Clock
                                        else -> AppIcons.Camera
                                    },
                                    contentDescription = if (dayComplete) "Day complete" else if (isCheckedIn) "Check out" else "Check in",
                                    tint = if (dayComplete) c.textMuted else c.onPrimary,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = if (dayComplete) "Done" else if (isCheckedIn) "Check out" else "Check in",
                                    style = t.chip.copy(color = if (dayComplete) c.textMuted else c.onPrimary),
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                // Shift progress line
                Canvas(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(18.dp)
                ) {
                    val cy = size.height / 2f
                    drawLine(
                        color = c.border,
                        start = Offset(0f, cy),
                        end = Offset(size.width, cy),
                        strokeWidth = 3.dp.toPx(),
                        cap = StrokeCap.Round
                    )
                    listOf(0.35f, 0.65f).forEach { f ->
                        drawLine(
                            color = c.border,
                            start = Offset(size.width * f, cy - 4.dp.toPx()),
                            end = Offset(size.width * f, cy + 4.dp.toPx()),
                            strokeWidth = 1.5.dp.toPx()
                        )
                    }
                    drawLine(color = c.border, start = Offset(0f, cy + 8.dp.toPx()), end = Offset(12.dp.toPx(), cy + 8.dp.toPx()), strokeWidth = 2.dp.toPx(), cap = StrokeCap.Round)
                    drawLine(color = c.border, start = Offset(size.width - 12.dp.toPx(), cy + 8.dp.toPx()), end = Offset(size.width, cy + 8.dp.toPx()), strokeWidth = 2.dp.toPx(), cap = StrokeCap.Round)
                }
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = checkInTime ?: "—",
                        style = t.meta.copy(color = c.textFaint)
                    )
                    Text(
                        text = checkOutTime ?: "—",
                        style = t.meta.copy(color = c.textFaint)
                    )
                }

                Spacer(Modifier.height(12.dp))
                CardDivider()
                Spacer(Modifier.height(12.dp))

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .sizeIn(minHeight = 36.dp)
                        .clickable(onClick = onCheckOutClick),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "${hoursLabel ?: "0h 00m"} today",
                        style = t.rowTitle.copy(color = c.ink)
                    )
                    StatusChip(
                        text = if (isCheckedIn) "Sharing on" else "Tracking off",
                        tone = if (isCheckedIn) ChipTone.Mint else ChipTone.Neutral,
                        leadingIcon = AppIcons.ShieldCheck,
                        outlined = !isCheckedIn
                    )
                }
            }
        }

        Spacer(Modifier.height(sp.tight))

        androidx.compose.foundation.layout.BoxWithConstraints(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal)
        ) {
            val gap = sp.sibling
            val tileW = (maxWidth - gap - gap) / 3
            val captionW = (tileW - 22.dp - 34.dp - 4.dp).coerceAtLeast(16.dp)
            val base = 10.5.sp
            val measurer = androidx.compose.ui.text.rememberTextMeasurer()
            val probeStyle = t.tileFoot.copy(fontSize = base)
            val availPx = with(androidx.compose.ui.platform.LocalDensity.current) { captionW.toPx() }.coerceAtLeast(1f)
            // One caption size for all three tiles, from the longest caption, so the row reads as a set.
            val widest = listOf("today", (weekDaysLabel ?: "") + if (teamScope && !weekDaysLabel.isNullOrBlank()) " team" else "", if (teamScope) "team, this month" else "this month").maxOf { cap ->
                if (cap.isBlank()) 0 else measurer.measure(text = cap, style = probeStyle, maxLines = 1, softWrap = false).size.width
            }
            val captionSize = if (widest <= availPx || widest == 0) base else (base.value * (availPx / widest)).coerceAtLeast(8f).sp
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(gap)
            ) {
                HomeStatTile(
                    label = "HOURS",
                    value = hoursLabel ?: "0h 00m",
                    caption = if (teamScope) "team today" else "today",
                    captionSize = captionSize,
                    bg = c.tileSky,
                    fg = c.onTileSky,
                    glyph = "bars",
                    bars = hoursBars,
                    ring = null,
                    onClick = onAttendanceClick,
                    modifier = Modifier.weight(1f)
                )
                HomeStatTile(
                    label = "WEEK",
                    value = weekHoursLabel ?: "0h 00m",
                    caption = (weekDaysLabel ?: "") + if (teamScope) " team" else "",
                    captionSize = captionSize,
                    bg = c.tileLilac,
                    fg = c.onTileLilac,
                    glyph = "bars",
                    bars = weekBars,
                    ring = null,
                    onClick = onPlanClick,
                    modifier = Modifier.weight(1f)
                )
                HomeStatTile(
                    label = "PRESENT",
                    value = presentPercentLabel ?: "-",
                    caption = if (teamScope) "team, this month" else "this month",
                    captionSize = captionSize,
                    bg = c.tileMint,
                    fg = c.onTileMint,
                    glyph = "ring",
                    bars = emptyList(),
                    ring = presentFraction,
                    onClick = onAttendanceClick,
                    modifier = Modifier.weight(1f)
                )
            }
        }
        Spacer(Modifier.height(sp.tight))

        // Group 3: Today's plan
        SectionTitleRow(
            title = "Today's plan",
            trailingText = "${planItems.size} ${if (planItems.size == 1) "item" else "items"}",
            onTrailingClick = onPlanClick
        )
        Spacer(Modifier.height(sp.tight))

        if (showSkeleton) {
            SkeletonCardList(
                count = 3,
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )
        } else if (planItems.isEmpty()) {
            EmptyStateCard(
                title = "No plan items for today",
                icon = AppIcons.ListCheck,
                actionText = "Open plan",
                onActionClick = onPlanClick,
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )
        } else {
            // Item 2: rows stagger once, on the first load only. Item 15: the next item is the
            // salient one - a 2dp accent bar on its leading edge and a 4 percent tint.
            val nextId = planItems.firstOrNull { it.status != "Done" && it.status != "Cancelled" }?.id
            val accentColor = c.accent
            GroupedCard(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
                planItems.forEachIndexed { idx, item ->
                    val (icon, tone) = when (item.status) {
                        "Done" -> AppIcons.Check to ChipTone.Mint
                        "In progress" -> AppIcons.NavigationArrow to ChipTone.Sky
                        else -> AppIcons.Flag to ChipTone.Neutral
                    }
                    val isNext = item.id == nextId
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .staggerIn(idx, animate = !firstLoadDone)
                            .then(
                                if (isNext) Modifier.background(c.accent.copy(alpha = 0.04f))
                                else Modifier
                            )
                            .drawBehind {
                                if (isNext) {
                                    drawRect(
                                        color = accentColor,
                                        size = androidx.compose.ui.geometry.Size(2.dp.toPx(), size.height)
                                    )
                                }
                            }
                            .sizeIn(minHeight = 56.dp)
                            .clickable(onClick = onPlanItemClick)
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconTile(icon = icon, tone = tone)
                        Spacer(Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = item.title,
                                style = t.rowTitle.copy(
                                    color = c.ink,
                                    fontWeight = if (isNext) androidx.compose.ui.text.font.FontWeight.W600
                                    else androidx.compose.ui.text.font.FontWeight.W400
                                ),
                                maxLines = 1,
                                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                            )
                            if (item.timeLabel.isNotBlank()) {
                                Spacer(Modifier.height(4.dp))
                                Text(
                                    text = item.timeLabel,
                                    style = t.meta.copy(color = c.textFaint)
                                )
                            }
                        }
                        if (item.status.isNotBlank()) {
                            Spacer(Modifier.width(8.dp))
                            StatusChip(
                                text = item.status,
                                tone = tone,
                                outlined = item.status == "Planned"
                            )
                        }
                    }
                    if (idx < planItems.lastIndex) {
                        CardDivider()
                    }
                }
            }
        }

        Spacer(Modifier.height(sp.group))
    }
}

/**
 * One summary tile. Height is a minimum, not a fixed value: the tile grows with its text so the
 * caption cannot fall outside the rounded rect at large font scales. The glyph is drawn only from
 * the data handed in - with nothing logged there is no mark at all, not a placeholder.
 */
/**
 * One summary tile: label, value, sub-label, and the glyph the mockup puts in its corner.
 * The height is a minimum so the tile grows with its text - at 1.3x the sub-label stays inside
 * the rounded rect. The glyph always draws its empty state (baseline or track) rather than
 * disappearing, so the control reads as "nothing logged" instead of "missing".
 */

/**
 * One summary tile: label, value, sub-label, then a fixed glyph column. Every tile reserves the
 * same column, so all three captions end at the same x and no glyph can crowd a caption. The
 * height grows with the font scale rather than being fixed, which is what keeps the sub-label
 * inside the rounded rect at 1.3x.
 */
@Composable
private fun HomeStatTile(
    label: String,
    value: String,
    caption: String,
    captionSize: androidx.compose.ui.unit.TextUnit,
    bg: Color,
    fg: Color,
    glyph: String,
    bars: List<Float>,
    ring: Float?,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val t = FieldWorkTheme.type
    val fontScale = androidx.compose.ui.platform.LocalDensity.current.fontScale
    Surface(
        modifier = modifier
            .heightIn(min = (78 * fontScale).dp)
            .clip(RoundedCornerShape(FieldWorkTheme.radii.md))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(FieldWorkTheme.radii.md),
        color = bg
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 12.dp, end = 10.dp, top = 12.dp, bottom = 12.dp)
        ) {
            Text(
                text = label,
                style = t.tileLabel.copy(color = fg.copy(alpha = 0.72f)),
                maxLines = 1,
                softWrap = false
            )
            Spacer(Modifier.height(4.dp))
            com.sumago.fieldwork.ui.components.RollingText(
                text = value,
                style = t.tileValue.copy(color = fg, fontSize = 20.sp, lineHeight = 24.sp),
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(2.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.Bottom
            ) {
                Box(modifier = Modifier.weight(1f)) {
                    if (caption.isNotBlank()) {
                        Text(
                            text = caption,
                            style = t.tileFoot.copy(color = fg.copy(alpha = 0.66f), fontSize = captionSize, lineHeight = 14.sp),
                            maxLines = if (caption.contains(",")) 2 else 1,
                            softWrap = caption.contains(","),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
                Spacer(Modifier.width(8.dp))
                Box(modifier = Modifier.width(26.dp), contentAlignment = Alignment.BottomEnd) {
                    StatGlyphMark(glyph = glyph, glyphBars = bars, ring = ring, fg = fg)
                }
            }
        }
    }
}
@Composable
private fun StatGlyphMark(glyph: String, glyphBars: List<Float>, ring: Float?, fg: Color) {
    val isRing = glyph == "ring"
    val w = if (isRing) 26.dp else 22.dp
    val h = if (isRing) 26.dp else 12.dp
    Canvas(modifier = Modifier.size(width = w, height = h)) {
        if (isRing) {
            val stroke = 2.4.dp.toPx()
            val d = 22.67.dp.toPx()
            drawCircle(
                color = fg.copy(alpha = 0.35f),
                radius = d / 2f,
                center = center,
                style = androidx.compose.ui.graphics.drawscope.Stroke(width = stroke)
            )
            val pct = (ring ?: 0f).coerceIn(0f, 1f)
            if (pct > 0f) {
                drawArc(
                    color = fg.copy(alpha = 0.9f),
                    startAngle = -90f,
                    sweepAngle = 360f * pct,
                    useCenter = false,
                    topLeft = androidx.compose.ui.geometry.Offset(center.x - d / 2f, center.y - d / 2f),
                    size = androidx.compose.ui.geometry.Size(d, d),
                    style = androidx.compose.ui.graphics.drawscope.Stroke(width = stroke)
                )
            }
        } else {
            val bars = glyphBars.take(7)
            if (bars.isEmpty() || bars.all { it <= 0f }) return@Canvas
            val gap = 2f.dp.toPx()
            val barW = ((size.width - gap * (bars.size - 1)) / bars.size).coerceAtLeast(1f)
            val bottom = size.height
            drawLine(
                color = fg.copy(alpha = 0.22f),
                start = androidx.compose.ui.geometry.Offset(0f, bottom - 0.5.dp.toPx()),
                end = androidx.compose.ui.geometry.Offset(size.width, bottom - 0.5.dp.toPx()),
                strokeWidth = 1.dp.toPx()
            )
            bars.forEachIndexed { i, v ->
                // A zero day still gets a visible stub, so the mark reads as seven days.
                val bh = ((size.height - 1.dp.toPx()) * v.coerceIn(0f, 1f))
                    .coerceAtLeast(1.5.dp.toPx())
                drawRoundRect(
                    color = fg.copy(alpha = if (v > 0f) 0.75f else 0.35f),
                    topLeft = androidx.compose.ui.geometry.Offset(i * (barW + gap), bottom - bh),
                    size = androidx.compose.ui.geometry.Size(barW, bh),
                    cornerRadius = androidx.compose.ui.geometry.CornerRadius(1.dp.toPx(), 1.dp.toPx())
                )
            }
        }
    }
}
