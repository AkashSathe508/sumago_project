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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.AvatarCircle
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen10TeamOnMap(
    onTeammateClick: () -> Unit
) {
    val c = FieldWorkTheme.colors

    Box(modifier = Modifier.fillMaxSize()) {
        StyledMapCanvas(
            modifier = Modifier.fillMaxSize(),
            showRoute = false,
            showWater = true
        ) {
            // Map labels
            Text(
                text = "Satpur MIDC",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier.padding(top = 195.dp, start = 28.dp)
            )
            Text(
                text = "Ambad",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 225.dp, end = 110.dp)
            )
            Text(
                text = "Nashik Rd",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier.padding(top = 385.dp, start = 60.dp)
            )
            Text(
                text = "Panchavati",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 560.dp, end = 86.dp)
            )

            // Search bar + filter button
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .shadow(4.dp, RoundedCornerShape(16.dp), ambientColor = c.shadow, spotColor = c.shadow),
                    shape = RoundedCornerShape(16.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = AppIcons.Search,
                            contentDescription = null,
                            tint = c.textMuted,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(10.dp))
                        Text(
                            text = "Find a teammate",
                            style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                        )
                    }
                }
                Surface(
                    modifier = Modifier
                        .size(48.dp)
                        .shadow(4.dp, RoundedCornerShape(16.dp), ambientColor = c.shadow, spotColor = c.shadow),
                    shape = RoundedCornerShape(16.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = AppIcons.Filter,
                            contentDescription = "Filter",
                            tint = c.ink,
                            modifier = Modifier.size(19.dp)
                        )
                    }
                }
            }

            // Teammate markers
            MapMemberMarker(
                initials = "RD",
                label = "Rohit · 2 min",
                tone = PillTone.Blue,
                selected = true,
                onClick = onTeammateClick,
                modifier = Modifier.padding(top = 212.dp, start = 58.dp)
            )
            MapMemberMarker(
                initials = "AP",
                label = "Aniket · 6 min",
                tone = PillTone.Purple,
                selected = false,
                onClick = onTeammateClick,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 258.dp, end = 80.dp)
            )
            MapMemberMarker(
                initials = "PJ",
                label = "Priya · 11 min",
                tone = PillTone.Green,
                selected = false,
                onClick = onTeammateClick,
                modifier = Modifier.padding(top = 340.dp, start = 104.dp)
            )
            MapMemberMarker(
                initials = "SB",
                label = "Sameer · 24 min",
                tone = PillTone.Amber,
                selected = false,
                onClick = onTeammateClick,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 388.dp, end = 48.dp)
            )
        }

        // Bottom Sheet
        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .shadow(16.dp, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), ambientColor = c.shadow, spotColor = c.shadow),
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            color = c.surface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp, vertical = 12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(38.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(c.sheetHandle)
                )
                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "Team on site",
                        style = MaterialTheme.typography.titleLarge.copy(color = c.ink)
                    )
                    Text(
                        text = "4 on duty · updated just now",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                }

                Spacer(Modifier.height(10.dp))

                TeamMemberRow(
                    initials = "RD",
                    avatarTone = PillTone.Blue,
                    name = "Rohit Deshmukh",
                    subtitle = "Satpur MIDC · checked in 09:12",
                    pillText = "2 min",
                    pillTone = PillTone.Green,
                    onClick = onTeammateClick
                )
                CardDivider()
                TeamMemberRow(
                    initials = "AP",
                    avatarTone = PillTone.Purple,
                    name = "Aniket Pawar",
                    subtitle = "Ambad godown · checked in 09:30",
                    pillText = "6 min",
                    pillTone = PillTone.Neutral,
                    outlinedPill = true,
                    onClick = onTeammateClick
                )
                CardDivider()
                TeamMemberRow(
                    initials = "PJ",
                    avatarTone = PillTone.Green,
                    name = "Priya Jadhav",
                    subtitle = "Nashik Rd · outside 340 m",
                    pillText = "11 min",
                    pillTone = PillTone.Amber,
                    onClick = onTeammateClick
                )
            }
        }
    }
}

@Composable
private fun MapMemberMarker(
    initials: String,
    label: String,
    tone: PillTone,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    Column(
        modifier = modifier.clickable(onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        AvatarCircle(
            initials = initials,
            tone = tone,
            size = if (selected) 40.dp else 32.dp,
            borderColor = if (selected) c.primary else null
        )
        Spacer(Modifier.height(4.dp))
        Surface(
            shape = RoundedCornerShape(8.dp),
            color = c.surface,
            border = BorderStroke(0.5.dp, c.border),
            modifier = Modifier.shadow(2.dp, RoundedCornerShape(8.dp), ambientColor = c.shadow, spotColor = c.shadow)
        ) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall.copy(
                    color = c.ink,
                    fontWeight = FontWeight.Bold,
                    fontSize = 11.sp
                ),
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 3.dp)
            )
        }
    }
}

@Composable
private fun TeamMemberRow(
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
            .padding(vertical = 12.dp),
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
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        StatusPill(text = pillText, tone = pillTone, outlined = outlinedPill)
    }
}
