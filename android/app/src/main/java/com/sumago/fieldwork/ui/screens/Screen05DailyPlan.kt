package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.data.PlanRow
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenBottomCta
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import java.util.Calendar

/**
 * 05 Daily plan, rebuilt against 05-daily-plan-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp). Every label says what the gap sits between:
 *   status bar ink            53..85
 *   title block ink           168..313
 *   title block -> weekday labels        388..409   (labels ink)
 *   weekday labels -> chip row           440        (10 dp label gap)
 *   chip row                  440..560   height 121 = 40.3 dp
 *   chip row -> MORNING label            624        (19 dp)
 *   MORNING label ink         624..662
 *   MORNING label -> card 1              711        (16 dp)
 *   card 1                    711..897   height 187 = 62.3 dp
 *   card 2                    955..1141  (pitch 244 = 81.3 dp, so 19 dp between cards)
 *   AFTERNOON label ink       1290..1328
 *   card 3                    1377..1563
 *   card 3 -> dashed row                 1606      (14 dp)
 *   dashed row box            1606..1761 height 156 = 52 dp, spans x 60..1109 (20 dp margins)
 *   dashed row text ink       1669..1696
 *   dashed row -> footnote               1840      (26 dp)
 *   footnote line 1 ink       1840..1874
 *   footnote line 2 ink       1888..1915
 *   CTA                       2087..2274 height 188 = 62.7 dp, spans x 60..1109
 *   CTA -> nav band                      2301      (9 dp)
 *   nav band                  2301..2531
 * Card internals (card 1): tile x 108..209 = 34 dp, card left 63 so 15 dp padding;
 * title ink 756..799, meta ink 824..861, pill x 902..1061 (15 dp from card right edge).
 * Week strip: 7 chips, x 69..1100, chip 113 = 37.7 dp, gap 40 = 13.3 dp, pitch 153 = 51 dp.
 * Selected chip is primary fill with onPrimary number in both modes.
 */
@Composable
fun Screen05DailyPlan(
    onSelectDay: (String) -> Unit = {},
    selectedDateIso: String? = null,
    canAddForSelectedDay: Boolean = true,
    planItems: List<PlanRow>,
    workDate: String?,
    hasUnreadNotifications: Boolean,
    avatarInitials: String,
    onAddPlanItem: () -> Unit,
    onPlanItemClick: () -> Unit,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    isLoading: Boolean = false,
    onDeletePlanItem: ((PlanRow) -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    val doneCount = planItems.count { it.status == "Done" }
    val subtitle = listOfNotNull(
        workDate ?: todayLabel(),
        "$doneCount of ${planItems.size} done"
    ).joinToString(" · ")

    fun isMorning(row: PlanRow): Boolean {
        val raw = row.timeLabel.trim().uppercase(java.util.Locale.ENGLISH)
        if (raw.isBlank()) return true
        val parsed = runCatching {
            java.time.LocalTime.parse(raw, java.time.format.DateTimeFormatter.ofPattern("H:mm"))
        }.getOrNull() ?: runCatching {
            java.time.LocalTime.parse(raw, java.time.format.DateTimeFormatter.ofPattern("h:mm a", java.util.Locale.ENGLISH))
        }.getOrNull()
        return parsed == null || parsed.hour < 12
    }
    val morningItems = planItems.filter { isMorning(it) }
    val afternoonItems = planItems.filterNot { isMorning(it) }
    val nextId = planItems.firstOrNull { it.status != "Done" && it.status != "Cancelled" }?.id

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Daily plan",
            subtitle = subtitle,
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
            Spacer(Modifier.height(4.dp))           // title block -> weekday labels
            WeekStrip(selectedIso = selectedDateIso, onSelectDay = onSelectDay)
            Spacer(Modifier.height(19.dp))          // chip row -> MORNING label

            PlanSection(
                label = "MORNING",
                items = morningItems,
                nextId = nextId,
                onPlanItemClick = onPlanItemClick,
                onDeletePlanItem = onDeletePlanItem
            )

            Spacer(Modifier.height(19.dp))          // section -> section

            PlanSection(
                label = "AFTERNOON",
                items = afternoonItems,
                nextId = nextId,
                onPlanItemClick = onPlanItemClick,
                onDeletePlanItem = onDeletePlanItem
            )

            Spacer(Modifier.height(14.dp))          // last card -> dashed add row
            if (canAddForSelectedDay) AddPlanItemRow(onClick = onAddPlanItem)


            Spacer(Modifier.height(20.dp))
        }

        if (canAddForSelectedDay) {
            ScreenBottomCta(
                text = "Add plan item",
                leadingIcon = AppIcons.Plus,
                onClick = onAddPlanItem
            )
        } else {
            // Past days are read-only: no add control anywhere on the screen.
            Text(
                text = "Past days are read-only",
                style = t.support,
                color = c.textFaint,
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 18.dp)
            )
        }
    }
}

private fun todayLabel(): String {
    val cal = Calendar.getInstance()
    val day = cal.get(Calendar.DAY_OF_MONTH).toString()
    val month = java.text.SimpleDateFormat("MMM", java.util.Locale.ENGLISH).format(cal.time)
    val weekday = java.text.SimpleDateFormat("EEE", java.util.Locale.ENGLISH).format(cal.time)
    return "$weekday $day $month"
}

// ---------------------------------------------------------------- week strip

private enum class DayState { Past, Today, Future }

private data class WeekDay(
    val letter: String,
    val day: Int,
    val state: DayState,
    val date: java.time.LocalDate
)

private fun currentWeek(): List<WeekDay> {
    val letters = listOf("MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN")
    val cal = Calendar.getInstance()
    // Mockup window: three days either side of today, so the selected chip is the fourth of seven.
    cal.add(Calendar.DAY_OF_MONTH, -3)
    val out = ArrayList<WeekDay>(7)
    for (i in 0..6) {
        // Calendar.SUNDAY = 1; the mockup week labels run Monday first.
        val letterIndex = (cal.get(Calendar.DAY_OF_WEEK) + 5) % 7
        val day = cal.get(Calendar.DAY_OF_MONTH)
        val state = when {
            i < 3 -> DayState.Past
            i == 3 -> DayState.Today
            else -> DayState.Future
        }
        val date = java.time.LocalDate.of(
            cal.get(Calendar.YEAR),
            cal.get(Calendar.MONTH) + 1,
            cal.get(Calendar.DAY_OF_MONTH)
        )
        out.add(WeekDay(letters[letterIndex], day, state, date))
        cal.add(Calendar.DAY_OF_MONTH, 1)
    }
    return out
}

@Composable
private fun WeekStrip(selectedIso: String?, onSelectDay: (String) -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val days = remember { currentWeek() }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 23.dp),
        horizontalArrangement = Arrangement.spacedBy(13.3.dp),
        verticalAlignment = Alignment.Top
    ) {
        days.forEach { d ->
            Column(
                modifier = Modifier.weight(1f),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = d.letter,
                    style = t.meta.copy(
                        fontSize = 10.sp,
                        lineHeight = 12.sp,
                        letterSpacing = 0.10.em,
                        fontWeight = FontWeight(600),
                        color = when (d.state) {
                            DayState.Past -> c.textFaint
                            DayState.Today -> c.accent
                            DayState.Future -> c.textMuted
                        }
                    )
                )
                Spacer(Modifier.height(8.dp))       // weekday label -> chip
                // Past days open that day read-only; future days are inert and look it.
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(40.3.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(
                            if (d.date.toString() == selectedIso || (selectedIso == null && d.state == DayState.Today)) c.primary
                            else c.surface
                        )
                        // One control, one effect: selecting a day is what changes the header,
                        // the list and the save target. Past days select read-only, future days
                        // select and stay plannable.
                        .clickable { onSelectDay(d.date.toString()) },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = d.day.toString(),
                        style = t.rowTitle.copy(
                            fontWeight = FontWeight(600),
                            color = when {
                                d.date.toString() == selectedIso -> c.onPrimary
                                selectedIso == null && d.state == DayState.Today -> c.onPrimary
                                d.state == DayState.Past -> c.textFaint
                                else -> c.ink
                            }
                        )
                    )
                }
            }
        }
    }
}

// ---------------------------------------------------------------- sections

@Composable
private fun PlanSection(
    label: String,
    items: List<PlanRow>,
    nextId: String?,
    onPlanItemClick: () -> Unit,
    onDeletePlanItem: ((PlanRow) -> Unit)?
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val count = items.size
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 21.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            style = t.sectionLabel.copy(
                fontSize = 14.sp,
                lineHeight = 18.sp,
                letterSpacing = 0.06.em,
                fontWeight = FontWeight(600),
                color = c.textMuted
            ),
            modifier = Modifier.weight(1f)
        )
        Text(
            text = "$count ${if (count == 1) "item" else "items"}",
            style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
        )
    }
    Spacer(Modifier.height(16.dp))              // section label -> first card
    items.forEachIndexed { idx, item ->
        PlanCard(
            item = item,
            isNext = item.id == nextId,
            onClick = onPlanItemClick,
            onDelete = onDeletePlanItem?.let { { it(item) } }
        )
        if (idx < items.lastIndex) Spacer(Modifier.height(19.dp))
    }
}

@Composable
private fun PlanCard(
    item: PlanRow,
    isNext: Boolean,
    onClick: () -> Unit,
    onDelete: (() -> Unit)?
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val shape = RoundedCornerShape(FieldWorkTheme.radii.md)
    val isDone = item.status == "Done"

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 21.dp)
            .heightIn(min = 62.dp)
            .clip(shape)
            .clickable(onClick = onClick),
        shape = shape,
        color = c.surface,
        border = BorderStroke(if (isNext) 1.5.dp else 1.dp, if (isNext) c.accent else c.border)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 15.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            PlanTile(isDone = isDone, isNext = isNext)
            Spacer(Modifier.width(13.dp))       // tile -> text column
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.title,
                    style = t.rowTitle.copy(color = c.ink),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                if (item.timeLabel.isNotBlank()) {
                    Spacer(Modifier.height(4.dp))   // title -> meta
                    Text(
                        text = item.timeLabel,
                        style = t.meta.copy(color = c.textFaint),
                        maxLines = 1
                    )
                }
            }
            Spacer(Modifier.width(8.dp))
            StatusChip(
                text = if (isNext && item.status == "Planned") "Next" else item.status,
                tone = when {
                    isNext && item.status == "Planned" -> ChipTone.Sky
                    isDone -> ChipTone.Mint
                    else -> ChipTone.Neutral
                },
                outlined = !isNext && item.status == "Planned"
            )
            if (onDelete != null) {
                Spacer(Modifier.width(4.dp))
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(onClick = onDelete),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = AppIcons.Close,
                        contentDescription = "Remove plan item",
                        tint = c.textFaint,
                        modifier = Modifier.size(14.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun PlanTile(isDone: Boolean, isNext: Boolean) {
    val c = FieldWorkTheme.colors
    val (bg, fg, icon) = when {
        isDone -> Triple(c.tileMint, c.onTileMint, AppIcons.Check)
        isNext -> Triple(c.tileSky, c.onTileSky, AppIcons.NavigationArrow)
        else -> Triple(c.surfaceVariant, c.textMuted, AppIcons.Flag)
    }
    Box(
        modifier = Modifier
            .size(34.dp)
            .clip(RoundedCornerShape(11.dp))
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = fg,
            modifier = Modifier.size(18.dp)
        )
    }
}

// ---------------------------------------------------------------- add row + footnote

@Composable
private fun AddPlanItemRow(onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val radius = 16.dp                        // mock dashed corner inset 48 px at 3x
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp)
            .height(52.dp)
            .clip(RoundedCornerShape(radius))
            .dashedBorder(c.controlBorder, radius)
            .clickable(onClick = onClick)
            .padding(start = 20.dp, end = 15.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = AppIcons.Plus,
            contentDescription = null,
            tint = c.textMuted,
            modifier = Modifier.size(16.dp)
        )
        Spacer(Modifier.width(10.dp))           // plus glyph -> label
        Text(
            text = "Add a plan item",
            style = t.rowTitle.copy(color = c.textMuted)
        )
    }
}


private fun Modifier.dashedBorder(color: Color, radius: Dp, width: Dp = 1.dp): Modifier =
    drawBehind {
        drawRoundRect(
            color = color,
            cornerRadius = CornerRadius(radius.toPx(), radius.toPx()),
            style = Stroke(
                width = width.toPx(),
                pathEffect = PathEffect.dashPathEffect(floatArrayOf(9f, 6f), 0f)
            )
        )
    }
