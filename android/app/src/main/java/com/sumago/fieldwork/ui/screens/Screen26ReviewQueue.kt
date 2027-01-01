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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.remember
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.EmptyStateCard
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.components.workLogStatusLabel
import com.sumago.fieldwork.ui.components.workLogStatusTone
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.compositeOver
import com.sumago.fieldwork.ui.components.staggerIn
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * One row of the manager's review queue. UI model only: the queue needs a manager-scope read of
 * work logs joined to employees, and the schema exposes no employee table (field_employees,
 * field_users and field_profiles do not exist), so the caller passes an empty list today.
 */
data class ReviewQueueRowUi(
    val id: String,
    val initials: String,
    val name: String,
    val metaLine: String,        // time of the log
    val title: String = "",      // log title from field_review_queue()        // "3 work logs · 9h 12m"
    val status: String,          // "Submitted" | "Returned"
    val avatarTone: Int = 0      // 0 sky, 1 lilac, 2 mint
)

/**
 * 26 Review queue, rebuilt against 26-review-queue-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   header ink                168..321
 *   header -> swipe label     404..428
 *   swipe label -> row 1      486       (19 dp)
 *   rows                      486..743, 786..1043, 1080..1337, 1374..1631
 *                             each h 258 = 86 dp, pitch 294 = 98 dp so 12 dp between rows
 *   rows -> REVIEWED TODAY    1709..1738
 *   reviewed label -> row     1782..1988  h 207 = 69 dp
 *   reviewed row -> info      2016..2201  h 186 = 62 dp
 *   nav divider               2298
 */
@Composable
fun Screen26ReviewQueue(
    isLoading: Boolean,
    emptySubtitle: String? = null,
    avatarInitials: String,
    onAvatarClick: () -> Unit,
    onItemClick: (String) -> Unit,
    queue: List<ReviewQueueRowUi> = emptyList(),
    reviewed: List<ReviewQueueRowUi> = emptyList(),
    onFilterClick: () -> Unit = {}
) {
    var firstLoadDone by remember { mutableStateOf(false) }
    var filterIdx by remember { mutableStateOf(0) } // 0 = All, 1 = Submitted, 2 = Returned
    val filterLabels = listOf("All", "Submitted", "Returned")
    val filteredQueue = when (filterIdx) {
        1 -> queue.filter { it.status.equals("Submitted", true) }
        2 -> queue.filter { it.status.equals("Returned", true) }
        else -> queue
    }
    LaunchedEffect(queue.isNotEmpty()) {
        if (queue.isNotEmpty()) {
            kotlinx.coroutines.delay(420)
            firstLoadDone = true
        }
    }
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Review queue",
            subtitle = if (filterIdx == 0) {
                "${queue.size} ${if (queue.size == 1) "submission" else "submissions"} waiting"
            } else {
                "${filteredQueue.size} ${filterLabels[filterIdx].lowercase()}"
            },
            showBell = false,
            showFilterInsteadOfBell = true,
            avatarInitials = avatarInitials,
            onFilterClick = {
                filterIdx = (filterIdx + 1) % filterLabels.size
                onFilterClick()
            },
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(20.dp))      // header -> first row

            if (isLoading && queue.isEmpty()) {
                Box(modifier = Modifier.padding(horizontal = 20.dp)) {
                    com.sumago.fieldwork.ui.components.SkeletonCardList(count = 3)
                }
            } else if (filteredQueue.isEmpty()) {
                Box(modifier = Modifier.padding(horizontal = 20.dp)) {
                    EmptyStateCard(
                        title = "",
                        subtitle = if (filterIdx != 0) "No ${filterLabels[filterIdx].lowercase()} submissions."
                        else emptySubtitle ?: "Submissions from your team appear here.",
                        icon = AppIcons.ListCheck
                    )
                }
            } else {
                filteredQueue.forEachIndexed { idx, row ->
                    // Item 2: one stagger on first load. Item 15: an unreviewed row is the salient
                    // one - 2dp accent bar, name at 600 weight, 4 percent tint.
                    QueueRow(
                        row = row,
                        onClick = { onItemClick(row.id) },
                        salient = idx == 0,
                        modifier = Modifier.staggerIn(idx, animate = !firstLoadDone)
                    )
                    if (idx < filteredQueue.lastIndex) Spacer(Modifier.height(12.dp))  // row -> row
                }
            }

            Spacer(Modifier.height(26.dp))      // rows -> REVIEWED TODAY
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "REVIEWED TODAY",
                    style = t.meta.copy(
                        fontSize = 10.sp,
                        letterSpacing = 0.08.em,
                        fontWeight = FontWeight(600),
                        color = c.textMuted
                    ),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = reviewed.size.toString(),
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }

            Spacer(Modifier.height(15.dp))      // label -> reviewed row
            reviewed.forEach { row ->
                ReviewedRow(row = row, onClick = { onItemClick(row.id) })
                Spacer(Modifier.height(12.dp))
            }

            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun avatarColors(tone: Int): Pair<androidx.compose.ui.graphics.Color, androidx.compose.ui.graphics.Color> {
    val c = FieldWorkTheme.colors
    return when (tone % 3) {
        0 -> c.tileSky to c.onTileSky
        1 -> c.tileLilac to c.onTileLilac
        else -> c.tileMint to c.onTileMint
    }
}

@Composable
private fun QueueRow(
    row: ReviewQueueRowUi,
    onClick: () -> Unit,
    salient: Boolean = false,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = avatarColors(row.avatarTone)
    val barColor = c.accent
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .then(modifier)
            .padding(horizontal = 20.dp)
            .heightIn(min = 86.dp)
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
        color = if (salient) c.accent.copy(alpha = 0.04f).compositeOver(c.surface) else c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier
                .drawBehind {
                    if (salient) {
                        drawRect(
                            color = barColor,
                            size = androidx.compose.ui.geometry.Size(2.dp.toPx(), size.height)
                        )
                    }
                }
                .padding(horizontal = 17.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(bg),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = row.initials,
                    style = t.meta.copy(fontSize = 12.sp, fontWeight = FontWeight(600), color = fg)
                )
            }
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = row.name,
                        style = t.rowTitle.copy(color = c.ink),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = row.metaLine,
                        style = t.meta.copy(color = c.textMuted),
                        maxLines = 1
                    )
                }
                if (row.title.isNotBlank()) {
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = row.title,
                        style = t.meta.copy(color = c.textMuted),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Spacer(Modifier.width(8.dp))
            StatusChip(
                text = workLogStatusLabel(row.status),
                tone = workLogStatusTone(row.status)
            )
        }
    }
}

@Composable
private fun ReviewedRow(row: ReviewQueueRowUi, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = avatarColors(row.avatarTone)
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp)
            .heightIn(min = 80.dp)
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 17.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(bg),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = row.initials,
                    style = t.meta.copy(fontSize = 11.sp, fontWeight = FontWeight(600), color = fg)
                )
            }
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = row.name,
                        style = t.rowTitle.copy(color = c.ink),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = row.metaLine,
                        style = t.meta.copy(color = c.textMuted),
                        maxLines = 1
                    )
                }
                if (row.title.isNotBlank()) {
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = row.title,
                        style = t.meta.copy(color = c.textMuted),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
            Icon(
                imageVector = AppIcons.ChevronRight,
                contentDescription = null,
                tint = c.textFaint,
                modifier = Modifier.size(18.dp)
            )
        }
    }
}

@Composable
private fun InfoNote(text: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp),
        shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 17.dp, vertical = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(
                imageVector = AppIcons.InfoCircle,
                contentDescription = null,
                tint = c.navActive,
                modifier = Modifier.size(16.dp)
            )
            Text(
                text = text,
                style = t.body.copy(fontSize = 13.sp, lineHeight = 18.sp, color = c.textSecondary)
            )
        }
    }
}
