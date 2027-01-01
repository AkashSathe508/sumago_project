package com.sumago.fieldwork.ui.screens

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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.EmptyStateCard
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.NeutralRow
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.SkeletonCardList
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.components.rememberDelayedLoading
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 08 Attendance calendar — matches 08-attendance mockup:
 * 3 count tiles as one group, calendar/legend card, THIS WEEK section with Report link.
 */
@Composable
fun Screen08AttendanceCalendar(
    workDate: String?,
    checkInTime: String?,
    checkOutTime: String?,
    hoursLabel: String?,
    presentDays: Int? = null,
    dayStatus: Map<String, String?> = emptyMap(),
    hasUnreadNotifications: Boolean,
    avatarInitials: String,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onLeaveClick: () -> Unit,
    onReportClick: () -> Unit,
    onDayDetailClick: () -> Unit,
    onDayClick: (String) -> Unit = {},
    isLoading: Boolean = false
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val t = FieldWorkTheme.type
    val showSkeleton = rememberDelayedLoading(isLoading)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Attendance",
            subtitle = java.time.LocalDate.now().format(
                java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.US)
            ),
            showBell = true,
            showBellDot = hasUnreadNotifications,
            avatarInitials = avatarInitials,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Spacer(Modifier.height(4.dp))

        // Group 1: Summary count tiles (real values unknown until history API exists)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal),
            horizontalArrangement = Arrangement.spacedBy(sp.sibling)
        ) {
            // No attendance history is wired yet, so the tiles show the mockup's structure with
            // zeros rather than a different metric.
            // Dark containers are neutral slate in the mockup, not the saturated light hues.
            val presentBg = if (c.isDark) Color(0xFF34414C) else c.tileMint
            val leaveBg = if (c.isDark) Color(0xFF45494B) else c.warningBg
            val absentBg = if (c.isDark) Color(0xFF3D404B) else c.dangerBg
            val presentFg = if (c.isDark) Color(0xFFBFEDD8) else c.onTileMint
            val leaveFg = if (c.isDark) Color(0xFFE5BE7E) else c.warningText
            val absentFg = if (c.isDark) Color(0xFFF0A9A3) else c.dangerText
            AttendanceTile(
                "PRESENT",
                presentDays?.toString() ?: "—",
                "days",
                "",
                presentBg, presentFg, {}, Modifier.weight(1f)
            )
            AttendanceTile("LEAVE", "—", "day", "", leaveBg, leaveFg, onLeaveClick, Modifier.weight(1f))
            AttendanceTile("ABSENT", "—", "day", "", absentBg, absentFg, {}, Modifier.weight(1f))
        }

        Spacer(Modifier.height(18.dp))

        // Group 2: Month card with embedded legend
        GroupedCard(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            Column(modifier = Modifier.padding(sp.cardPadding)) {
                val today = java.time.LocalDate.now()
                val first = today.withDayOfMonth(1)
                val monthLabel = first.format(
                    java.time.format.DateTimeFormatter.ofPattern("MMMM yyyy", java.util.Locale.US)
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = first.format(
                            java.time.format.DateTimeFormatter.ofPattern("MMMM", java.util.Locale.US)
                        ),
                        style = t.cardTitle.copy(color = c.ink),
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = AppIcons.ChevronLeft,
                        contentDescription = "Previous month",
                        tint = c.textMuted,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(Modifier.width(16.dp))
                    Icon(
                        imageVector = AppIcons.ChevronRight,
                        contentDescription = "Next month",
                        tint = c.textMuted,
                        modifier = Modifier.size(20.dp)
                    )
                }
                Spacer(Modifier.height(20.dp))   // header -> weekday row (measured)
                Row(modifier = Modifier.fillMaxWidth()) {
                    listOf("M", "T", "W", "T", "F", "S", "S").forEach { d ->
                        Box(modifier = Modifier.weight(1f), contentAlignment = Alignment.Center) {
                            Text(
                                text = d,
                                style = t.microLabel.copy(color = Color(0xFFA2A7B0), fontSize = 9.sp)
                            )
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))   // weekday row -> grid
                // Grid with no state colours: there is no history to colour it with yet.
                val lead = first.dayOfWeek.value - 1
                val days = first.lengthOfMonth()
                val cells = lead + days
                val rows = (cells + 6) / 7
                for (r in 0 until rows) {
                    Row(modifier = Modifier.fillMaxWidth()) {
                        for (col in 0 until 7) {
                            val index = r * 7 + col
                            val day = index - lead + 1
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(34.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                if (day in 1..days) {
                                    val isToday = day == today.dayOfMonth
                                    val isSunday = col == 6
                                    val shape = androidx.compose.foundation.shape.RoundedCornerShape(9.dp)
                                    // The grid is painted from the real attendance rows. Present is
                                    // the mockup's mint, leave its yellow, absent its rose, and a
                                    // holiday the neutral grey. Nothing is coloured without a row.
                                    val dayKey = first.withDayOfMonth(day).toString()
                                    val statusBg = when (dayStatus[dayKey]?.lowercase()) {
                                        "checked_in", "checked_out", "present" -> presentCell(c.isDark)
                                        "leave" -> leaveCell(c.isDark)
                                        "absent" -> absentCell(c.isDark)
                                        "holiday" -> holidayCell(c.isDark)
                                        else -> null
                                    }
                                    Box(
                                        modifier = Modifier
                                            .size(32.dp)
                                            .clip(shape)
                                            // Every day cell opens that day, so the grid is not
                                            // a picture of the month.
                                            .clickable { onDayClick(dayKey) }
                                            .then(
                                                if (statusBg != null) Modifier.background(statusBg)
                                                else if (isSunday) Modifier.background(holidayCell(c.isDark))
                                                else Modifier
                                            )
                                            .then(
                                                if (isToday) Modifier.border(1.5.dp, c.accent, shape)
                                                else Modifier
                                            ),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = day.toString(),
                                            style = t.meta.copy(
                                                // Mockup numerals are ink; only the weekday
                                                // letters are the muted grey.
                                                color = c.ink
                                            )
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
                Spacer(Modifier.height(16.dp))   // grid -> divider
                CardDivider()
                Spacer(Modifier.height(4.dp))    // divider -> legend (measured 20 px low at 11 dp)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    LegendDot("Present", presentMark(c.isDark))
                    LegendDot("Leave", leaveMark(c.isDark))
                    LegendDot("Absent", absentMark(c.isDark))
                    LegendDot("Holiday", holidayMark(c.isDark), bordered = true)
                }
            }
        }

        Spacer(Modifier.height(sp.group))

        // Group 3: This week
        SectionTitleRow(
            title = "This week",
            trailingText = "Report",
            onTrailingClick = onReportClick
        )
        Spacer(Modifier.height(sp.tight))

        if (showSkeleton) {
            SkeletonCardList(
                count = 1,
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )
        } else if (workDate == null && checkInTime == null) {
            EmptyStateCard(
                title = "No attendance records yet",
                icon = AppIcons.Calendar,
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )
        } else {
            GroupedCard(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
                val range = when {
                    checkInTime != null && checkOutTime != null -> "$checkInTime – $checkOutTime"
                    checkInTime != null -> "In $checkInTime"
                    else -> "Not checked in"
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = onDayDetailClick)
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(text = workDate ?: "Today", style = t.rowTitle.copy(color = c.ink))
                        Spacer(Modifier.height(4.dp))
                        Text(text = hoursLabel ?: range, style = t.meta.copy(color = c.textFaint))
                    }
                    StatusChip(
                        text = if (checkInTime != null) "Present" else "Pending",
                        tone = if (checkInTime != null) ChipTone.Mint else ChipTone.Neutral
                    )
                }
            }
        }

        Spacer(Modifier.height(sp.group))
    }
}

@Composable
private fun AttendanceTile(
    label: String,
    value: String,
    unit: String,
    caption: String,
    bg: Color,
    fg: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val t = FieldWorkTheme.type
    Surface(
        modifier = modifier
            // heightIn: at 1.3x the label + number + caption need more than 84 dp and the caption
            // was being cut off at the tile's bottom edge.
            .heightIn(min = 84.dp)
            .clip(androidx.compose.foundation.shape.RoundedCornerShape(FieldWorkTheme.radii.lg))
            .clickable(onClick = onClick),
        shape = androidx.compose.foundation.shape.RoundedCornerShape(FieldWorkTheme.radii.lg),
        color = bg
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(12.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = label, style = t.microLabel.copy(color = fg))
            Row(verticalAlignment = Alignment.Bottom) {
                Text(
                    text = value,
                    style = t.tileValue.copy(color = fg, fontSize = 25.sp, lineHeight = 27.sp)
                )
                // A unit belongs to a number. A dash stands alone.
                if (value != "—") {
                    Spacer(Modifier.width(3.dp))
                    Text(
                        text = unit,
                        style = t.support.copy(color = fg, fontSize = 15.5.sp, lineHeight = 18.sp)
                    )
                }
            }
            // No caption: a stat tile carries the number and its unit, nothing explaining it.
            if (caption.isNotBlank()) {
                Text(
                    text = caption,
                    style = t.meta.copy(color = fg, fontSize = 10.sp, lineHeight = 12.sp),
                    maxLines = 2,
                    softWrap = true
                )
            }
        }
    }
}

@Composable
private fun LegendDot(label: String, color: Color, bordered: Boolean = false) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(10.dp)
                .clip(CircleShape)
                .background(color)
                .then(if (bordered) Modifier.border(1.dp, c.controlBorder, CircleShape) else Modifier)
        )
        Spacer(Modifier.width(6.dp))
        Text(text = label, style = t.meta.copy(color = c.ink, fontSize = 10.sp))
    }
}

// Calendar marks, per theme. The light pastels are invisible on the dark card (1.0-1.2:1 against
// the dark surface), so dark gets saturated marks for the legend and darker fills for the day
// cells, which keeps the light numerals readable on them.
private fun presentMark(dark: Boolean) = if (dark) Color(0xFF6FD3A2) else Color(0xFF2E9C74)
private fun leaveMark(dark: Boolean) = if (dark) Color(0xFFE7C069) else Color(0xFFB07C1E)
private fun absentMark(dark: Boolean) = if (dark) Color(0xFFE8918A) else Color(0xFFC2564D)
private fun holidayMark(dark: Boolean) = if (dark) Color(0xFF9BB0CC) else Color(0xFF7E8B9E)
private fun presentCell(dark: Boolean) = if (dark) Color(0xFF1F3B33) else Color(0xFFD8F2E9)
private fun leaveCell(dark: Boolean) = if (dark) Color(0xFF3A3320) else Color(0xFFF6DCA8)
private fun absentCell(dark: Boolean) = if (dark) Color(0xFF3A2626) else Color(0xFFF4CFCF)
private fun holidayCell(dark: Boolean) = if (dark) Color(0xFF2A3446) else Color(0xFFF7F9FC)
