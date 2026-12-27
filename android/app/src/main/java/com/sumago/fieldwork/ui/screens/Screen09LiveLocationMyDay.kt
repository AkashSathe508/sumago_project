package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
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
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen09LiveLocationMyDay(
    onBack: () -> Unit
) {
    val c = FieldWorkTheme.colors

    Box(modifier = Modifier.fillMaxSize()) {
        StyledMapCanvas(
            modifier = Modifier.fillMaxSize(),
            showRoute = true,
            showWater = true
        ) {
            // Map label
            Text(
                text = "Ambad",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 240.dp, end = 98.dp)
            )

            // Current position marker
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 268.dp, end = 66.dp)
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(c.mapRoute.copy(alpha = 0.2f)),
                contentAlignment = Alignment.Center
            ) {
                Box(
                    modifier = Modifier
                        .size(16.dp)
                        .clip(CircleShape)
                        .background(c.white)
                        .border(3.dp, c.mapRoute, CircleShape)
                )
            }

            // Floating Top Controls
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Surface(
                    modifier = Modifier
                        .size(40.dp)
                        .shadow(4.dp, RoundedCornerShape(12.dp), ambientColor = c.shadow, spotColor = c.shadow)
                        .clickable(onClick = onBack),
                    shape = RoundedCornerShape(12.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = AppIcons.ChevronLeft,
                            contentDescription = "Back",
                            tint = c.ink,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                }

                Surface(
                    modifier = Modifier.shadow(4.dp, RoundedCornerShape(999.dp), ambientColor = c.shadow, spotColor = c.shadow),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(7.dp)
                                .clip(CircleShape)
                                .background(c.greenFg)
                        )
                        Spacer(Modifier.width(7.dp))
                        Text(
                            text = "Tracking on · 2 min ago",
                            style = MaterialTheme.typography.labelMedium.copy(color = c.greenFg)
                        )
                    }
                }
            }
        }

        // Bottom sheet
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
                    .navigationBarsPadding()
                    .padding(horizontal = 22.dp, vertical = 12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(38.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(c.sheetHandle)
                )
                Spacer(Modifier.height(16.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = "My day so far",
                        style = MaterialTheme.typography.titleLarge.copy(color = c.ink)
                    )
                    Text(
                        text = "09:04 – now",
                        style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                    )
                }

                Spacer(Modifier.height(14.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(28.dp)
                ) {
                    RouteStat("Distance", "4.2 km")
                    RouteStat("Places", "2")
                    RouteStat("Next point", "3 min")
                }

                Spacer(Modifier.height(16.dp))
                CardDivider()
                Spacer(Modifier.height(16.dp))

                TimelineStop(
                    title = "09:04 Satpur MIDC",
                    subtitle = "Check-in · 1h 20m",
                    showLineBelow = true
                )
                TimelineStop(
                    title = "10:48 Ambad Link Rd",
                    subtitle = "1.8 km · currently here",
                    showLineBelow = true
                )

                Spacer(Modifier.height(10.dp))
            }
        }
    }
}

@Composable
private fun RouteStat(label: String, value: String) {
    val c = FieldWorkTheme.colors
    Column {
        Text(
            text = label,
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
        )
        Spacer(Modifier.height(3.dp))
        Text(
            text = value,
            style = MaterialTheme.typography.titleLarge.copy(
                color = c.ink,
                fontWeight = FontWeight.Bold
            )
        )
    }
}

@Composable
private fun TimelineStop(title: String, subtitle: String, showLineBelow: Boolean) {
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
                    .background(c.mapRoute)
            )
            if (showLineBelow) {
                Box(
                    modifier = Modifier
                        .width(2.dp)
                        .weight(1f)
                        .padding(top = 4.dp)
                        .background(c.border)
                )
            }
        }
        Spacer(Modifier.width(10.dp))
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
