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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.components.workLogStatusTone
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/** One work log inside a manager review. UI model only. */
data class ReviewLogUi(
    val id: String,
    val title: String,
    val timeRange: String,
    val body: String,
    val photoCount: Int
)

/**
 * 11 Manager review, rebuilt against 11-manager-review-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   top bar            189..302   h 114 = 38 dp (back circle, title + submission line, status pill)
 *   bar -> person card 378..628   h 251 = 84 dp
 *   card -> plan card  726..1142  h 417 = 139 dp (two rows with a divider)
 *   plan -> WORK LOGS  1199..1228
 *   label -> log card  1266..1820 h 555 = 185 dp
 *   log card -> COMMENT 1934..1958
 *   comment box        1992..2219 h 228 = 76 dp
 *   action row         2286..2449 h 168 = 56 dp, right-aligned pair (Return half, Approve half)
 */
@Composable
fun Screen11ManagerReview(
    onBack: () -> Unit,
    onReturn: (String) -> Unit,
    onApprove: (String) -> Unit,
    personName: String? = null,
    workDateLabel: String? = null,
    personRole: String? = null,
    personSite: String? = null,
    hoursLabel: String? = null,
    timeRange: String? = null,
    status: String = "Submitted",
    submissionIndex: Int = 0,
    submissionTotal: Int = 0,
    planDone: Int = 0,
    planTotal: Int = 0,
    workLogCount: Int = 0,
    photoCount: Int = 0,
    logs: List<ReviewLogUi> = emptyList(),
    reviewNote: String? = null,
    reviewedAtLabel: String? = null
) {
    val noteKey = logs.firstOrNull()?.id ?: "$personName|$workDateLabel|$submissionIndex"
    val noteState = androidx.compose.runtime.remember(noteKey) { androidx.compose.runtime.mutableStateOf("") }
    val returnErrorState = androidx.compose.runtime.remember(noteKey) { androidx.compose.runtime.mutableStateOf(false) }
    val note = noteState.value
    val reviewed = status.equals("Approved", true) || status.equals("Returned", true)
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val initials = (personName ?: "")
        .trim()
        .split(" ")
        .filter { it.isNotBlank() }
        .take(2)
        .map { it.first().uppercaseChar() }
        .joinToString("")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .imePadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(c.background)
                .padding(start = 16.dp, end = 20.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(c.surface)
                    .border(1.dp, c.border, CircleShape)
                    .clickable(onClick = onBack),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = AppIcons.ChevronLeft,
                    contentDescription = "Back",
                    tint = c.ink,
                    modifier = Modifier.size(18.dp)
                )
            }
            Spacer(Modifier.width(14.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = personName ?: "Review",
                    style = t.cardTitle.copy(fontSize = 20.sp, fontWeight = FontWeight(700), color = c.ink),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Text(
                    text = listOfNotNull(workDateLabel, "Submission $submissionIndex of $submissionTotal").joinToString(" · "),
                    style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                )
            }
            StatusChip(text = status, tone = workLogStatusTone(status))
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(25.dp))      // bar -> person card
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
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(44.dp)
                            .clip(CircleShape)
                            .background(c.tileSky),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = initials.ifBlank { "—" },
                            style = t.meta.copy(fontSize = 12.sp, fontWeight = FontWeight(600), color = c.onTileSky)
                        )
                    }
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = personName ?: "Not assigned",
                            style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = listOfNotNull(personRole, personSite).joinToString(" · "),
                            style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                        )
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            text = hoursLabel ?: "-",
                            style = t.rowTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = timeRange ?: "—",
                            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                        )
                    }
                }
            }


            Spacer(Modifier.height(20.dp))      // plan card -> WORK LOGS
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "WORK LOGS",
                    style = t.meta.copy(
                        fontSize = 10.sp,
                        letterSpacing = 0.08.em,
                        fontWeight = FontWeight(600),
                        color = c.textMuted
                    ),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = workLogCount.toString(),
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }

            Spacer(Modifier.height(13.dp))      // label -> first log
            if (logs.isEmpty()) {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(8.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(modifier = Modifier.padding(horizontal = 17.dp, vertical = 22.dp)) {
                        Text(
                            text = "No work logs in this submission",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    }
                }
            } else {
                logs.forEachIndexed { idx, log ->
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 20.dp),
                        shape = RoundedCornerShape(8.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.border)
                    ) {
                        Column(modifier = Modifier.padding(horizontal = 17.dp, vertical = 15.dp)) {
                            if (log.title.isNotBlank()) {
                                Text(
                                    text = log.title,
                                    style = t.cardTitle.copy(color = c.ink),
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Spacer(Modifier.height(10.dp))
                            }
                            if (log.body.isNotBlank()) {
                                Text(
                                    text = log.body,
                                    style = t.body.copy(fontSize = 14.sp, lineHeight = 20.sp, color = c.textSecondary)
                                )
                            }
                            if (log.timeRange.isNotBlank()) {
                                Spacer(Modifier.height(10.dp))
                                Text(
                                    text = log.timeRange,
                                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                                )
                                Spacer(Modifier.height(6.dp))
                            }
                            if (log.photoCount > 0) {
                                Spacer(Modifier.height(12.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                                    repeat(if (log.photoCount > 3) 3 else log.photoCount) {
                                        Box(
                                            modifier = Modifier
                                                .size(58.dp)
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(c.surfaceVariant)
                                        )
                                    }
                                    if (log.photoCount > 3) {
                                        Box(
                                            modifier = Modifier
                                                .size(58.dp)
                                                .clip(RoundedCornerShape(8.dp))
                                                .background(c.surface)
                                                .border(1.dp, c.border, RoundedCornerShape(8.dp)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = "+${log.photoCount - 3}",
                                                style = t.rowTitle.copy(color = c.textMuted)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                    if (idx < logs.lastIndex) Spacer(Modifier.height(12.dp))
                }
            }

            if (!reviewed) {
            Spacer(Modifier.height(22.dp))      // logs -> COMMENT
            Text(
                text = "COMMENT",
                style = t.meta.copy(
                    fontSize = 10.sp,
                    letterSpacing = 0.08.em,
                    fontWeight = FontWeight(600),
                    color = c.textMuted
                ),
                modifier = Modifier.padding(horizontal = 20.dp)
            )

            Spacer(Modifier.height(12.dp))      // label -> comment box
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(76.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)) {
                    if (note.isEmpty()) {
                        Text(
                            text = "Add a note for ${personName ?: "this employee"}",
                            style = t.body.copy(fontSize = 14.sp, color = c.textFaint)
                        )
                    }
                    androidx.compose.foundation.text.BasicTextField(
                        value = note,
                        onValueChange = {
                            noteState.value = it
                            if (returnErrorState.value && it.isNotBlank()) returnErrorState.value = false
                        },
                        textStyle = t.body.copy(fontSize = 14.sp, color = c.ink),
                        cursorBrush = androidx.compose.ui.graphics.SolidColor(c.accent),
                        modifier = Modifier.fillMaxSize()
                    )
                }
            }
            if (returnErrorState.value) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = "Add a note explaining what needs changing before returning.",
                    style = t.meta.copy(fontSize = 11.sp, color = c.dangerText),
                    modifier = Modifier.padding(horizontal = 20.dp)
                )
            }

            Spacer(Modifier.height(24.dp))
            }
        }

        if (reviewed) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 28.dp)
            ) {
                Text(
                    text = if (status.equals("Returned", true)) "Returned by the manager" else "Approved by the manager",
                    style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.ink)
                )
                if (!reviewNote.isNullOrBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = reviewNote,
                        style = t.body.copy(fontSize = 14.sp, color = c.textSecondary)
                    )
                }
                if (!reviewedAtLabel.isNullOrBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = reviewedAtLabel,
                        style = t.meta.copy(fontSize = 12.sp, color = c.textMuted)
                    )
                }
            }
        } else {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .height(54.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable {
                        if (note.isBlank()) {
                            returnErrorState.value = true
                        } else {
                            onReturn(note.trim())
                        }
                    },
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = AppIcons.ReturnArrow,
                        contentDescription = null,
                        tint = c.ink,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Return",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.ink)
                    )
                }
            }
            Surface(
                modifier = Modifier
                    .weight(1f)
                    .height(54.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable { onApprove(note.trim()) },
                shape = RoundedCornerShape(16.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = AppIcons.Check,
                        contentDescription = null,
                        tint = c.onAccent,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Approve",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.onAccent)
                    )
                }
            }
        }
        }

        Spacer(Modifier.height(12.dp))
    }
}
