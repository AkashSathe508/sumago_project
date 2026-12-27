package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AvatarCircle
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen26ReviewQueue(
    onAvatarClick: () -> Unit,
    onItemClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    var segIdx by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Review reports",
            subtitle = "4 waiting on you",
            showFilterInsteadOfBell = true,
            onAvatarClick = onAvatarClick
        )

        Column(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            SegmentedControl(
                options = listOf("Submitted 4", "Returned 1", "Approved 18"),
                selectedIndex = segIdx,
                onSelect = { segIdx = it }
            )

            Spacer(Modifier.height(16.dp))

            GroupedCard(cornerRadius = 20.dp) {
                ReviewRow("RD", PillTone.Blue, "Rohit Deshmukh", "Sat 26 Dec · 9h 12m · 3 logs", "New", PillTone.Blue, onClick = onItemClick)
                CardDivider()
                ReviewRow("AP", PillTone.Purple, "Aniket Pawar", "Sat 26 Dec · 8h 40m · 2 logs", "New", PillTone.Blue, onClick = onItemClick)
                CardDivider()
                ReviewRow("PJ", PillTone.Green, "Priya Jadhav", "Fri 25 Dec · 7h 55m · 2 logs · 1 out...", "Outside", PillTone.Amber, onClick = onItemClick)
                CardDivider()
                ReviewRow("SB", PillTone.Amber, "Sameer Bhosale", "Fri 25 Dec · 9h 05m · 4 logs", "Draft", PillTone.Neutral, outlinedPill = true, onClick = onItemClick)
            }
        }

        Spacer(Modifier.height(24.dp))

        SectionTitleRow(
            title = "Yesterday, still open",
            trailingPill = { StatusPill(text = "1 overdue", tone = PillTone.Red) }
        )
        Spacer(Modifier.height(10.dp))

        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 20.dp
        ) {
            ReviewRow("NS", PillTone.Neutral, "Nikhil Shinde", "Fri 25 Dec · returned 2 days ago", "Returned", PillTone.Red, onClick = onItemClick)
        }

        Spacer(Modifier.height(16.dp))

        Text(
            text = "Reports lock 3 days after the day ends.",
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
            modifier = Modifier.padding(horizontal = sp.screenHorizontal)
        )

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun ReviewRow(
    initials: String,
    avatarTone: PillTone,
    name: String,
    subtitle: String,
    pillText: String,
    pillTone: PillTone,
    outlinedPill: Boolean = false,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AvatarCircle(initials = initials, tone = avatarTone, size = 40.dp)
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = name,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.Bold
                )
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        Spacer(Modifier.width(8.dp))
        StatusPill(text = pillText, tone = pillTone, outlined = outlinedPill)
    }
}
