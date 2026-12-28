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

/** One leave request. UI model only; no leave table is exposed to the app. */
data class LeaveRequestRowUi(
    val id: String,
    val dateLabel: String,
    val meta: String,
    val status: String
)

/**
 * 25 Leave list, rebuilt against the light mockup at 1170x2532 / 3x.
 * Header with days left, lilac balance card, Your requests list, How it works rows,
 * and Apply for leave at 2316..2449 (44 dp).
 */
@Composable
fun Screen25LeaveList(
    onBack: () -> Unit,
    casualLeft: Int?,
    casualTotal: Int?,
    requests: List<LeaveRequestRowUi> = emptyList(),
    onApplyLeave: () -> Unit = {},
    avatarInitials: String = ""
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
                .padding(start = 16.dp, end = 20.dp, top = 3.dp),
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
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Leave",
                    style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink)
                )
                Text(
                    text = "${casualLeft ?: "—"} of ${casualTotal ?: "—"} days left",
                    style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(18.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.tileLilac
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 16.dp)) {
                    Text(
                        text = "CASUAL LEAVE BALANCE",
                        style = t.meta.copy(
                            fontSize = 10.sp,
                            letterSpacing = 0.08.em,
                            fontWeight = FontWeight(600),
                            color = c.onTileLilac
                        )
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text(
                            text = "${casualLeft ?: "—"}",
                            style = t.screenTitle.copy(fontSize = 30.sp, lineHeight = 34.sp, color = c.onTileLilac)
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = "days remaining · resets 1 Apr",
                            style = t.meta.copy(fontSize = 11.sp, color = c.onTileLilac),
                            modifier = Modifier.padding(bottom = 4.dp)
                        )
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
            Text(
                text = "Your requests",
                style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(10.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    if (requests.isEmpty()) {
                        Box(modifier = Modifier.padding(vertical = 22.dp)) {
                            Text(
                                text = "No leave requests yet",
                                style = t.rowTitle.copy(color = c.textMuted)
                            )
                        }
                    } else {
                        requests.forEachIndexed { idx, r ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(64.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(r.dateLabel, style = t.rowTitle.copy(color = c.ink))
                                    Spacer(Modifier.height(2.dp))
                                    Text(
                                        r.meta,
                                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                                        maxLines = 1
                                    )
                                }
                                StatusChip(
                                    text = r.status,
                                    tone = when (r.status) {
                                        "Approved" -> ChipTone.Mint
                                        "Rejected" -> ChipTone.Danger
                                        else -> ChipTone.Warning
                                    }
                                )
                            }
                            if (idx < requests.lastIndex) {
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

            Spacer(Modifier.height(20.dp))
            Text(
                text = "How it works",
                style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(10.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 6.dp)) {
                    HowRow(
                        icon = AppIcons.Bell,
                        title = "Manager approves in the web dashboard",
                        subtitle = "You get a push notification with the decision."
                    )
                    HowRow(
                        icon = AppIcons.Clock,
                        title = "Apply at least 2 days ahead",
                        subtitle = "Same-day leave needs a call to your manager."
                    )
                }
            }
            Spacer(Modifier.height(20.dp))
        }

        Box(modifier = Modifier.padding(horizontal = 20.dp, vertical = 16.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(44.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(onClick = onApplyLeave),
                shape = RoundedCornerShape(14.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(AppIcons.Plus, null, tint = c.onAccent, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Apply for leave",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.onAccent)
                    )
                }
            }
        }
    }
}

@Composable
private fun HowRow(icon: androidx.compose.ui.graphics.vector.ImageVector, title: String, subtitle: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(32.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(c.tileSky),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, null, tint = c.onTileSky, modifier = Modifier.size(16.dp))
        }
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = t.rowTitle.copy(color = c.ink))
            Spacer(Modifier.height(2.dp))
            Text(subtitle, style = t.meta.copy(fontSize = 11.sp, color = c.textMuted))
        }
    }
}
