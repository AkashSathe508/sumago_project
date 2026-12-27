package com.sumago.fieldwork.ui.screens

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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen04CheckOutHours(
    onBack: () -> Unit,
    onCheckOut: () -> Unit,
    onOutsideClick: () -> Unit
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
            title = "Check out",
            onBack = onBack,
            trailing = {
                StatusPill(
                    text = "On duty 9h 12m",
                    tone = PillTone.Green
                )
            }
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(6.dp))

            // Main Hours Card
            GroupedCard(cornerRadius = 22.dp) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 22.dp, horizontal = 20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = "Sat 26 Dec · Satpur MIDC",
                        style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "9h 12m",
                        style = MaterialTheme.typography.displayLarge.copy(
                            color = c.ink,
                            fontSize = 46.sp
                        )
                    )
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = "09:04 in · 18:16 out",
                        style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                    )
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        StatusPill(text = "3 logs submitted", tone = PillTone.Green)
                        StatusPill(text = "6 photos", tone = PillTone.Blue)
                    }
                }
            }

            Spacer(Modifier.height(16.dp))

            // Metrics Summary List
            GroupedCard(cornerRadius = 20.dp) {
                SummaryMetricRow(
                    title = "Distance travelled",
                    subtitle = "14.2 km across 4 places",
                    trailing = {
                        Text(
                            text = "14.2 km",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                )
                CardDivider()
                SummaryMetricRow(
                    title = "Plan completed",
                    subtitle = "2 of 3 items",
                    trailing = {
                        Text(
                            text = "67%",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                )
                CardDivider()
                SummaryMetricRow(
                    title = "Outside check-in",
                    subtitle = "Reason sent to manager",
                    onClick = onOutsideClick,
                    trailing = {
                        Box(
                            modifier = Modifier
                                .size(28.dp)
                                .clip(CircleShape)
                                .background(c.amberBg),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = "1",
                                style = MaterialTheme.typography.labelMedium.copy(
                                    color = c.amberFg,
                                    fontWeight = FontWeight.Bold
                                )
                            )
                        }
                    }
                )
                CardDivider()
                SummaryMetricRow(
                    title = "Photos with location",
                    subtitle = "Latest 17:52 · Block B",
                    trailing = {
                        Text(
                            text = "6",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                )
            }

            Spacer(Modifier.height(16.dp))

            // Warning Card
            GroupedCard(cornerRadius = 20.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    verticalAlignment = Alignment.Top
                ) {
                    IconTile(
                        icon = AppIcons.AlertTriangle,
                        tone = PillTone.Amber,
                        size = 40.dp
                    )
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "One plan item not logged",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(4.dp))
                        Text(
                            text = "Client walkthrough has no work log. Your manager can still approve the day.",
                            style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(16.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.Top
            ) {
                Icon(
                    imageVector = AppIcons.ShieldCheck,
                    contentDescription = null,
                    tint = c.textMuted,
                    modifier = Modifier
                        .padding(top = 2.dp)
                        .size(14.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = "Checking out stops location sharing immediately. You can still edit today's logs until midnight.",
                    style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                )
            }

            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Check out at 18:16",
                onClick = onCheckOut
            )
        }
    }
}

@Composable
private fun SummaryMetricRow(
    title: String,
    subtitle: String,
    onClick: (() -> Unit)? = null,
    trailing: @Composable () -> Unit
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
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
        trailing()
    }
}
