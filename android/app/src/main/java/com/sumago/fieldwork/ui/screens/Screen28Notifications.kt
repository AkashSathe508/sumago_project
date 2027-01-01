package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/** One notification line. UI model only; no notifications table is exposed to the app. */
data class NotificationRowUi(
    val id: String,
    val title: String,
    val body: String,
    val time: String,
    val tone: Int = 0,   // 0 mint, 1 warning, 2 sky, 3 neutral
    val unread: Boolean = false
)

/**
 * 28 Notifications, rebuilt against the light mockup at 1170x2532 / 3x.
 * Header with unread count and Mark all read, TODAY section of cards, EARLIER section of rows,
 * no bottom bar CTA in the mockup.
 */
@Composable
fun Screen28Notifications(
    unreadCount: Int,
    onBack: () -> Unit,
    onMarkAllRead: () -> Unit = {},
    avatarInitials: String = "",
    today: List<NotificationRowUi> = emptyList(),
    earlier: List<NotificationRowUi> = emptyList()
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        com.sumago.fieldwork.ui.components.BackTopBar(
            title = "Notifications",
            subtitle = if (unreadCount == 0) "All read" else "$unreadCount unread",
            onBack = onBack,
            trailing = {
                val enabled = unreadCount > 0
                Box(
                    modifier = Modifier
                        .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(enabled = enabled, onClick = onMarkAllRead)
                        .padding(horizontal = 8.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Mark all read",
                        style = t.chip.copy(color = if (enabled) c.accent else c.textFaint)
                    )
                }
            }
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(16.dp))
            SectionLabel("TODAY")
            Spacer(Modifier.height(10.dp))
            if (today.isEmpty()) {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(modifier = Modifier.padding(horizontal = 17.dp, vertical = 22.dp)) {
                        Text(
                            text = "Nothing new today",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    }
                }
            } else {
                today.forEach { row ->
                    NotificationCard(row)
                    Spacer(Modifier.height(12.dp))
                }
            }

            Spacer(Modifier.height(12.dp))
            SectionLabel("EARLIER")
            Spacer(Modifier.height(10.dp))
            if (earlier.isEmpty()) {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(modifier = Modifier.padding(horizontal = 17.dp, vertical = 22.dp)) {
                        Text(
                            text = "No earlier notifications",
                            style = t.rowTitle.copy(color = c.textMuted)
                        )
                    }
                }
            } else {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Column(modifier = Modifier.padding(horizontal = 17.dp)) {
                        earlier.forEachIndexed { idx, row ->
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .heightIn(min = 64.dp)
                                    .padding(vertical = 10.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                ToneTile(row.tone, AppIcons.Check)
                                Spacer(Modifier.width(13.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                        if (row.unread) {
                                            Box(
                                                modifier = Modifier
                                                    .size(7.dp)
                                                    .clip(RoundedCornerShape(50))
                                                    .background(c.accent)
                                            )
                                            Spacer(Modifier.width(7.dp))
                                        }
                                        Text(
                                            text = row.title,
                                            style = t.rowTitle.copy(
                                                color = if (row.unread) c.ink else c.textSecondary
                                            ),
                                            maxLines = 1,
                                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                                        )
                                    }
                                    Spacer(Modifier.height(2.dp))
                                    Text(
                                        text = row.body,
                                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                                        maxLines = 1,
                                        overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                                    )
                                }
                                Spacer(Modifier.width(8.dp))
                                Text(
                                    text = row.time,
                                    style = t.meta.copy(fontSize = 11.sp, color = c.textFaint)
                                )
                            }
                            if (idx < earlier.lastIndex) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(1.dp)
                                        .background(c.divider)
                                )
                            }
                        }
                    }
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun SectionLabel(text: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Text(
        text = text,
        style = t.meta.copy(
            fontSize = 10.sp,
            letterSpacing = 0.08.em,
            fontWeight = FontWeight(600),
            color = c.textMuted
        ),
        modifier = Modifier.padding(horizontal = 20.dp)
    )
}

@Composable
private fun NotificationCard(row: NotificationRowUi) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp),
        shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 17.dp, vertical = 15.dp),
            verticalAlignment = Alignment.Top
        ) {
            ToneTile(row.tone, AppIcons.Bell)
            Spacer(Modifier.width(13.dp))
            Column(modifier = Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (row.unread) {
                        Box(
                            modifier = Modifier
                                .size(7.dp)
                                .clip(RoundedCornerShape(50))
                                .background(c.accent)
                        )
                        Spacer(Modifier.width(7.dp))
                    }
                    Text(
                        text = row.title,
                        style = t.rowTitle.copy(
                            color = if (row.unread) c.ink else c.textSecondary
                        ),
                        maxLines = 2
                    )
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    text = row.body,
                    style = t.body.copy(fontSize = 13.5.sp, lineHeight = 19.sp, color = c.textSecondary)
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = row.time,
                    style = t.meta.copy(fontSize = 11.sp, color = c.textFaint)
                )
            }
        }
    }
}

@Composable
private fun ToneTile(tone: Int, icon: androidx.compose.ui.graphics.vector.ImageVector) {
    val c = FieldWorkTheme.colors
    val (bg, fg) = when (tone % 4) {
        0 -> c.tileMint to c.onTileMint
        1 -> c.warningBg to c.warningText
        2 -> c.tileSky to c.onTileSky
        else -> c.surfaceVariant to c.textMuted
    }
    Box(
        modifier = Modifier
            .size(34.dp)
            .clip(RoundedCornerShape(11.dp))
            .background(bg),
        contentAlignment = Alignment.Center
    ) {
        Icon(icon, null, tint = fg, modifier = Modifier.size(17.dp))
    }
}
