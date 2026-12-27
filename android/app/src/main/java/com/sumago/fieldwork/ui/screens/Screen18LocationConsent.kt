package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen18LocationConsent(
    onAllow: () -> Unit,
    onNotNow: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = sp.screenHorizontal)
    ) {
        Spacer(Modifier.height(64.dp))

        IconTile(
            icon = AppIcons.ShieldCheck,
            tone = PillTone.Blue,
            size = 56.dp,
            iconSize = 26.dp,
            cornerRadius = 18.dp
        )

        Spacer(Modifier.height(22.dp))

        Text(
            text = "Location while\nyou are on duty",
            style = MaterialTheme.typography.headlineLarge.copy(
                color = c.ink,
                fontSize = 31.sp,
                lineHeight = 37.sp
            )
        )

        Spacer(Modifier.height(14.dp))

        Text(
            text = "Field work records where you check in and keeps your location up to date while you are checked in, so your manager knows who is on site.",
            style = MaterialTheme.typography.bodyLarge.copy(color = c.textSecondary)
        )

        Spacer(Modifier.height(26.dp))

        GroupedCard(cornerRadius = 20.dp) {
            ConsentItemRow(
                icon = AppIcons.Clock,
                tone = PillTone.Blue,
                title = "Only between check-in and check-out",
                subtitle = "Sharing stops the moment you check out."
            )
            CardDivider()
            ConsentItemRow(
                icon = AppIcons.Users,
                tone = PillTone.Purple,
                title = "Only your manager and admin",
                subtitle = "Other employees never see your location."
            )
            CardDivider()
            ConsentItemRow(
                icon = AppIcons.Crosshair,
                tone = PillTone.Green,
                title = "Every 5 minutes, even in background",
                subtitle = "So the route of your day is complete."
            )
        }

        Spacer(Modifier.height(18.dp))

        Text(
            text = "You can turn tracking off any time from Settings. Check-in will then ask for permission again.",
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
        )

        Spacer(Modifier.weight(1f))

        PrimaryButton(text = "Allow location", onClick = onAllow)
        Spacer(Modifier.height(10.dp))
        SecondaryButton(text = "Not now", onClick = onNotNow)
        Spacer(Modifier.height(16.dp))
    }
}

@Composable
private fun ConsentItemRow(
    icon: ImageVector,
    tone: PillTone,
    title: String,
    subtitle: String
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 16.dp),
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
                )
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
    }
}
