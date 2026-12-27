package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen29OfflineQueue(
    onBack: () -> Unit,
    onRetryUpload: () -> Unit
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
            title = "Pending uploads",
            onBack = onBack,
            trailing = { StatusPill(text = "Offline", tone = PillTone.Amber) }
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(6.dp))

            // Amber Banner
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = sp.screenHorizontal),
                shape = RoundedCornerShape(20.dp),
                color = c.amberBg.copy(alpha = if (c.isDark) 0.55f else 0.72f),
                border = BorderStroke(1.dp, c.amberBg)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconTile(icon = AppIcons.WifiOff, tone = PillTone.Amber, size = 44.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "No network at this site",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.amberFg,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(3.dp))
                        Text(
                            text = "Saved on your phone. Uploads start automatically when you are back online.",
                            style = MaterialTheme.typography.bodySmall.copy(
                                color = c.amberFg.copy(alpha = 0.85f)
                            )
                        )
                    }
                }
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(
                title = "Waiting to upload",
                trailingText = "3 items · 2.4 MB"
            )
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                QueueRow(AppIcons.Clipboard, PillTone.Blue, "Work log · Godown material...", "12:05 · 1 photo · saved 6 min ago")
                CardDivider()
                QueueRow(AppIcons.Image, PillTone.Purple, "Photo · Block B floor 2", "11:18 · 1.2 MB · GPS saved")
                CardDivider()
                QueueRow(AppIcons.Crosshair, PillTone.Neutral, "Location points · 4 points", "10:40 – 11:05 · 5 min interval")
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(title = "Already saved on phone")
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                SyncMetaRow("Last successful sync", "Today at 10:12", "2h 40m ago")
                CardDivider()
                SyncMetaRow("Storage used by queue", "18.6 MB of 200 MB", "9%")
            }

            Spacer(Modifier.height(16.dp))

            Text(
                text = "Check-in and check-out always need a network connection, so they are never queued.",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )

            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Try uploading now",
                leadingIcon = AppIcons.Refresh,
                onClick = onRetryUpload
            )
        }
    }
}

@Composable
private fun QueueRow(
    icon: ImageVector,
    tone: PillTone,
    title: String,
    subtitle: String
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconTile(icon = icon, tone = tone, size = 40.dp)
        Spacer(Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.Bold
                ),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        Spacer(Modifier.width(8.dp))
        StatusPill(text = "Queued", tone = PillTone.Neutral, outlined = true)
    }
}

@Composable
private fun SyncMetaRow(title: String, subtitle: String, value: String) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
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
        Text(
            text = value,
            style = MaterialTheme.typography.bodyMedium.copy(
                color = c.textSecondary,
                fontWeight = FontWeight.Medium
            )
        )
    }
}
