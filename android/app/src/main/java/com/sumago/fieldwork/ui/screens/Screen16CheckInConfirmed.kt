package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen16CheckInConfirmed(
    onStartDay: () -> Unit,
    onReviewPlan: () -> Unit
) {
    val c = FieldWorkTheme.colors

    Box(modifier = Modifier.fillMaxSize()) {
        StyledMapCanvas(
            modifier = Modifier.fillMaxSize(),
            showRoute = false,
            showWater = false,
            showDimOverlay = true
        ) {
            Text(
                text = "Satpur MIDC Rd",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier.padding(top = 290.dp, start = 110.dp)
            )
            Box(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 236.dp)
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(c.greenBg)
                    .border(3.dp, c.primary, CircleShape)
            )
        }

        // Bottom Sheet
        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .shadow(20.dp, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), ambientColor = c.shadow, spotColor = c.shadow),
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            color = c.surface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 22.dp, vertical = 14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(38.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(c.sheetHandle)
                )
                Spacer(Modifier.height(18.dp))

                Row(verticalAlignment = Alignment.CenterVertically) {
                    IconTile(
                        icon = AppIcons.Check,
                        tone = PillTone.Green,
                        size = 48.dp,
                        iconSize = 22.dp,
                        cornerRadius = 24.dp
                    )
                    Spacer(Modifier.width(14.dp))
                    Column {
                        Text(
                            text = "Checked in at 09:04",
                            style = MaterialTheme.typography.headlineSmall.copy(color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "Sat 26 Dec · Satpur MIDC, Plot 14",
                            style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                        )
                    }
                }

                Spacer(Modifier.height(20.dp))

                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(18.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Column {
                        ConfirmedRow(
                            title = "Distance from site",
                            subtitle = "38 m of 200 m allowed",
                            trailing = { StatusPill(text = "Inside", tone = PillTone.Green) }
                        )
                        CardDivider()
                        ConfirmedRow(
                            title = "Selfie and location saved",
                            subtitle = "18.5089, 73.9260 · ±4 m",
                            trailing = {
                                Icon(
                                    imageVector = AppIcons.CheckCircle,
                                    contentDescription = null,
                                    tint = c.ink,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        )
                        CardDivider()
                        ConfirmedRow(
                            title = "Location sharing",
                            subtitle = "On, every 5 min until check-out",
                            trailing = { StatusPill(text = "On", tone = PillTone.Blue) }
                        )
                    }
                }

                Spacer(Modifier.height(20.dp))

                PrimaryButton(text = "Start the day", onClick = onStartDay)
                Spacer(Modifier.height(10.dp))
                SecondaryButton(text = "Review today's plan", onClick = onReviewPlan)
                Spacer(Modifier.height(4.dp))
            }
        }
    }
}

@Composable
private fun ConfirmedRow(
    title: String,
    subtitle: String,
    trailing: @Composable () -> Unit
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 14.dp),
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
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        trailing()
    }
}
