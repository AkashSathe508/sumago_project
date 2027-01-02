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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.flingToDismiss
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 09 Live location, my day. The map itself is the frozen MapLibre canvas, so this screen draws the
 * map ground colour and the chrome the mockup puts over it: the back circle, the tracking pill and
 * the bottom sheet with the day's stats and timeline. Sheet top at 2153 px in the mockup.
 */
@Composable
fun Screen09LiveLocationMyDay(
    checkInTime: String?,
    siteName: String?,
    checkOutTime: String? = null,
    siteLat: Double? = null,
    siteLon: Double? = null,
    onBack: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val trackingActive = checkInTime != null && checkOutTime == null

    Box(modifier = Modifier.fillMaxSize().background(c.mapBackground)) {
        // The day's map. With no recorded points yet it still draws the real map, centred on the
        // site, rather than a flat colour; the sheet below says there is nothing to plot.
        com.sumago.fieldwork.ui.components.FieldMap(
            modifier = Modifier.fillMaxSize(),
            points = if (siteLat != null && siteLon != null) {
                listOf(
                    com.sumago.fieldwork.ui.components.MapPoint(
                        id = "site",
                        latitude = siteLat,
                        longitude = siteLon,
                        label = siteName ?: "Site"
                    )
                )
            } else {
                emptyList()
            },
            emptyMessage = null,
            showControls = false,
            showAttribution = false
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeTopInset()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(if (c.isDark) c.surfaceVariant else c.surface)
                        .border(1.dp, if (c.isDark) c.textFaint else c.border, CircleShape)
                        .clickable(onClick = onBack),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.ChevronLeft, "Back", tint = c.ink, modifier = Modifier.size(18.dp))
                }
                Spacer(Modifier.weight(1f))
                Row(
                    modifier = Modifier
                        .height(32.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(c.surface)
                        .padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(7.dp)
                            .clip(CircleShape)
                            .background(if (trackingActive) c.successText else c.textFaint)
                    )
                    Spacer(Modifier.width(7.dp))
                    Text(
                        text = when {
                            trackingActive -> "Tracking on · since $checkInTime"
                            checkOutTime != null -> "Tracking off · checked out $checkOutTime"
                            else -> "Tracking off"
                        },
                        style = t.meta.copy(fontSize = 11.sp, color = c.textSecondary)
                    )
                }
            }

            Spacer(Modifier.weight(1f))

            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .flingToDismiss(onDismiss = onBack),
                shape = RoundedCornerShape(
                    topStart = FieldWorkTheme.radii.sheet,
                    topEnd = FieldWorkTheme.radii.sheet
                ),
                color = c.surface
            ) {
                Column(
                    modifier = Modifier
                        .padding(horizontal = 20.dp)
                        .padding(top = 14.dp, bottom = 10.dp)
                ) {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Box(
                            modifier = Modifier
                                .width(38.dp)
                                .height(4.dp)
                                .clip(RoundedCornerShape(2.dp))
                                .background(c.sheetHandle)
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "My day so far",
                            style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink),
                            modifier = Modifier.weight(1f)
                        )
                        Text(
                            text = when {
                                trackingActive -> "$checkInTime – now"
                                checkInTime != null && checkOutTime != null -> "$checkInTime – $checkOutTime"
                                else -> "—"
                            },
                            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        MiniStat("Distance", "—", Modifier.weight(1f))
                        MiniStat("Places", "0", Modifier.weight(1f))
                        MiniStat("Next point", "—", Modifier.weight(1f))
                    }
                    Spacer(Modifier.height(16.dp))
                    Box(modifier = Modifier.fillMaxWidth().height(1.dp).background(c.divider))
                    Spacer(Modifier.height(14.dp))
                    if (checkInTime != null) {
                        TimelineItem(
                            time = checkInTime,
                            title = siteName ?: "Check-in",
                            subtitle = "Check-in"
                        )
                        Spacer(Modifier.height(12.dp))
                    }
                    Text(
                        text = "No other points recorded yet",
                        style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                    )
                    Spacer(Modifier.height(10.dp))
                }
            }
        }
    }
}

@Composable
private fun MiniStat(label: String, value: String, modifier: Modifier = Modifier) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Column(modifier = modifier) {
        Text(label, style = t.meta.copy(fontSize = 10.5.sp, color = c.textMuted), maxLines = 1)
        Spacer(Modifier.height(3.dp))
        Text(
            text = value,
            style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
            maxLines = 1
        )
    }
}

@Composable
private fun TimelineItem(time: String, title: String, subtitle: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(verticalAlignment = Alignment.Top) {
        Box(
            modifier = Modifier
                .padding(top = 4.dp)
                .size(9.dp)
                .clip(CircleShape)
                .background(c.navActive)
        )
        Spacer(Modifier.width(10.dp))
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(time, style = t.meta.copy(fontSize = 11.sp, color = c.textMuted))
                Spacer(Modifier.width(8.dp))
                Text(title, style = t.rowTitle.copy(color = c.ink))
            }
            Spacer(Modifier.height(2.dp))
            Text(subtitle, style = t.meta.copy(fontSize = 11.sp, color = c.textMuted))
        }
    }
}
