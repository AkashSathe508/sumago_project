package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/** One employee line in the report table. UI model only; no employee table exists to select. */
data class ReportRowUi(
    val id: String,
    val name: String,
    val metaLine: String,
    val percent: Int
)

/**
 * 12 Reports, rebuilt against 12-reports-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   header ink            168..313
 *   header -> segmented   378..515   h 138 = 46 dp
 *   segmented -> chips    558..689   h 132 = 44 dp, two chips
 *   chips -> team card    738..1013  h 276 = 92 dp
 *   team card -> label    1099..1125
 *   label -> rows card    1158..1943 h 786 = 262 dp
 *   rows -> export CTA    1980..2147 h 168 = 56 dp, x 63..1106
 *   CTA -> footnote       2201..2234
 *   nav divider           2298
 */
@Composable
fun Screen12Reports(
    isLoading: Boolean,
    avatarInitials: String,
    onAvatarClick: () -> Unit,
    onExportClick: () -> Unit,
    rows: List<ReportRowUi> = emptyList(),
    rangeLabel: String? = null,
    peopleCount: Int = 0,
    hoursLabel: String? = null,
    onFilterClick: () -> Unit = {},
    onRangeClick: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var tab by remember { mutableIntStateOf(0) }
    val tabs = listOf("Attendance", "Work", "Hours")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Reports",
            subtitle = "Field work",
            showBell = false,
            showFilterInsteadOfBell = true,
            avatarInitials = avatarInitials,
            onFilterClick = onFilterClick,
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(20.dp))      // header -> segmented
            // segmented control, 46 dp like the mockup
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surfaceVariant,
                border = BorderStroke(1.dp, c.controlBorder)
            ) {
                Row(modifier = Modifier.fillMaxWidth().padding(5.dp)) {
                    tabs.forEachIndexed { idx, label ->
                        val selected = idx == tab
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 36.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (selected) c.surface else androidx.compose.ui.graphics.Color.Transparent)
                                .clickable { tab = idx },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                style = t.support.copy(color = if (selected) c.ink else c.textMuted)
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(14.dp))      // segmented -> chips
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                FilterChip(
                    text = rangeLabel ?: "Date range",
                    icon = AppIcons.Calendar,
                    modifier = Modifier.weight(1f),
                    onClick = onRangeClick
                )
                FilterChip(
                    text = "All employees",
                    trailingChevron = true,
                    modifier = Modifier.weight(1f),
                    onClick = onFilterClick
                )
            }

            Spacer(Modifier.height(16.dp))      // chips -> BY EMPLOYEE
            Spacer(Modifier.height(24.dp))      // team card -> BY EMPLOYEE
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "BY EMPLOYEE",
                    style = t.meta.copy(
                        fontSize = 10.sp,
                        letterSpacing = 0.08.em,
                        fontWeight = FontWeight(600),
                        color = c.textMuted
                    ),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = "hours · %",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }

            Spacer(Modifier.height(12.dp))      // label -> rows card
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                if (rows.isEmpty()) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 26.dp)
                    ) {
                        Text(
                            text = "No reports available yet",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    }
                } else {
                    Column(modifier = Modifier.padding(horizontal = 18.dp)) {
                        rows.forEachIndexed { idx, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(56.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = row.name,
                                        style = t.rowTitle.copy(color = c.ink),
                                        maxLines = 1
                                    )
                                    Spacer(Modifier.height(2.dp))
                                    Text(
                                        text = row.metaLine,
                                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                                        maxLines = 1
                                    )
                                }
                                Text(
                                    text = "${row.percent}%",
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

            Spacer(Modifier.height(18.dp))      // rows -> export
            Box(modifier = Modifier.padding(horizontal = 21.dp)) {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(56.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .clickable(onClick = onExportClick),
                    shape = RoundedCornerShape(16.dp),
                    color = if (rows.isEmpty()) c.surfaceVariant else c.accent
                ) {
                    Row(
                        modifier = Modifier.fillMaxSize(),
                        horizontalArrangement = Arrangement.Center,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        androidx.compose.foundation.Image(
                            painter = androidx.compose.ui.res.painterResource(
                                com.sumago.fieldwork.R.drawable.ic_excel
                            ),
                            contentDescription = null,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(Modifier.width(10.dp))
                        Text(
                            text = "Export to Excel",
                            style = t.rowTitle.copy(
                                fontWeight = FontWeight(700),
                                color = if (rows.isEmpty()) c.textMuted else c.onAccent
                            ),
                            maxLines = 1,
                            softWrap = false
                        )
                    }
                }
            }

            Spacer(Modifier.height(18.dp))      // export -> footnote
            Text(
                text = "One row per employee per day",
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                modifier = Modifier.fillMaxWidth(),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            Spacer(Modifier.height(20.dp))
        }
    }
}

@Composable
private fun FilterChip(
    text: String,
    modifier: Modifier = Modifier,
    icon: androidx.compose.ui.graphics.vector.ImageVector? = null,
    trailingChevron: Boolean = false,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = modifier
            .height(44.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = text,
            style = t.rowTitle.copy(color = c.ink),
            modifier = Modifier.weight(1f),
            maxLines = 1
        )
        if (icon != null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = c.textMuted,
                modifier = Modifier.size(16.dp)
            )
        }
        if (trailingChevron) {
            Icon(
                imageVector = AppIcons.ChevronRight,
                contentDescription = null,
                tint = c.textMuted,
                modifier = Modifier.size(16.dp)
            )
        }
    }
}
