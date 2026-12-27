package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.R
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import java.time.LocalDate

private data class WorkLogEntryItem(
    val id: String,
    val date: LocalDate
)

@Composable
fun Screen06WorkLogList(
    hasUnreadNotifications: Boolean,
    onNewWorkLog: () -> Unit,
    onReviewQueueClick: () -> Unit,
    onMeetingClick: () -> Unit,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    var segIdx by remember { mutableIntStateOf(0) }

    val today = remember { LocalDate.of(2026, 12, 26) }
    val allEntries = remember {
        listOf(
            WorkLogEntryItem("block_b", LocalDate.of(2026, 12, 26)),
            WorkLogEntryItem("godown", LocalDate.of(2026, 12, 26)),
            WorkLogEntryItem("walkthrough", LocalDate.of(2026, 12, 26))
        )
    }
    val filteredIds = remember(segIdx, allEntries) {
        when (segIdx) {
            0 -> allEntries.filter { it.date == today }
            1 -> allEntries.filter { !it.date.isBefore(today.minusDays(6)) && !it.date.isAfter(today) }
            else -> allEntries
        }.map { it.id }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
    ) {
        ScreenHeader(
            title = "Work log",
            subtitle = "Sat 26 Dec · ${filteredIds.size} ${if (filteredIds.size == 1) "entry" else "entries"}",
            showBell = true,
            showBellDot = hasUnreadNotifications,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Box(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            SegmentedControl(
                options = listOf("Today", "Week", "All"),
                selectedIndex = segIdx,
                onSelect = { segIdx = it }
            )
        }

        Spacer(Modifier.height(14.dp))

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            filteredIds.forEach { entryId ->
                when (entryId) {
                    "block_b" -> {
                        // Card 1: Approved
                        GroupedCard(
                cornerRadius = 20.dp,
                modifier = Modifier.clickable(onClick = onReviewQueueClick)
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(verticalAlignment = Alignment.Top) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = "Block B slab measurement",
                                style = MaterialTheme.typography.titleMedium.copy(
                                    color = c.ink,
                                    fontWeight = FontWeight.Bold
                                )
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                text = "09:40 – 10:12 · Satpur MIDC",
                                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                            )
                        }
                        StatusPill(text = "Approved", tone = PillTone.Green)
                    }

                    Spacer(Modifier.height(12.dp))

                    Text(
                        text = "Measured slab area on floor 2, checked shuttering levels with the site engineer. Two columns need re-alignment before the pour.",
                        style = MaterialTheme.typography.bodyMedium.copy(color = c.textSecondary)
                    )

                    Spacer(Modifier.height(14.dp))

                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(R.drawable.photo_site_1, R.drawable.photo_site_2, R.drawable.photo_site_3)
                            .forEach { resId ->
                                Image(
                                    painter = painterResource(id = resId),
                                    contentDescription = null,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier
                                        .size(64.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                )
                            }
                        Box(
                            modifier = Modifier
                                .size(64.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(c.surfaceVariant),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "+3",
                                style = MaterialTheme.typography.titleSmall.copy(
                                    color = c.textSecondary,
                                    fontWeight = FontWeight.SemiBold
                                )
                            )
                        }
                    }

                    Spacer(Modifier.height(14.dp))
                    CardDivider()
                    Spacer(Modifier.height(12.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Linked to plan · 0.6 h",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(
                                imageVector = AppIcons.Check,
                                contentDescription = null,
                                tint = c.greenFg,
                                modifier = Modifier.size(14.dp)
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                text = "Vaibhav approved 12:20",
                                style = MaterialTheme.typography.bodySmall.copy(
                                    color = c.greenFg,
                                    fontWeight = FontWeight.Medium
                                )
                            )
                        }
                    }
                }
            }
                    }

                    "godown" -> {
                        // Card 2: Submitted
                        GroupedCard(cornerRadius = 20.dp) {
                            Column(modifier = Modifier.padding(18.dp)) {
                                Row(verticalAlignment = Alignment.Top) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "Godown material check",
                                            style = MaterialTheme.typography.titleMedium.copy(
                                                color = c.ink,
                                                fontWeight = FontWeight.Bold
                                            )
                                        )
                                        Spacer(Modifier.height(3.dp))
                                        Text(
                                            text = "12:05 – 13:10 · Ambad Link Rd",
                                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                                        )
                                    }
                                    StatusPill(text = "Submitted", tone = PillTone.Blue)
                                }
                                Spacer(Modifier.height(12.dp))
                                Text(
                                    text = "40 cement bags and 12 steel bundles counted. Two torn bags replaced.",
                                    style = MaterialTheme.typography.bodyMedium.copy(color = c.textSecondary)
                                )
                            }
                        }
                    }

                    "walkthrough" -> {
                        // Card 3: Returned
                        GroupedCard(
                            cornerRadius = 20.dp,
                            borderColor = c.redBg,
                            modifier = Modifier.clickable(onClick = onMeetingClick)
                        ) {
                            Column(modifier = Modifier.padding(18.dp)) {
                                Row(verticalAlignment = Alignment.Top) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = "Client walkthrough",
                                            style = MaterialTheme.typography.titleMedium.copy(
                                                color = c.ink,
                                                fontWeight = FontWeight.Bold
                                            )
                                        )
                                        Spacer(Modifier.height(3.dp))
                                        Text(
                                            text = "16:20 – 17:05 · Gangapur Rd",
                                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                                        )
                                    }
                                    StatusPill(text = "Returned", tone = PillTone.Red)
                                }
                                Spacer(Modifier.height(12.dp))
                                Text(
                                    text = "\"Add the client's name and the two changes they asked for.\" Vaibhav, 17:32",
                                    style = MaterialTheme.typography.bodyMedium.copy(color = c.redFg)
                                )
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(6.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "New work log",
                leadingIcon = AppIcons.Plus,
                onClick = onNewWorkLog
            )
        }
    }
}
