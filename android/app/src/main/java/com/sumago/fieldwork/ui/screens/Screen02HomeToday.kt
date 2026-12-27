package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen02HomeToday(
    planItems: List<Triple<String, String, String>>,
    hasUnreadNotifications: Boolean,
    onCheckInClick: () -> Unit,
    onCheckOutClick: () -> Unit,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onPlanClick: () -> Unit,
    onPlacesClick: () -> Unit,
    onAttendanceClick: () -> Unit,
    onWeekClick: () -> Unit,
    onPlanItemClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Today",
            subtitle = "Sat 26 Dec · Satpur MIDC",
            showBell = true,
            showBellDot = hasUnreadNotifications,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Spacer(Modifier.height(6.dp))

        // Hero Check-in Card
        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 22.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 20.dp),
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
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(c.navInactive)
                        )
                        Spacer(Modifier.width(7.dp))
                        Text(
                            text = "Not checked in",
                            style = MaterialTheme.typography.titleSmall.copy(
                                color = c.textMuted,
                                fontWeight = FontWeight.Medium
                            )
                        )
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "Satpur MIDC, Plot 14",
                        style = MaterialTheme.typography.headlineSmall.copy(
                            color = c.ink,
                            fontSize = 20.sp
                        )
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "38 m from site · limit 200 m",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                }

                Spacer(Modifier.width(12.dp))

                // Circular progress ring + check-in button
                Box(
                    modifier = Modifier
                        .size(128.dp)
                        .clickable(onClick = onCheckInClick),
                    contentAlignment = Alignment.Center
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val stroke = 5.dp.toPx()
                        val inset = stroke / 2f
                        drawArc(
                            color = c.heroArcTrack,
                            startAngle = 0f,
                            sweepAngle = 360f,
                            useCenter = false,
                            topLeft = Offset(inset, inset),
                            size = Size(size.width - stroke, size.height - stroke),
                            style = Stroke(width = stroke)
                        )
                        drawArc(
                            color = c.heroArc,
                            startAngle = 0f,
                            sweepAngle = 72f,
                            useCenter = false,
                            topLeft = Offset(inset, inset),
                            size = Size(size.width - stroke, size.height - stroke),
                            style = Stroke(width = stroke, cap = StrokeCap.Round)
                        )
                    }
                    Box(
                        modifier = Modifier
                            .size(104.dp)
                            .clip(CircleShape)
                            .background(c.heroCircleBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Icon(
                                imageVector = AppIcons.Camera,
                                contentDescription = "Check in",
                                tint = c.heroCircleFg,
                                modifier = Modifier.size(22.dp)
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = "Check in",
                                style = MaterialTheme.typography.titleSmall.copy(
                                    color = c.heroCircleFg,
                                    fontWeight = FontWeight.SemiBold
                                )
                            )
                        }
                    }
                }
            }

            CardDivider(modifier = Modifier.padding(horizontal = 20.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(onClick = onCheckOutClick)
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = "Shift 09:00 – 18:00",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                    Spacer(Modifier.height(2.dp))
                    Text(
                        text = "0h 00m today",
                        style = MaterialTheme.typography.titleMedium.copy(
                            color = c.ink,
                            fontWeight = FontWeight.Bold
                        )
                    )
                }
                StatusPill(
                    text = "Tracking off",
                    tone = PillTone.Neutral,
                    leadingIcon = AppIcons.ShieldCheck,
                    outlined = true
                )
            }
        }

        Spacer(Modifier.height(16.dp))

        // Three tinted summary tiles
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            MetricTile(
                label = "HOURS",
                major = "0",
                unit1 = "h ",
                major2 = "00",
                unit2 = "m",
                caption = "today",
                bg = c.blueBg,
                fg = c.blueFg,
                onClick = onCheckOutClick,
                modifier = Modifier.weight(1f)
            )
            MetricTile(
                label = "WEEK",
                major = "31",
                unit1 = "h ",
                major2 = "20",
                unit2 = "m",
                caption = "4 of 5 days",
                bg = c.purpleBg,
                fg = c.purpleFg,
                onClick = onWeekClick,
                modifier = Modifier.weight(1f)
            )
            MetricTile(
                label = "PRESENT",
                major = "92",
                unit1 = "%",
                major2 = "",
                unit2 = "",
                caption = "this month",
                bg = c.greenBg,
                fg = c.greenFg,
                onClick = onAttendanceClick,
                modifier = Modifier.weight(1f)
            )
        }

        Spacer(Modifier.height(24.dp))

        SectionTitleRow(
            title = "Today's plan",
            trailingText = "${planItems.size} ${if (planItems.size == 1) "item" else "items"}",
            onTrailingClick = onPlanClick
        )

        Spacer(Modifier.height(12.dp))

        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 20.dp
        ) {
            planItems.forEachIndexed { idx, (title, sub, status) ->
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = onPlanItemClick)
                        .padding(horizontal = 18.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = title,
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = sub,
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    StatusPill(
                        text = status,
                        tone = PillTone.Neutral,
                        outlined = true
                    )
                }
                if (idx < planItems.lastIndex) {
                    CardDivider()
                }
            }
        }

        Spacer(Modifier.height(18.dp))

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal),
            verticalAlignment = Alignment.Top
        ) {
            Icon(
                imageVector = AppIcons.Lock,
                contentDescription = null,
                tint = c.textMuted,
                modifier = Modifier
                    .padding(top = 2.dp)
                    .size(14.dp)
            )
            Spacer(Modifier.width(8.dp))
            Text(
                text = "Location is shared only between check-in and check-out, and only with your manager.",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun MetricTile(
    label: String,
    major: String,
    unit1: String,
    major2: String,
    unit2: String,
    caption: String,
    bg: Color,
    fg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .height(112.dp)
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        color = bg
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 12.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall.copy(
                    color = fg.copy(alpha = 0.85f),
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 0.6.sp
                )
            )
            Text(
                text = buildAnnotatedString {
                    withStyle(SpanStyle(fontSize = 26.sp, fontWeight = FontWeight.Bold, color = fg)) {
                        append(major)
                    }
                    withStyle(SpanStyle(fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = fg)) {
                        append(unit1)
                    }
                    if (major2.isNotEmpty()) {
                        withStyle(SpanStyle(fontSize = 20.sp, fontWeight = FontWeight.Bold, color = fg)) {
                            append(major2)
                        }
                        withStyle(SpanStyle(fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = fg)) {
                            append(unit2)
                        }
                    }
                },
                maxLines = 1
            )
            Text(
                text = caption,
                style = MaterialTheme.typography.bodySmall.copy(
                    color = fg.copy(alpha = 0.82f),
                    fontSize = 12.sp
                )
            )
        }
    }
}
