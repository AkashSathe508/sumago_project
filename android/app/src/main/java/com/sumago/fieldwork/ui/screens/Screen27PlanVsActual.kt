package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.EmptyStateCard
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * One person's plan-vs-actual line. UI model only: this is a manager view and the schema exposes
 * no employee table, so the caller passes an empty list today.
 */
data class PlanActualRowUi(
    val id: String,
    val name: String,
    val done: Int,
    val planned: Int
)

/**
 * 27 Plan vs actual, rebuilt against 27-plan-vs-actual-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   header ink              168..313
 *   header -> summary card  378       (22 dp)
 *   summary card            378..787  h 410 = 137 dp, x 60..1109
 *   card -> BY PERSON row   864..911
 *   BY PERSON -> people     930..1508 h 579 = 193 dp
 *   people -> LAST 7 DAYS   1609..1640
 *   LAST 7 DAYS -> chart    1656..2159 h 504 = 168 dp
 *   nav divider             2298
 */
@Composable
fun Screen27PlanVsActual(
    planItems: List<com.sumago.fieldwork.data.PlanRow>,
    workDate: String?,
    isLoading: Boolean,
    hasUnreadNotifications: Boolean,
    avatarInitials: String,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onReportClick: () -> Unit,
    people: List<PlanActualRowUi> = emptyList(),
    teamSize: Int = 0
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    val planned = people.sumOf { it.planned }
    val done = people.sumOf { it.done }
    val missed = (planned - done).coerceAtLeast(0)
    val pct = if (planned > 0) (done * 100) / planned else 0

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Plan vs actual",
            subtitle = listOfNotNull(
                workDate,
                if (teamSize > 0) "team of $teamSize" else null
            ).joinToString(" · "),
            showBell = true,
            showBellDot = hasUnreadNotifications,
            avatarInitials = avatarInitials,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(22.dp))      // header -> summary card

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 18.dp, vertical = 20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Donut(pct = pct)
                    Spacer(Modifier.width(20.dp))
                    Column {
                        Row(horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                            Stat(label = "PLANNED", value = planned.toString())
                            Stat(label = "DONE", value = done.toString())
                            Stat(label = "MISSED", value = missed.toString())
                        }
                        Spacer(Modifier.height(10.dp))
                        Text(
                            text = if (people.isEmpty()) "No team plans today" else "Team average for today",
                            style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(22.dp))      // card -> BY PERSON
            SectionRow(title = "BY PERSON", trailing = "done / planned")
            Spacer(Modifier.height(10.dp))

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                if (people.isEmpty()) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 24.dp)
                    ) {
                        Text(
                            text = "No team plans to compare yet",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    }
                } else {
                    Column(modifier = Modifier.padding(horizontal = 18.dp)) {
                        people.forEachIndexed { idx, person ->
                            PersonRow(person)
                            if (idx < people.lastIndex) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(1.dp)
                                        .background(c.divider)
                                )
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(22.dp))      // people -> LAST 7 DAYS
            SectionRow(
                title = "LAST 7 DAYS",
                trailing = "Report",
                trailingChevron = true,
                onTrailingClick = onReportClick
            )
            Spacer(Modifier.height(10.dp))

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 18.dp, vertical = 16.dp)) {
                    WeekBars(days = 7, planned = List(7) { 0 }, done = List(7) { 0 })
                    Spacer(Modifier.height(10.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        LegendDot(c.tileSky, "Planned")
                        Spacer(Modifier.width(14.dp))
                        LegendDot(c.tileLilac, "Done")
                        Spacer(Modifier.weight(1f))
                        Text(
                            text = lastSevenLabel(),
                            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun Donut(pct: Int) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Box(modifier = Modifier.size(100.dp), contentAlignment = Alignment.Center) {
        Canvas(modifier = Modifier.size(100.dp)) {
            val stroke = size.minDimension * 0.12f
            val inset = stroke / 2f
            drawArc(
                color = c.divider,
                startAngle = 0f,
                sweepAngle = 360f,
                useCenter = false,
                topLeft = Offset(inset, inset),
                size = Size(size.width - stroke, size.height - stroke),
                style = Stroke(width = stroke, cap = StrokeCap.Round)
            )
            if (pct > 0) {
                drawArc(
                    color = c.navActive,
                    startAngle = -90f,
                    sweepAngle = 360f * (pct.coerceIn(0, 100) / 100f),
                    useCenter = false,
                    topLeft = Offset(inset, inset),
                    size = Size(size.width - stroke, size.height - stroke),
                    style = Stroke(width = stroke, cap = StrokeCap.Round)
                )
            }
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = "$pct%",
                style = t.heroFigure.copy(fontSize = 20.sp, color = c.ink)
            )
            Text(
                text = "DONE",
                style = t.meta.copy(
                    fontSize = 9.sp,
                    letterSpacing = 0.08.em,
                    color = c.textMuted
                )
            )
        }
    }
}

@Composable
private fun Stat(label: String, value: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Column {
        Text(
            text = label,
            style = t.meta.copy(
                fontSize = 9.sp,
                letterSpacing = 0.08.em,
                fontWeight = FontWeight(600),
                color = c.textMuted
            )
        )
        Spacer(Modifier.height(4.dp))
        com.sumago.fieldwork.ui.components.RollingText(
            text = value,
            style = t.heroFigure.copy(fontSize = 22.sp, color = c.ink)
        )
    }
}

@Composable
private fun SectionRow(
    title: String,
    trailing: String,
    trailingChevron: Boolean = false,
    onTrailingClick: (() -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = title,
            style = t.meta.copy(
                fontSize = 10.sp,
                letterSpacing = 0.08.em,
                fontWeight = FontWeight(600),
                color = c.textMuted
            ),
            modifier = Modifier.weight(1f)
        )
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = if (onTrailingClick != null) {
                Modifier
                    .heightIn(min = 48.dp)
                    .clickable(onClick = onTrailingClick)
                    .padding(horizontal = 4.dp)
            } else Modifier
        ) {
            Text(
                text = trailing,
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
            )
            if (trailingChevron) {
                Spacer(Modifier.width(4.dp))
                Icon(
                    imageVector = AppIcons.ChevronRight,
                    contentDescription = null,
                    tint = c.textMuted,
                    modifier = Modifier.size(14.dp)
                )
            }
        }
    }
}

@Composable
private fun PersonRow(person: PlanActualRowUi) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val ratio = if (person.planned > 0) person.done.toFloat() / person.planned else 0f
    val pct = (ratio * 100).toInt()
    val barColor = when {
        pct >= 100 -> c.successText
        pct >= 50 -> c.navActive
        pct > 0 -> c.warningText
        else -> c.textFaint
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(48.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = person.name,
            style = t.rowTitle.copy(color = c.ink),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.width(96.dp)
        )
        Box(
            modifier = Modifier
                .weight(1f)
                .height(8.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(c.divider)
        ) {
            if (ratio > 0f) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(ratio.coerceIn(0f, 1f))
                        .height(8.dp)
                        .clip(RoundedCornerShape(4.dp))
                        .background(barColor)
                )
            }
        }
        Spacer(Modifier.width(12.dp))
        Text(
            text = "${person.done}/${person.planned}",
            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
        )
        Spacer(Modifier.width(10.dp))
        Text(
            text = "$pct%",
            style = t.meta.copy(fontSize = 12.sp, fontWeight = FontWeight(600), color = c.ink),
            modifier = Modifier.width(42.dp)
        )
    }
}

@Composable
private fun WeekBars(days: Int, planned: List<Int>, done: List<Int>) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val letters = listOf("S", "M", "T", "W", "T", "F", "S")
    val maxValue = (planned + done).maxOrNull() ?: 0
    if (maxValue <= 0) {
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(96.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "No 7-day history yet",
                style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
            )
        }
        return
    }
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.Bottom
    ) {
        repeat(days) { i ->
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Box(
                    modifier = Modifier
                        .width(26.dp)
                        .height(96.dp),
                    contentAlignment = Alignment.BottomCenter
                ) {
                    Column {
                        if (done.getOrElse(i) { 0 } > 0) {
                            Box(
                                modifier = Modifier
                                    .width(26.dp)
                                    .height((24f * done[i] / maxValue).dp)
                                    .clip(RoundedCornerShape(topStart = 3.dp, topEnd = 3.dp))
                                    .background(c.tileLilac)
                            )
                        }
                        if (planned.getOrElse(i) { 0 } > 0) {
                            Box(
                                modifier = Modifier
                                    .width(26.dp)
                                    .height((24f * planned[i] / maxValue).dp)
                                    .background(c.tileSky)
                            )
                        }
                    }
                }
                Spacer(Modifier.height(6.dp))
                Text(
                    text = letters[i % 7],
                    style = t.meta.copy(fontSize = 10.sp, color = c.textMuted)
                )
            }
        }
    }
}

@Composable
private fun LegendDot(color: Color, label: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
            modifier = Modifier
                .size(8.dp)
                .clip(RoundedCornerShape(2.dp))
                .background(color)
        )
        Spacer(Modifier.width(6.dp))
        Text(
            text = label,
            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
        )
    }
}

private fun lastSevenLabel(): String {
    val cal = java.util.Calendar.getInstance()
    val endDay = cal.get(java.util.Calendar.DAY_OF_MONTH)
    val endMonth = java.text.SimpleDateFormat("MMM", java.util.Locale.ENGLISH).format(cal.time)
    cal.add(java.util.Calendar.DAY_OF_MONTH, -6)
    val startDay = cal.get(java.util.Calendar.DAY_OF_MONTH)
    val startMonth = java.text.SimpleDateFormat("MMM", java.util.Locale.ENGLISH).format(cal.time)
    return "$startMonth $startDay – $endMonth $endDay"
}
