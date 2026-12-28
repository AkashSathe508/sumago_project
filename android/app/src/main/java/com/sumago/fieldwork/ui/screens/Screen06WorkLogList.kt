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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.EmptyStateCard
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenBottomCta
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.components.workLogStatusIsApproved
import com.sumago.fieldwork.ui.components.workLogStatusLabel
import com.sumago.fieldwork.ui.components.workLogStatusTone
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * One work-log entry as the list needs it. UI model only: the app has no work-log query yet
 * (Session exposes the bootstrap and today's plan items and nothing else), so the caller passes
 * an empty list and the screen renders its structural empty state.
 */
data class WorkLogEntryUi(
    val id: String,
    val title: String,
    val status: String,          // "Approved" | "Submitted" | "Returned" | "Draft"
    val timeRange: String,       // "09:40 – 10:12"
    val place: String? = null,   // schema has no place column; null when unknown
    val body: String,
    val photoCount: Int = 0,
    val footerLeft: String? = null,   // "Linked to plan · 0.6 h"
    val footerRight: String? = null,  // "Vaibhav approved 12:20"
    val reviewerNote: String? = null, // returned reason
    val reviewerName: String? = null,
    val reviewerTime: String? = null
)

/**
 * 06 Work log list, rebuilt against 06-work-log-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp). Each label names the gap it controls:
 *   header ink                       168..313
 *   header -> segmented control      378  (15 dp)
 *   segmented control                378..515   h 138 = 46 dp, spans 60..1109
 *   segmented -> card 1              561  (15 dp)
 *   card 1                           561..1252  h 692 = 231 dp
 *   card 2                           1326..1626 h 301 = 100 dp   (card gap 25 dp)
 *   card 3                           1689..2043 h 355 = 118 dp   (card gap 21 dp)
 *   CTA                              2082..2280 h 199 = 63 dp, spans 48..1121 (16 dp margins)
 *   nav band                         2298..2531
 * Card 1 internals: title + pill 606..689 (pill x 765..1058), time 693..729, body 1 778..810,
 * body 2 838..878, photos 916..1089 (58 dp squares, 7.3 dp gaps, x 111..284 / 306..479 / 501..674),
 * divider 1126..1128 spanning x 111..1058, footer 1170..1207. Side padding 17 dp, top 15 dp.
 * Card 2: title + pill 1368..1484, time 1541..1580. Card 3: title + pill 1731..1814,
 * time 1818..1855, returned note lines 1900..1939 and 1957..1992.
 */
/**
 * FIXTURE — measurement only. The app has no work-log read yet (data layer is frozen), so with no
 * rows the card composables could never be rendered or measured against the mockup. These three
 * entries exist only to render the three card states for that measurement. They are not data, are
 * never written anywhere, and this constant and the block that uses it come out the moment the
 * field_work_logs read lands. Names are generic on purpose: the mockup's reviewer name is not
 * carried over.
 */
private const val SHOW_MEASUREMENT_FIXTURES = false

private val MEASUREMENT_FIXTURES = listOf(
    WorkLogEntryUi(
        id = "fixture-1",
        title = "Site measurement, Block B",
        status = "Approved",
        timeRange = "09:40 – 10:12",
        place = "Satpur MIDC",
        body = "Measured slab area on floor 2, checked shuttering levels with the site engineer. Two columns need re-alignment before the pour.",
        photoCount = 6,
        footerLeft = "Linked to plan · 0.6 h",
        footerRight = "Manager approved 12:20"
    ),
    WorkLogEntryUi(
        id = "fixture-2",
        title = "Material check",
        status = "Submitted",
        timeRange = "12:05 – 13:10",
        place = "Ambad Link Rd",
        body = "40 cement bags and 12 steel bundles counted."
    ),
    WorkLogEntryUi(
        id = "fixture-3",
        title = "Client walkthrough",
        status = "Returned",
        timeRange = "16:20 – 17:05",
        place = "Gangapur Rd",
        body = "",
        reviewerNote = "Add the client's name and the two changes they asked for.",
        reviewerName = "Manager",
        reviewerTime = "17:32"
    )
)

private fun todayLabel(): String {
    val cal = java.util.Calendar.getInstance()
    val day = cal.get(java.util.Calendar.DAY_OF_MONTH).toString()
    val month = java.text.SimpleDateFormat("MMM", java.util.Locale.ENGLISH).format(cal.time)
    val weekday = java.text.SimpleDateFormat("EEE", java.util.Locale.ENGLISH).format(cal.time)
    return "$weekday $day $month"
}

/** Local segmented control: the mockup's is 46 dp tall (40 dp segment + 3 dp inset), the shared one is 48. */
@Composable
private fun WorkLogSegmented(selectedIndex: Int, onSelect: (Int) -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val options = listOf("Today", "Week", "All")
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(14.dp),
        color = c.surfaceVariant,
        border = BorderStroke(1.dp, c.controlBorder)
    ) {
        Row(modifier = Modifier.fillMaxWidth().padding(5.dp)) {
            options.forEachIndexed { idx, label ->
                val selected = idx == selectedIndex
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 36.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (selected) c.surface else androidx.compose.ui.graphics.Color.Transparent)
                        .clickable { onSelect(idx) },
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        style = t.support.copy(color = if (selected) c.ink else c.textMuted),
                        maxLines = 1
                    )
                }
            }
        }
    }
}

@Composable
fun Screen06WorkLogList(
    workDate: String?,
    hasUnreadNotifications: Boolean,
    avatarInitials: String,
    onNewWorkLog: () -> Unit,
    onReviewQueueClick: () -> Unit,
    showReviewQueue: Boolean = false,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    isLoading: Boolean = false,
    entries: List<WorkLogEntryUi> = emptyList()
) {
    val c = FieldWorkTheme.colors
    var segIdx by remember { mutableIntStateOf(0) }
    // FIXTURE branch: remove with SHOW_MEASUREMENT_FIXTURES once the work-log read exists.
    val shown = if (entries.isEmpty() && SHOW_MEASUREMENT_FIXTURES) MEASUREMENT_FIXTURES else entries

    val subtitle = listOfNotNull(
        workDate ?: todayLabel(),
        "${shown.size} ${if (shown.size == 1) "entry" else "entries"}"
    ).joinToString(" · ")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Work log",
            subtitle = subtitle,
            showBell = true,
            showBellDot = hasUnreadNotifications,
            avatarInitials = avatarInitials,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Spacer(Modifier.height(4.dp))           // header -> segmented control (header carries its own 17 dp bottom padding)
        Box(modifier = Modifier.padding(horizontal = 20.dp)) {
            WorkLogSegmented(selectedIndex = segIdx, onSelect = { segIdx = it })
        }

        Spacer(Modifier.height(15.dp))          // segmented control -> first card

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
        ) {
            if (showReviewQueue) {
                ReviewQueueEntry(onClick = onReviewQueueClick)
                Spacer(Modifier.height(22.dp))
            }
            if (shown.isEmpty()) {
                EmptyStateCard(
                    title = "No work logs yet",
                    subtitle = "Submitted entries appear here.",
                    icon = AppIcons.Clipboard,
                    actionText = "New work log",
                    onActionClick = onNewWorkLog
                )
            } else {
                shown.forEachIndexed { idx, entry ->
                    WorkLogCard(entry = entry)
                    if (idx < shown.lastIndex) Spacer(Modifier.height(22.dp))  // card -> card
                }
            }
            Spacer(Modifier.height(20.dp))
        }

        ScreenBottomCta(
            text = "New work log",
            leadingIcon = AppIcons.Plus,
            onClick = onNewWorkLog
        )
    }
}

@Composable
private fun WorkLogCard(entry: WorkLogEntryUi) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val noteColor = if (entry.status.equals("Returned", ignoreCase = true)) c.dangerText else c.textSecondary
    val shape = RoundedCornerShape(8.dp)
    val tone = workLogStatusTone(entry.status)

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = shape,
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 17.dp, vertical = 13.5.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(
                    text = entry.title,
                    style = t.cardTitle.copy(color = c.ink),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Spacer(Modifier.width(8.dp))
                StatusChip(
                    text = workLogStatusLabel(entry.status),
                    tone = tone,
                    leadingIcon = if (workLogStatusIsApproved(entry.status)) AppIcons.Check else null
                )
            }

            Spacer(Modifier.height(4.dp))       // title -> time line
            Text(
                text = listOfNotNull(entry.timeRange.ifBlank { null }, entry.place).joinToString(" · "),
                style = t.meta.copy(color = c.textMuted)
            )

            if (entry.body.isNotBlank()) {
                Spacer(Modifier.height(12.dp))  // time -> body
                Text(
                    text = entry.body,
                    style = t.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp, color = c.textSecondary)
                )
            }

            if (entry.photoCount > 0) {
                Spacer(Modifier.height(12.dp))  // body -> photo row
                PhotoRow(entry.photoCount)
            }

            if (entry.footerLeft != null || entry.footerRight != null) {
                Spacer(Modifier.height(12.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(1.dp)
                        .background(c.divider)
                )
                Spacer(Modifier.height(12.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (entry.footerLeft != null) {
                        Text(
                            text = entry.footerLeft,
                            style = t.meta.copy(color = c.textMuted),
                            modifier = Modifier.weight(1f)
                        )
                    }
                    if (entry.footerRight != null) {
                        Icon(
                            imageVector = AppIcons.Check,
                            contentDescription = null,
                            tint = c.successText,
                            modifier = Modifier.size(12.dp)
                        )
                        Spacer(Modifier.width(4.dp))
                        Text(
                            text = entry.footerRight,
                            style = t.meta.copy(
                                color = c.successText,
                                fontWeight = FontWeight(500)
                            )
                        )
                    }
                }
            }

            if (!entry.reviewerNote.isNullOrBlank()) {
                // The manager's own words, unquoted and unattributed when there is no name to
                // attribute them to. Red only when the log came back; an approval is not an error.
                val noteText = buildString {
                    append(entry.reviewerNote)
                    if (!entry.reviewerName.isNullOrBlank()) append(" · ").append(entry.reviewerName)
                    if (!entry.reviewerTime.isNullOrBlank()) append(" · ").append(entry.reviewerTime)
                }
                Spacer(Modifier.height(10.dp))  // time -> review note
                Text(
                    text = noteText,
                    style = t.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp, color = noteColor)
                )
            }
        }
    }
}

@Composable
private fun PhotoRow(count: Int) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val shown = if (count > 3) 3 else count
    Row(horizontalArrangement = Arrangement.spacedBy(7.3.dp)) {
        repeat(shown) {
            Box(
                modifier = Modifier
                    .size(58.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(c.surfaceVariant)
            )
        }
        if (count > 3) {
            Box(
                modifier = Modifier
                    .size(58.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(c.surfaceVariant),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "+${count - 3}",
                    style = t.rowTitle.copy(color = c.textMuted)
                )
            }
        }
    }
}

@Composable
private fun ReviewQueueEntry(onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(8.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 17.dp, vertical = 15.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Icon(
                imageVector = AppIcons.Clipboard,
                contentDescription = null,
                tint = c.ink,
                modifier = Modifier.size(20.dp)
            )
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Review queue",
                    style = t.cardTitle.copy(fontSize = 15.sp, fontWeight = FontWeight(600), color = c.ink),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = "Approve or return your team's submissions",
                    style = t.meta.copy(fontSize = 12.sp, color = c.textSecondary),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
        }
    }
}
