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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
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
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.data.SessionUi
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 14 Profile settings, rebuilt against the light mockup at 1170x2532 / 3x.
 * Bands: title 138..245, identity 280..463, Language label 528..560, language segmented 591..716,
 * first settings group 765..1593, second group 1634..2052, sign out 2100..2255, tab bar 2316.
 */
@Composable
fun Screen14ProfileSettings(
    session: SessionUi?,
    lastSync: String?,
    pendingCount: Int,
    onBellClick: () -> Unit,
    onTrackingPrivacyClick: () -> Unit,
    onPendingUploadsClick: () -> Unit,
    onNotificationsClick: () -> Unit,
    onChangePasswordClick: () -> Unit,
    onSignOutClick: () -> Unit,
    onHelpClick: () -> Unit = {},
    onAboutClick: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var langIdx by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Profile",
                    style = t.screenTitle.copy(fontSize = 22.sp, lineHeight = 26.sp, color = c.ink),
                    modifier = Modifier.weight(1f)
                )
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(c.surface)
                        .clickable(onClick = onBellClick),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.Bell, "Notifications", tint = c.ink, modifier = Modifier.size(18.dp))
                }
            }

            Spacer(Modifier.height(11.dp))
            Row(
                modifier = Modifier.padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(64.dp)
                        .clip(CircleShape)
                        .background(c.tileSky),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = session?.initials ?: "—",
                        style = t.rowTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.onTileSky)
                    )
                }
                Spacer(Modifier.width(16.dp))
                Column {
                    Text(
                        text = session?.fullName ?: "Not signed in",
                        style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink)
                    )
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = listOfNotNull(session?.role, session?.siteName).joinToString(" · "),
                        style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                    )
                    if (!session?.email.isNullOrBlank()) {
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = session?.email ?: "",
                            style = t.meta.copy(fontSize = 11.sp, color = c.textFaint)
                        )
                    }
                }
            }

            Spacer(Modifier.height(18.dp))
            Text(
                text = "Language",
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(4.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surfaceVariant
            ) {
                Row(modifier = Modifier.fillMaxWidth().padding(5.dp)) {
                    listOf("English", "मराठी").forEachIndexed { idx, label ->
                        val selected = idx == langIdx
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 36.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (selected) c.surface else androidx.compose.ui.graphics.Color.Transparent)
                                .clickable { langIdx = idx },
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = label,
                                style = t.support.copy(color = if (selected) c.ink else c.textMuted)
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(11.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column {
                    SettingRow(
                        icon = AppIcons.ShieldCheck,
                        tone = 0,
                        title = "Tracking and privacy",
                        subtitle = "Share location between check-in and check-out",
                        onClick = onTrackingPrivacyClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Upload,
                        tone = 1,
                        title = "Pending uploads",
                        subtitle = when (pendingCount) {
                            0 -> "Nothing waiting"
                            1 -> "1 item waiting for network"
                            else -> "$pendingCount items waiting for network"
                        },
                        onClick = onPendingUploadsClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Bell,
                        tone = 2,
                        title = "Notifications",
                        subtitle = "Check-in reminder, review results",
                        onClick = onNotificationsClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Lock,
                        tone = 3,
                        title = "Change password",
                        subtitle = "Set a new password",
                        onClick = onChangePasswordClick
                    )
                }
            }

            Spacer(Modifier.height(16.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column {
                    SettingRow(
                        icon = AppIcons.Phone,
                        tone = 0,
                        title = "Help and support",
                        subtitle = "Contact your manager or admin",
                        onClick = onHelpClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Globe,
                        tone = 2,
                        title = "About",
                        subtitle = "Field Work · Module 1",
                        onClick = onAboutClick
                    )
                }
            }

            Spacer(Modifier.height(21.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(52.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(onClick = onSignOutClick),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(AppIcons.LogOut, null, tint = c.dangerText, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Sign out",
                        style = t.rowTitle.copy(color = c.dangerText)
                    )
                }
            }
            Spacer(Modifier.height(56.dp).navigationBarsPadding())
        }
    }
}

@Composable
private fun SettingRow(
    icon: ImageVector,
    tone: Int,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = when (tone % 4) {
        0 -> c.tileSky to c.onTileSky
        1 -> c.warningBg to c.warningText
        2 -> c.tileLilac to c.onTileLilac
        else -> c.surfaceVariant to c.textMuted
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 68.dp)
            .clickable(onClick = onClick)
            .padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(11.dp))
                .background(bg),
            contentAlignment = Alignment.Center
        ) {
            Icon(icon, null, tint = fg, modifier = Modifier.size(17.dp))
        }
        Spacer(Modifier.width(13.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = t.rowTitle.copy(color = c.ink))
            Spacer(Modifier.height(2.dp))
            Text(
                subtitle,
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                // Two lines: at 1.3x a single line cut the subtitle mid-word ("review resu...").
                maxLines = 2,
                overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
            )
        }
        Icon(AppIcons.ChevronRight, null, tint = c.textFaint, modifier = Modifier.size(16.dp))
    }
}

@Composable
private fun RowDivider() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp)
            .height(1.dp)
            .background(FieldWorkTheme.colors.divider)
    )
}
