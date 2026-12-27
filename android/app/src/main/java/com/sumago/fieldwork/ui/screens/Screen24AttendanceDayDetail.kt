package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen24AttendanceDayDetail(
    onBack: () -> Unit,
    onPhotosClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        BackTopBar(
            title = "Wed 23 Dec",
            onBack = onBack,
            trailing = { StatusPill(text = "Present", tone = PillTone.Green) }
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(6.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                DetailMetricRow("Check-in", "09:04 · Satpur MIDC · 38 m", "09:04")
                CardDivider()
                DetailMetricRow("Check-out", "18:16 · Satpur MIDC", "18:16")
                CardDivider()
                DetailMetricRow("Hours worked", "9h 12m of 9h 00m", "9h 12m")
                CardDivider()
                DetailMetricRow("Distance travelled", "4 places · 14.2 km", "14.2 km")
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(title = "Day timeline")
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                Column(modifier = Modifier.padding(horizontal = 18.dp, vertical = 18.dp)) {
                    DayTimelineItem("09:04 Check-in", "Selfie saved · inside 200 m", filled = true, dotColor = c.mapRoute, showLine = true)
                    DayTimelineItem("09:40 – 10:12 Site measurement", "Plan item · work log approved", filled = true, dotColor = c.mapRoute, showLine = true)
                    DayTimelineItem("12:05 – 13:10 Godown check", "Plan item · work log approved", filled = true, dotColor = c.mapRoute, showLine = true)
                    DayTimelineItem("16:20 – 17:05 Client walkthrough", "Logged but not linked to a plan item", filled = false, dotColor = c.amberFg, showLine = true)
                    DayTimelineItem("18:16 Check-out", "Location sharing stopped", filled = false, dotColor = c.mapRoute, showLine = true)
                }
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(
                title = "Photos",
                trailingText = "6",
                onTrailingClick = onPhotosClick
            )
            Spacer(Modifier.height(12.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = sp.screenHorizontal),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                PhotoTimeCard(c.blueBg, "09:42", Modifier.weight(1f))
                PhotoTimeCard(c.purpleBg, "12:10", Modifier.weight(1f))
                PhotoTimeCard(c.greenBg, "16:28", Modifier.weight(1f))
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(82.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = "+3",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.textSecondary,
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                    }
                }
            }

            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun DetailMetricRow(title: String, subtitle: String, value: String) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 15.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.SemiBold
                )
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        Text(
            text = value,
            style = MaterialTheme.typography.titleMedium.copy(
                color = c.ink,
                fontWeight = FontWeight.Bold
            )
        )
    }
}

@Composable
private fun DayTimelineItem(
    title: String,
    subtitle: String,
    filled: Boolean,
    dotColor: Color,
    showLine: Boolean
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(IntrinsicSize.Min)
    ) {
        Column(
            modifier = Modifier.width(20.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                modifier = Modifier
                    .padding(top = 5.dp)
                    .size(10.dp)
                    .clip(CircleShape)
                    .background(if (filled) dotColor else c.surface)
                    .then(
                        if (!filled) Modifier.border(2.5.dp, dotColor, CircleShape)
                        else Modifier
                    )
            )
            if (showLine) {
                Box(
                    modifier = Modifier
                        .width(2.dp)
                        .weight(1f)
                        .padding(top = 4.dp)
                        .background(c.border)
                )
            }
        }
        Spacer(Modifier.width(12.dp))
        Column(modifier = Modifier.padding(bottom = 18.dp)) {
            Text(
                text = title,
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
    }
}

@Composable
private fun PhotoTimeCard(bg: Color, time: String, modifier: Modifier = Modifier) {
    val c = FieldWorkTheme.colors
    Box(
        modifier = modifier
            .height(82.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(bg)
            .padding(8.dp)
    ) {
        Surface(
            modifier = Modifier.align(Alignment.BottomStart),
            shape = RoundedCornerShape(6.dp),
            color = c.cameraTop.copy(alpha = 0.85f)
        ) {
            Text(
                text = time,
                style = MaterialTheme.typography.labelSmall.copy(
                    color = c.cameraText,
                    fontSize = 10.sp
                ),
                modifier = Modifier.padding(horizontal = 6.dp, vertical = 2.dp)
            )
        }
    }
}
