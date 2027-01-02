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
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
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
import com.sumago.fieldwork.ui.components.rubberBand
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import kotlinx.coroutines.launch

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
    workRows: List<ReportRowUi> = emptyList(),
    hoursRows: List<ReportRowUi> = emptyList(),
    rangeLabel: String? = null,
    peopleCount: Int = 0,
    hoursLabel: String? = null,
    onFilterClick: () -> Unit = {},
    onRangeClick: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val tabs = listOf("Attendance", "Work", "Hours")
    val pagerState = rememberPagerState(initialPage = 0, pageCount = { tabs.size })
    val scope = rememberCoroutineScope()
    val tab = pagerState.currentPage
    fun rowsFor(idx: Int) = when (idx) {
        1 -> workRows
        2 -> hoursRows
        else -> rows
    }
    val activeRows = rowsFor(tab)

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
                .rubberBand()
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(20.dp))      // header -> segmented
            Box(modifier = Modifier.padding(horizontal = 20.dp)) {
                com.sumago.fieldwork.ui.components.SegmentedControl(
                    options = tabs,
                    selectedIndex = tab,
                    onSelect = { target ->
                        scope.launch { pagerState.animateScrollToPage(target) }
                    }
                )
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
                    modifier = Modifier.weight(1.3f),
                    onClick = onRangeClick
                )
                FilterChip(
                    text = "All",
                    trailingChevron = true,
                    modifier = Modifier.weight(0.7f),
                    onClick = onFilterClick
                )
            }

            Spacer(Modifier.height(20.dp))      // chips -> BY EMPLOYEE
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = when (tab) {
                        1 -> "WORK LOGS"
                        2 -> "DAILY HOURS"
                        else -> "ATTENDANCE"
                    },
                    style = t.meta.copy(
                        fontSize = 10.sp,
                        letterSpacing = 0.08.em,
                        fontWeight = FontWeight(600),
                        color = c.textMuted
                    ),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = when (tab) {
                        1 -> if (activeRows.size == 1) "1 log" else "${activeRows.size} logs"
                        2 -> "hours"
                        else -> "hours · %"
                    },
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }

            Spacer(Modifier.height(12.dp))      // label -> snapping pager cards
            HorizontalPager(
                state = pagerState,
                modifier = Modifier.fillMaxWidth()
            ) { page ->
                val pageRows = rowsFor(page)
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    if (pageRows.isEmpty()) {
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
                            pageRows.forEachIndexed { idx, row ->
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
                                        text = if (page == 1) "" else "${row.percent}%",
                                        style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink)
                                    )
                                }
                                if (idx < pageRows.lastIndex) {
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
            }

            Spacer(Modifier.height(18.dp))      // rows -> export
            Box(modifier = Modifier.padding(horizontal = 20.dp)) {
                com.sumago.fieldwork.ui.components.PrimaryButton(
                    text = "Export to Excel",
                    enabled = activeRows.isNotEmpty(),
                    onClick = onExportClick
                )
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
            .heightIn(min = 48.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = text,
            style = t.rowTitle.copy(color = c.ink, fontSize = 14.5.sp),
            modifier = Modifier.weight(1f),
            maxLines = 1,
            softWrap = false,
            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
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
