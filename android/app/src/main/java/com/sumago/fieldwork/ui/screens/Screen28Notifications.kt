package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen28Notifications(
    unreadCount: Int,
    onMarkAllRead: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .verticalScroll(rememberScrollState())
    ) {
        ScreenHeader(
            title = "Notifications",
            subtitle = "$unreadCount unread",
            rightTextAction = "Mark all read",
            rightTextEnabled = unreadCount > 0,
            onRightTextClick = onMarkAllRead
        )

        Column(modifier = Modifier.padding(horizontal = sp.screenHorizontal)) {
            GroupHeader("TODAY")
            Spacer(Modifier.height(10.dp))

            GroupedCard(cornerRadius = 20.dp) {
                NotificationRow(
                    icon = AppIcons.ReturnArrow,
                    tone = PillTone.Red,
                    title = "Report returned",
                    body = "Vaibhav returned your 26 Dec report. \"Link the client visit to a plan item.\"",
                    time = "12:20",
                    timeBelow = true,
                    isUnread = unreadCount > 0
                )
                CardDivider()
                NotificationRow(
                    icon = AppIcons.Clock,
                    tone = PillTone.Amber,
                    title = "You have not checked in",
                    body = "Shift started at 09:00. Check in to start tracking.",
                    time = "09:15",
                    timeBelow = true,
                    isUnread = unreadCount > 1
                )
                CardDivider()
                NotificationRow(
                    icon = AppIcons.Flag,
                    tone = PillTone.Blue,
                    title = "New plan item added",
                    body = "Vaibhav added \"Client walkthrough\" at 16:00, Gangapur Rd.",
                    time = "08:50",
                    timeBelow = true,
                    isUnread = false
                )
            }

            Spacer(Modifier.height(22.dp))

            GroupHeader("EARLIER")
            Spacer(Modifier.height(10.dp))

            GroupedCard(cornerRadius = 20.dp) {
                NotificationRow(
                    icon = AppIcons.Check,
                    tone = PillTone.Green,
                    title = "Leave approved",
                    body = "Mon 28 Dec · casual",
                    time = "Wed",
                    timeBelow = false
                )
                CardDivider()
                NotificationRow(
                    icon = AppIcons.Check,
                    tone = PillTone.Green,
                    title = "Work log approved",
                    body = "Block B slab measurement",
                    time = "Wed",
                    timeBelow = false
                )
                CardDivider()
                NotificationRow(
                    icon = AppIcons.ShieldCheck,
                    tone = PillTone.Neutral,
                    title = "Location permission needed",
                    body = "Android asked to keep tracking in backgr...",
                    time = "Tue",
                    timeBelow = false
                )
            }

            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun GroupHeader(label: String) {
    Text(
        text = label,
        style = MaterialTheme.typography.labelSmall.copy(
            color = FieldWorkTheme.colors.textMuted,
            fontWeight = FontWeight.Bold,
            letterSpacing = 0.8.sp
        )
    )
}

@Composable
private fun NotificationRow(
    icon: ImageVector,
    tone: PillTone,
    title: String,
    body: String,
    time: String,
    timeBelow: Boolean,
    isUnread: Boolean = false
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = if (timeBelow) Alignment.Top else Alignment.CenterVertically
    ) {
        IconTile(icon = icon, tone = tone, size = 40.dp)
        Spacer(Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = if (isUnread) c.ink else c.textSecondary,
                    fontWeight = if (isUnread) FontWeight.Bold else FontWeight.SemiBold
                )
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = body,
                style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted),
                maxLines = if (timeBelow) 3 else 1,
                overflow = TextOverflow.Ellipsis
            )
            if (timeBelow) {
                Spacer(Modifier.height(6.dp))
                Text(
                    text = time,
                    style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                )
            }
        }
        if (!timeBelow) {
            Spacer(Modifier.width(10.dp))
            Text(
                text = time,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
    }
}
