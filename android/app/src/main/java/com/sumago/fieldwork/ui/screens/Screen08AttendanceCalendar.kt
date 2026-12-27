package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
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

private enum class DayStatus { Present, Absent, Leave, Holiday, Plain }

@Composable
fun Screen08AttendanceCalendar(
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onLeaveClick: () -> Unit,
    onReportClick: () -> Unit,
    onDayDetailClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    val calendarRows = listOf(
        listOf(null, 1, 2, 3, 4, 5, 6),
        listOf(7, 8, 9, 10, 11, 12, 13),
        listOf(14, 15, 16, 17, 18, 19, 20),
        listOf(21, 22, 23, 24, 25, 26, 27),
        listOf(28, 29, 30, 31, null, null, null)
    )

    fun statusFor(day: Int): DayStatus = when (day) {
        10 -> DayStatus.Absent
        16 -> DayStatus.Leave
        5, 6, 12, 13, 19, 20, 25, 26, 27 -> DayStatus.Holiday
        28, 29, 30, 31 -> DayStatus.Plain
        else -> DayStatus.Present
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Attendance",
            subtitle = "December 2026",
            showBell = true,
            showBellDot = true,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        // Summary tiles
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            AttSummaryTile("PRESENT", "17", "days", c.greenBg, c.greenFg, {}, Modifier.weight(1f))
            AttSummaryTile("LEAVE", "1", "day", c.amberBg, c.amberFg, onLeaveClick, Modifier.weight(1f))
            AttSummaryTile("ABSENT", "1", "day", c.redBg, c.redFg, {}, Modifier.weight(1f))
        }

        Spacer(Modifier.height(16.dp))

        // Calendar Card
        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 22.dp
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "December",
                        style = MaterialTheme.typography.titleLarge.copy(color = c.ink),
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = AppIcons.ChevronLeft,
                        contentDescription = "Previous",
                        tint = c.textSecondary,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(Modifier.width(12.dp))
                    Icon(
                        imageVector = AppIcons.ChevronRight,
                        contentDescription = "Next",
                        tint = c.textSecondary,
                        modifier = Modifier.size(20.dp)
                    )
                }

                Spacer(Modifier.height(14.dp))

                Row(modifier = Modifier.fillMaxWidth()) {
                    listOf("M", "T", "W", "T", "F", "S", "S").forEach { d ->
                        Box(
                            modifier = Modifier.weight(1f),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = d,
                                style = MaterialTheme.typography.labelSmall.copy(
                                    color = c.textMuted,
                                    fontWeight = FontWeight.SemiBold
                                )
                            )
                        }
                    }
                }

                Spacer(Modifier.height(10.dp))

                calendarRows.forEach { row ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 3.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        row.forEach { day ->
                            if (day == null) {
                                Spacer(modifier = Modifier.weight(1f).height(42.dp))
                            } else {
                                val st = statusFor(day)
                                val isToday = day == 26
                                val (bg, fg) = when (st) {
                                    DayStatus.Present -> c.greenBg to c.greenFg
                                    DayStatus.Absent -> c.redBg to c.redFg
                                    DayStatus.Leave -> c.amberBg to c.amberFg
                                    DayStatus.Holiday -> c.surfaceVariant to c.textMuted
                                    DayStatus.Plain -> Color.Transparent to c.ink
                                }
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(42.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(if (isToday) c.surface else bg)
                                        .then(
                                            if (isToday) {
                                                Modifier.border(
                                                    width = 2.dp,
                                                    color = c.primary,
                                                    shape = RoundedCornerShape(10.dp)
                                                )
                                            } else Modifier
                                        )
                                        .clickable(onClick = onDayDetailClick),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Text(
                                            text = day.toString(),
                                            style = MaterialTheme.typography.labelMedium.copy(
                                                color = if (isToday) c.ink else fg,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = if (isToday) 12.sp else 13.sp
                                            )
                                        )
                                        if (isToday) {
                                            Text(
                                                text = "9h 12m",
                                                style = MaterialTheme.typography.labelSmall.copy(
                                                    color = c.textSecondary,
                                                    fontSize = 8.sp,
                                                    lineHeight = 9.sp
                                                )
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }

                Spacer(Modifier.height(14.dp))
                CardDivider()
                Spacer(Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    LegendDot("Present", c.greenBg)
                    LegendDot("Absent", c.redBg)
                    LegendDot("Leave", c.amberBg)
                    LegendDot("Holiday", c.surfaceVariant, bordered = true)
                }
            }
        }

        Spacer(Modifier.height(22.dp))

        SectionTitleRow(
            title = "This week",
            trailingText = "Report",
            onTrailingClick = onReportClick
        )
        Spacer(Modifier.height(10.dp))

        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 20.dp
        ) {
            WeekAttRow("Wed 23 Dec", "09:04 – 18:16 · 9h 12m", onDayDetailClick)
            CardDivider()
            WeekAttRow("Thu 24 Dec", "09:11 – 17:40 · 8h 29m", onDayDetailClick)
        }

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun AttSummaryTile(
    label: String,
    value: String,
    unit: String,
    bg: Color,
    fg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .height(106.dp)
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(18.dp),
        color = bg
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 14.dp, vertical = 14.dp),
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
                text = value,
                style = MaterialTheme.typography.headlineLarge.copy(
                    color = fg,
                    fontSize = 30.sp
                )
            )
            Text(
                text = unit,
                style = MaterialTheme.typography.bodySmall.copy(color = fg.copy(alpha = 0.85f))
            )
        }
    }
}

@Composable
private fun LegendDot(label: String, color: Color, bordered: Boolean = false) {
    val c = FieldWorkTheme.colors
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .clip(CircleShape)
                .background(color)
                .then(if (bordered) Modifier.border(1.dp, c.border, CircleShape) else Modifier)
        )
        Spacer(Modifier.width(6.dp))
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
        )
    }
}

@Composable
private fun WeekAttRow(day: String, detail: String, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = day,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.Bold
                )
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = detail,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        StatusPill(text = "Present", tone = PillTone.Green)
    }
}
