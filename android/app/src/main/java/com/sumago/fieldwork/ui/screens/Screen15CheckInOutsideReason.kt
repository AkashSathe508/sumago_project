package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun Screen15CheckInOutsideReason(
    onConfirmOutside: () -> Unit,
    onCancel: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val reasons = listOf("Client meeting", "Traffic delay", "Material pickup", "Other")
    var selectedReason by remember { mutableIntStateOf(0) }

    Box(modifier = Modifier.fillMaxSize()) {
        StyledMapCanvas(
            modifier = Modifier.fillMaxSize(),
            showRoute = true,
            showWater = false,
            showDimOverlay = true
        ) {
            Text(
                text = "Gangapur Rd",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier.padding(top = 290.dp, start = 40.dp)
            )
            // User marker
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 152.dp, end = 92.dp)
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(c.blueBg)
                    .border(3.dp, c.primary, CircleShape)
            )
            // Site marker
            Box(
                modifier = Modifier
                    .padding(top = 335.dp, start = 72.dp)
                    .size(28.dp)
                    .clip(CircleShape)
                    .background(c.greenBg)
                    .border(3.dp, c.white, CircleShape)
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
                        icon = AppIcons.AlertTriangle,
                        tone = PillTone.Amber,
                        size = 48.dp,
                        iconSize = 22.dp,
                        cornerRadius = 24.dp
                    )
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "You're 312 m from site",
                            style = MaterialTheme.typography.headlineSmall.copy(color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "Outside the 200 m limit. Check-in needs a reason.",
                            style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                        )
                    }
                }

                Spacer(Modifier.height(20.dp))

                Text(
                    text = "Why are you checking in away from the site?",
                    style = MaterialTheme.typography.titleSmall.copy(
                        color = c.ink,
                        fontWeight = FontWeight.Bold
                    )
                )

                Spacer(Modifier.height(12.dp))

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    reasons.forEachIndexed { idx, label ->
                        val selected = idx == selectedReason
                        Surface(
                            modifier = Modifier.clickable { selectedReason = idx },
                            shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
                            color = if (selected) c.blueBg else c.surface,
                            border = if (selected) null else BorderStroke(1.dp, c.border)
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelMedium.copy(
                                    color = if (selected) c.blueFg else c.ink,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                                ),
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                            )
                        }
                    }
                }

                Spacer(Modifier.height(16.dp))

                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Text(
                        text = "Client asked to meet at the Gangapur Rd office before the site visit. Reaching site by 10:30.",
                        style = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                        modifier = Modifier.padding(16.dp)
                    )
                }

                Spacer(Modifier.height(10.dp))

                Text(
                    text = "Your manager sees this reason with your check-in.",
                    style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                )

                Spacer(Modifier.height(18.dp))

                PrimaryButton(text = "Check in as outside", onClick = onConfirmOutside)
                Spacer(Modifier.height(10.dp))
                SecondaryButton(text = "Cancel", onClick = onCancel)
                Spacer(Modifier.height(4.dp))
            }
        }
    }
}
