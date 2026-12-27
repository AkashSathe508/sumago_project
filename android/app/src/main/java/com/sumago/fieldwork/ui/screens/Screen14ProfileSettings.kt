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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.AvatarCircle
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen14ProfileSettings(
    onBellClick: () -> Unit,
    onTrackingPrivacyClick: () -> Unit,
    onPendingUploadsClick: () -> Unit,
    onNotificationsClick: () -> Unit,
    onChangePasswordClick: () -> Unit,
    onSignOutClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    var langIdx by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Profile",
            subtitle = "",
            showBell = true,
            showBellDot = true,
            showAvatar = false,
            onBellClick = onBellClick
        )

        // Profile Identity
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal),
            verticalAlignment = Alignment.CenterVertically
        ) {
            AvatarCircle(initials = "SK", tone = PillTone.Blue, size = 62.dp)
            Spacer(Modifier.width(16.dp))
            Column {
                Text(
                    text = "Sneha Kulkarni",
                    style = MaterialTheme.typography.headlineSmall.copy(color = c.ink)
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = "Field engineer · Satpur MIDC",
                    style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                )
                Text(
                    text = "+91 98220 41763",
                    style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
                )
            }
        }

        Spacer(Modifier.height(22.dp))

        Column(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            FieldLabel("Language")
            Spacer(Modifier.height(8.dp))
            SegmentedControl(
                options = listOf("English", "मराठी"),
                selectedIndex = langIdx,
                onSelect = { langIdx = it }
            )

            Spacer(Modifier.height(18.dp))

            GroupedCard(cornerRadius = 20.dp) {
                SettingsRow(
                    icon = AppIcons.ShieldCheck,
                    tone = PillTone.Blue,
                    title = "Tracking and privacy",
                    subtitle = "Share location between check-in and che...",
                    onClick = onTrackingPrivacyClick
                )
                CardDivider()
                SettingsRow(
                    icon = AppIcons.Upload,
                    tone = PillTone.Amber,
                    title = "Pending uploads",
                    subtitle = "3 items waiting for network",
                    onClick = onPendingUploadsClick
                )
                CardDivider()
                SettingsRow(
                    icon = AppIcons.Bell,
                    tone = PillTone.Purple,
                    title = "Notifications",
                    subtitle = "Check-in reminder, review results",
                    onClick = onNotificationsClick
                )
                CardDivider()
                SettingsRow(
                    icon = AppIcons.Lock,
                    tone = PillTone.Neutral,
                    title = "Change password",
                    subtitle = "Last changed 4 Oct",
                    onClick = onChangePasswordClick
                )
            }

            Spacer(Modifier.height(16.dp))

            GroupedCard(cornerRadius = 20.dp) {
                SettingsRow(
                    icon = AppIcons.Phone,
                    tone = PillTone.Neutral,
                    title = "Help and support",
                    subtitle = "Contact your manager or admin",
                    onClick = {}
                )
                CardDivider()
                SettingsRow(
                    icon = AppIcons.Globe,
                    tone = PillTone.Neutral,
                    title = "About",
                    subtitle = "Version 1.0.4 · Module 1",
                    onClick = {}
                )
            }

            Spacer(Modifier.height(18.dp))

            SecondaryButton(
                text = "Sign out",
                leadingIcon = AppIcons.LogOut,
                textColor = c.redFg,
                onClick = onSignOutClick
            )

            Spacer(Modifier.height(22.dp))
        }
    }
}

@Composable
private fun SettingsRow(
    icon: ImageVector,
    tone: PillTone,
    title: String,
    subtitle: String,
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
        IconTile(icon = icon, tone = tone, size = 40.dp)
        Spacer(Modifier.width(14.dp))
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
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
        Spacer(Modifier.width(8.dp))
        Icon(
            imageVector = AppIcons.ChevronRight,
            contentDescription = null,
            tint = c.textMuted,
            modifier = Modifier.size(18.dp)
        )
    }
}
