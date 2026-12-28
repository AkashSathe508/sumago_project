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
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/** One row of the day detail: label, meta line, value on the right. */
data class DayDetailRowUi(val label: String, val meta: String, val value: String)
/** One timeline entry. */
data class DayTimelineUi(val time: String, val title: String, val subtitle: String, val warn: Boolean = false)

/**
 * 24 Attendance day detail, rebuilt against the light mockup at 1170x2532 / 3x.
 * Top bar with back and the date, Present pill; the four-row summary card; Day timeline with
 * dots and connecting rail; Photos strip.
 */
@Composable
fun Screen24AttendanceDayDetail(
    onBack: () -> Unit,
    dateLabel: String? = null,
    status: String = "Present",
    rows: List<DayDetailRowUi> = emptyList(),
    timeline: List<DayTimelineUi> = emptyList(),
    photoCount: Int = 0
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 16.dp, end = 20.dp, top = 0.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(c.surface)
                    .border(1.dp, c.border, CircleShape)
                    .clickable(onClick = onBack),
                contentAlignment = Alignment.Center
            ) {
                Icon(AppIcons.ChevronLeft, "Back", tint = c.ink, modifier = Modifier.size(18.dp))
            }
            Spacer(Modifier.width(14.dp))
            Text(
                text = dateLabel ?: "Today",
                style = t.cardTitle.copy(fontSize = 20.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.weight(1f)
            )
            StatusChip(
                text = status,
                tone = if (status == "Present") ChipTone.Mint else ChipTone.Neutral
            )
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(20.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 17.dp)) {
                    if (rows.isEmpty()) {
                        Box(modifier = Modifier.padding(vertical = 22.dp)) {
                            Text(
                                text = "No attendance recorded for this day",
                                style = t.rowTitle.copy(color = c.textMuted)
                            )
                        }
                    } else {
                        rows.forEachIndexed { idx, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(72.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(row.label, style = t.rowTitle.copy(color = c.ink))
                                    Spacer(Modifier.height(3.dp))
                                    Text(
                                        row.meta,
                                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                                    )
                                }
                                Text(
                                    row.value,
                                    style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink)
                                )
                            }
                            if (idx < rows.lastIndex) {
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

            Spacer(Modifier.height(24.dp))
            Text(
                text = "Day timeline",
                style = t.rowTitle.copy(fontSize = 17.sp, color = c.ink),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(12.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 17.dp, vertical = 14.dp)) {
                    if (timeline.isEmpty()) {
                        Text(
                            text = "Nothing recorded yet",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    } else {
                        timeline.forEachIndexed { idx, item ->
                            Row(verticalAlignment = Alignment.Top) {
                                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                    Box(
                                        modifier = Modifier
                                            .size(10.dp)
                                            .clip(CircleShape)
                                            .background(if (item.warn) c.warningText else c.navActive)
                                    )
                                    if (idx < timeline.lastIndex) {
                                        Box(
                                            modifier = Modifier
                                                .width(2.dp)
                                                .height(38.dp)
                                                .background(c.divider)
                                        )
                                    }
                                }
                                Spacer(Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        Text(
                                            text = item.time,
                                            style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                                        )
                                        Spacer(Modifier.width(8.dp))
                                        Text(
                                            text = item.title,
                                            style = t.rowTitle.copy(color = c.ink)
                                        )
                                    }
                                    Spacer(Modifier.height(2.dp))
                                    Text(
                                        text = item.subtitle,
                                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                                    )
                                    Spacer(Modifier.height(14.dp))
                                }
                            }
                        }
                    }
                }
            }

            if (photoCount > 0) {
                Spacer(Modifier.height(20.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Photos",
                        style = t.rowTitle.copy(fontSize = 17.sp, color = c.ink),
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = photoCount.toString(),
                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Row(
                    modifier = Modifier.padding(horizontal = 20.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    repeat(if (photoCount > 3) 3 else photoCount) {
                        Box(
                            modifier = Modifier
                                .size(58.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(c.surfaceVariant)
                        )
                    }
                    if (photoCount > 3) {
                        Box(
                            modifier = Modifier
                                .size(58.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(c.surface)
                                .border(1.dp, c.border, RoundedCornerShape(8.dp)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "+${photoCount - 3}",
                                style = t.rowTitle.copy(color = c.textMuted)
                            )
                        }
                    }
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}
