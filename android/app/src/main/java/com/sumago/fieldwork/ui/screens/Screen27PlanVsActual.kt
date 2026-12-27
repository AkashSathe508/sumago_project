package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen27PlanVsActual(
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onReportClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    val bars = listOf(
        0.58f to 0.22f,
        0.72f to 0.26f,
        0.48f to 0.18f,
        0.82f to 0.28f,
        0.66f to 0.23f,
        0.42f to 0.15f,
        0.54f to 0.20f
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Plan vs actual",
            subtitle = "Sat 26 Dec · team of 4",
            showBell = true,
            showBellDot = true,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        // Hero Donut Card
        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 22.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier.size(116.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        val stroke = 10.dp.toPx()
                        val inset = stroke / 2f
                        drawArc(
                            color = c.heroArcTrack,
                            startAngle = 0f,
                            sweepAngle = 360f,
                            useCenter = false,
                            topLeft = Offset(inset, inset),
                            size = Size(size.width - stroke, size.height - stroke),
                            style = Stroke(width = stroke)
                        )
                        drawArc(
                            color = c.chartPlanned,
                            startAngle = -90f,
                            sweepAngle = 360f * 0.73f,
                            useCenter = false,
                            topLeft = Offset(inset, inset),
                            size = Size(size.width - stroke, size.height - stroke),
                            style = Stroke(width = stroke, cap = StrokeCap.Round)
                        )
                    }
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "73%",
                            style = MaterialTheme.typography.headlineSmall.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Text(
                            text = "done",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                }

                Spacer(Modifier.width(22.dp))

                Column(modifier = Modifier.weight(1f)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        MiniStat("Planned", "11")
                        MiniStat("Done", "8")
                        MiniStat("Missed", "3")
                    }
                    Spacer(Modifier.height(12.dp))
                    Text(
                        text = "Team average for today",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                }
            }
        }

        Spacer(Modifier.height(22.dp))

        SectionTitleRow(title = "By person", trailingText = "done / planned")
        Spacer(Modifier.height(10.dp))

        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 20.dp
        ) {
            PersonProgressRow("Rohit D.", 1.0f, c.barGreen, "3/3", "100%")
            CardDivider()
            PersonProgressRow("Aniket P.", 0.67f, c.barBlue, "2/3", "67%")
            CardDivider()
            PersonProgressRow("Priya J.", 1.0f, c.barGreen, "2/2", "100%")
            CardDivider()
            PersonProgressRow("Sameer B.", 0.33f, c.barAmber, "1/3", "33%")
        }

        Spacer(Modifier.height(22.dp))

        SectionTitleRow(
            title = "Last 7 days",
            trailingText = "Report",
            onTrailingClick = onReportClick
        )
        Spacer(Modifier.height(10.dp))

        GroupedCard(
            modifier = Modifier.padding(horizontal = sp.screenHorizontal),
            cornerRadius = 20.dp
        ) {
            Column(modifier = Modifier.padding(18.dp)) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(136.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.Bottom
                ) {
                    bars.forEach { (plannedFrac, doneFrac) ->
                        Column(
                            modifier = Modifier.weight(1f),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Bottom
                        ) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height((132 * plannedFrac).dp)
                                    .clip(RoundedCornerShape(topStart = 6.dp, topEnd = 6.dp))
                                    .background(c.chartPlanned)
                            )
                            Spacer(Modifier.height(4.dp))
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height((132 * doneFrac).dp)
                                    .clip(RoundedCornerShape(4.dp))
                                    .background(c.chartDone)
                            )
                        }
                    }
                }

                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(c.chartPlanned)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "Planned",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                    Spacer(Modifier.width(14.dp))
                    Box(
                        modifier = Modifier
                            .size(10.dp)
                            .clip(CircleShape)
                            .background(c.chartDone)
                    )
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = "Done",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                    Spacer(Modifier.weight(1f))
                    Text(
                        text = "Sun 20 – Sat 26",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                    )
                }
            }
        }

        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun MiniStat(label: String, value: String) {
    val c = FieldWorkTheme.colors
    Column {
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
        )
        Spacer(Modifier.height(2.dp))
        Text(
            text = value,
            style = MaterialTheme.typography.titleLarge.copy(
                color = c.ink,
                fontWeight = FontWeight.Bold,
                fontSize = 20.sp
            )
        )
    }
}

@Composable
private fun PersonProgressRow(
    name: String,
    fraction: Float,
    barColor: Color,
    count: String,
    pct: String
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = name,
            style = MaterialTheme.typography.titleSmall.copy(
                color = c.ink,
                fontWeight = FontWeight.SemiBold
            ),
            modifier = Modifier.width(86.dp)
        )
        Box(
            modifier = Modifier
                .weight(1f)
                .height(8.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(c.barTrack)
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth(fraction)
                    .height(8.dp)
                    .clip(RoundedCornerShape(4.dp))
                    .background(barColor)
            )
        }
        Spacer(Modifier.width(14.dp))
        Text(
            text = count,
            style = MaterialTheme.typography.titleSmall.copy(
                color = c.ink,
                fontWeight = FontWeight.Bold
            )
        )
        Spacer(Modifier.width(10.dp))
        Text(
            text = pct,
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
            modifier = Modifier.width(38.dp)
        )
    }
}
