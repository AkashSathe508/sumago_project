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
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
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
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.components.rubberBand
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
    onAboutClick: () -> Unit = {},
    hasUnreadNotifications: Boolean = false,
    isManager: Boolean = false,
    onTeamMapClick: () -> Unit = {},
    onReviewQueueClick: () -> Unit = {},
    onPlanVsActualClick: () -> Unit = {},
    onReportsClick: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val context = androidx.compose.ui.platform.LocalContext.current
    val view = androidx.compose.ui.platform.LocalView.current
    var langIdx by remember { mutableIntStateOf(com.sumago.fieldwork.data.Language.index) }
    val hapticsEnabled = com.sumago.fieldwork.ui.components.SumagoHaptics.enabled
    var showAbout by remember { mutableStateOf(false) }
    var showSignOutConfirm by remember { mutableStateOf(false) }

    if (showSignOutConfirm) {
        AlertDialog(
            onDismissRequest = { showSignOutConfirm = false },
            containerColor = c.surface,
            title = { Text("Sign out?", style = t.cardTitle.copy(color = c.ink)) },
            text = {
                Text(
                    "You will need to sign in again to check in or submit work logs.",
                    style = t.support.copy(color = c.textMuted)
                )
            },
            confirmButton = {
                androidx.compose.material3.TextButton(onClick = {
                    showSignOutConfirm = false
                    onSignOutClick()
                }) {
                    Text(com.sumago.fieldwork.data.Language.t("sign_out"), color = c.dangerText)
                }
            },
            dismissButton = {
                androidx.compose.material3.TextButton(onClick = { showSignOutConfirm = false }) {
                    Text("Cancel", color = c.accent)
                }
            }
        )
    }

    if (showAbout) {
        AboutDialog(
            session = session,
            lastSync = lastSync,
            pendingCount = pendingCount,
            onDismiss = { showAbout = false }
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .rubberBand()
                .verticalScroll(rememberScrollState())
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(start = 20.dp, end = 20.dp, top = 4.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = com.sumago.fieldwork.data.Language.t("profile"),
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
                    if (hasUnreadNotifications) {
                        Box(
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .padding(top = 8.dp, end = 8.dp)
                                .size(7.dp)
                                .clip(CircleShape)
                                .background(c.notificationDot)
                        )
                    }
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
                text = com.sumago.fieldwork.data.Language.t("language"),
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(4.dp))
            Box(modifier = Modifier.padding(horizontal = 20.dp)) {
                SegmentedControl(
                    options = com.sumago.fieldwork.data.Language.options.map { it.label },
                    selectedIndex = langIdx,
                    onSelect = { idx ->
                        langIdx = idx
                        com.sumago.fieldwork.data.Language.select(idx)
                    }
                )
            }

            Spacer(Modifier.height(11.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column {
                    SettingRow(
                        icon = AppIcons.ShieldCheck,
                        tone = 0,
                        title = com.sumago.fieldwork.data.Language.t("tracking"),
                        onClick = onTrackingPrivacyClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Upload,
                        tone = 1,
                        title = com.sumago.fieldwork.data.Language.t("pending_uploads"),
                        onClick = onPendingUploadsClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Bell,
                        tone = 2,
                        title = com.sumago.fieldwork.data.Language.t("notifications"),
                        onClick = onNotificationsClick
                    )
                    RowDivider()
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 68.dp)
                            .clickable {
                                val next = !hapticsEnabled
                                com.sumago.fieldwork.ui.components.SumagoHaptics.setEnabled(context, next)
                                if (next) com.sumago.fieldwork.ui.components.SumagoHaptics.toggle(view, true)
                            }
                            .padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(RoundedCornerShape(11.dp))
                                .background(c.tileMint),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(AppIcons.Check, null, tint = c.onTileMint, modifier = Modifier.size(17.dp))
                        }
                        Spacer(Modifier.width(13.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("Haptics", style = t.rowTitle.copy(color = c.ink))
                            Text(
                                text = "In-app vibration feedback",
                                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                            )
                        }
                        Switch(
                            checked = hapticsEnabled,
                            onCheckedChange = { next ->
                                com.sumago.fieldwork.ui.components.SumagoHaptics.setEnabled(context, next)
                                if (next) com.sumago.fieldwork.ui.components.SumagoHaptics.toggle(view, true)
                            },
                            colors = SwitchDefaults.colors(
                                checkedThumbColor = c.onAccent,
                                checkedTrackColor = c.accent,
                                uncheckedThumbColor = c.textMuted,
                                uncheckedTrackColor = c.surfaceVariant,
                                uncheckedBorderColor = c.controlBorder
                            )
                        )
                    }
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Lock,
                        tone = 3,
                        title = com.sumago.fieldwork.data.Language.t("change_password"),
                        onClick = onChangePasswordClick
                    )
                }
            }

            if (isManager) {
                // The four manager screens live in the same list, in the same grouped card and the
                // same row shape as the rest of More. Employees never see this group.
                Spacer(Modifier.height(16.dp))
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Column {
                        SettingRow(
                            icon = AppIcons.Users,
                            tone = 0,
                            title = com.sumago.fieldwork.data.Language.t("team_map"),
                            onClick = onTeamMapClick
                        )
                        RowDivider()
                        SettingRow(
                            icon = AppIcons.ListCheck,
                            tone = 1,
                            title = com.sumago.fieldwork.data.Language.t("review_queue"),
                            onClick = onReviewQueueClick
                        )
                        RowDivider()
                        SettingRow(
                            icon = AppIcons.Grid,
                            tone = 2,
                            title = com.sumago.fieldwork.data.Language.t("plan_vs_actual"),
                            onClick = onPlanVsActualClick
                        )
                        RowDivider()
                        SettingRow(
                            icon = AppIcons.Globe,
                            tone = 3,
                            title = com.sumago.fieldwork.data.Language.t("reports"),
                            onClick = onReportsClick
                        )
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column {
                    SettingRow(
                        icon = AppIcons.Phone,
                        tone = 0,
                        title = com.sumago.fieldwork.data.Language.t("help"),
                        onClick = onHelpClick
                    )
                    RowDivider()
                    SettingRow(
                        icon = AppIcons.Globe,
                        tone = 2,
                        title = com.sumago.fieldwork.data.Language.t("about"),
                        onClick = { showAbout = true }
                    )
                }
            }

            Spacer(Modifier.height(21.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(54.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable { showSignOutConfirm = true },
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
                        text = com.sumago.fieldwork.data.Language.t("sign_out"),
                        style = t.rowTitle.copy(color = c.dangerText)
                    )
                }
            }
            Spacer(Modifier.height(24.dp))
        }
    }
}

@Composable
private fun SettingRow(
    icon: ImageVector,
    tone: Int,
    title: String,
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

/**
 * About, as an end-user sees it: the app's real version, the account that is signed in, the site
 * the account is assigned to, and the real sync and upload state. Nothing invented, no developer
 * notes, no module numbering.
 */
@Composable
private fun AboutDialog(
    session: SessionUi?,
    lastSync: String?,
    pendingCount: Int,
    onDismiss: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = c.surface,
        title = {
            Column {
                Text("Sumago Field Work", style = t.cardTitle.copy(color = c.ink))
                Spacer(Modifier.height(3.dp))
                Text(
                    text = "Version " + com.sumago.fieldwork.BuildConfig.VERSION_NAME +
                        " (" + com.sumago.fieldwork.BuildConfig.VERSION_CODE + ")",
                    style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                )
            }
        },
        text = {
            Column(modifier = Modifier.verticalScroll(rememberScrollState())) {
                AboutLine("Signed in as", session?.fullName ?: "Not signed in", t.rowTitle, t.meta, c)
                if (!session?.email.isNullOrBlank()) {
                    AboutLine("Email", session?.email ?: "", t.rowTitle, t.meta, c)
                }
                if (!session?.role.isNullOrBlank()) {
                    AboutLine("Role", session?.role ?: "", t.rowTitle, t.meta, c)
                }
                if (!session?.siteName.isNullOrBlank()) {
                    AboutLine("Site", session?.siteName ?: "", t.rowTitle, t.meta, c)
                }
                AboutLine("Last sync", lastSync ?: "Not synced yet", t.rowTitle, t.meta, c)
                AboutLine(
                    "Waiting to upload",
                    if (pendingCount == 0) "Nothing waiting" else if (pendingCount == 1) "1 item" else "$pendingCount items",
                    t.rowTitle, t.meta, c
                )
                Spacer(Modifier.height(10.dp))
                Text(
                    text = "Attendance, daily plan, work logs and location are sent to your " +
                        "organisation's Sumago server while you are on duty.",
                    style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    text = "Maps: OpenFreeMap \u00b7 OpenStreetMap contributors",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textFaint)
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    text = "Support: your manager or admin",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textFaint)
                )
            }
        },
        confirmButton = {
            androidx.compose.material3.TextButton(onClick = onDismiss) {
                Text("Close", color = c.accent)
            }
        }
    )
}

@Composable
private fun AboutLine(
    label: String,
    value: String,
    titleStyle: androidx.compose.ui.text.TextStyle,
    metaStyle: androidx.compose.ui.text.TextStyle,
    c: com.sumago.fieldwork.ui.theme.FieldWorkColors
) {
    Row(
        modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.Top
    ) {
        Text(
            text = label,
            style = metaStyle.copy(fontSize = 11.5.sp, color = c.textMuted),
            modifier = Modifier.weight(0.42f)
        )
        Text(
            text = value,
            style = titleStyle.copy(fontSize = 12.5.sp, color = c.ink),
            modifier = Modifier.weight(0.58f),
            textAlign = androidx.compose.ui.text.style.TextAlign.End
        )
    }
}
