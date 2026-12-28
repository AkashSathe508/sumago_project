package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 29 Offline queue, rebuilt against 29-offline-queue-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   top bar            180..293   h 114 = 38 dp (back circle, title, Offline pill)
 *   bar -> banner      378..632   h 255 = 85 dp, warning fill, x 60..1109
 *   banner -> circle   738..1025  success circle 288 px = 96 dp, x 441..728
 *   circle -> title    1094..1148
 *   title -> body      1182..1282 two lines
 *   body -> rows card  1422..1835 h 414 = 138 dp
 *   card -> footnote   1990..2072
 *   CTA                2268..2435 h 168 = 56 dp, x 60..1109
 */
@Composable
fun Screen29OfflineQueue(
    lastSync: String?,
    queuedActions: List<com.sumago.fieldwork.data.QueuedAction>,
    onBack: () -> Unit,
    onRetryUpload: () -> Unit,
    isOffline: Boolean = true
) {
    val queueCount = queuedActions.size
    val lastSyncLabel = lastSync
    val onTryUpload = onRetryUpload
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 16.dp, end = 20.dp, top = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(c.surface)
                    .border(1.dp, c.border, CircleShape)
                    .clickable(onClick = onBack),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = AppIcons.ChevronLeft,
                    contentDescription = "Back",
                    tint = c.ink,
                    modifier = Modifier.size(18.dp)
                )
            }
            Spacer(Modifier.width(14.dp))
            Text(
                text = "Pending uploads",
                style = t.cardTitle.copy(fontSize = 20.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.weight(1f)
            )
            if (isOffline) {
                Box(
                    modifier = Modifier
                        .heightIn(min = 30.dp)
                        .clip(RoundedCornerShape(15.dp))
                        .background(c.warningBg)
                        .padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Offline",
                        style = t.meta.copy(fontSize = 11.5.sp, fontWeight = FontWeight(600), color = c.warningText)
                    )
                }
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(25.dp))      // bar -> banner
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(c.warningBg)
                    .padding(horizontal = 16.dp, vertical = 16.dp),
                verticalAlignment = Alignment.Top
            ) {
                Icon(
                    imageVector = AppIcons.WifiOff,
                    contentDescription = null,
                    tint = c.warningText,
                    modifier = Modifier
                        .padding(top = 2.dp)
                        .size(16.dp)
                )
                Spacer(Modifier.width(10.dp))
                Column {
                    Text(
                        text = "No network at this site",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.warningText)
                    )
                    Spacer(Modifier.height(3.dp))
                    Text(
                        text = "Uploads start automatically when you are back online.",
                        style = t.meta.copy(fontSize = 11.5.sp, color = c.warningText)
                    )
                }
            }

            Spacer(Modifier.height(24.dp))      // banner -> waiting section
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Waiting to upload",
                    style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = "${countLabel(queueCount)} · ${formatBytes(queueBytes(queuedActions))}",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
            Spacer(Modifier.height(10.dp))
            if (queueCount == 0) {
                Text(
                    text = "Nothing waiting to upload.",
                    style = t.body.copy(fontSize = 13.5.sp, color = c.textMuted),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp)
                )
            } else {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(8.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Column(modifier = Modifier.padding(horizontal = 17.dp)) {
                        QueueRow(
                            icon = AppIcons.Clipboard,
                            mint = false,
                            label = "Saved work on this device",
                            value = "${countLabel(queueCount)} queued",
                            trailing = "Queued"
                        )
                    }
                }
            }

            Spacer(Modifier.height(24.dp))      // waiting -> saved card
            Text(
                text = "Already saved on phone",
                style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(10.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(8.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 17.dp)) {
                    QueueRow(
                        icon = AppIcons.Check,
                        mint = true,
                        label = "Last successful sync",
                        value = friendlySync(lastSyncLabel),
                        trailing = ""
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(1.dp)
                            .background(c.divider)
                    )
                    QueueRow(
                        icon = AppIcons.Clipboard,
                        mint = false,
                        label = "Storage used by queue",
                        value = "${formatBytes(queueBytes(queuedActions))} of 200 MB",
                        trailing = "${queuePercent(queueBytes(queuedActions))}%"
                    )
                }
            }

            Spacer(Modifier.height(24.dp))
        }

        Box(modifier = Modifier.padding(horizontal = 20.dp, vertical = 20.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(onClick = onTryUpload),
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = AppIcons.Refresh,
                        contentDescription = null,
                        tint = c.ink,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Try uploading now",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.ink)
                    )
                }
            }
        }
    }
}

@Composable
private fun QueueRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    mint: Boolean,
    label: String,
    value: String,
    trailing: String
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(69.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(RoundedCornerShape(11.dp))
                .background(if (mint) c.tileMint else c.surfaceVariant),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (mint) c.onTileMint else c.textMuted,
                modifier = Modifier.size(17.dp)
            )
        }
        Spacer(Modifier.width(13.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = label,
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = value,
                style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink)
            )
        }
        if (trailing.isNotBlank()) {
            Text(
                text = trailing,
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
            )
        }
    }
}

/** "1 item" / "3 items" - never "1 items". */
private fun countLabel(n: Int): String = if (n == 1) "1 item" else "$n items"

/** Bytes the queued actions actually occupy once serialised (the payload, not the 200 MB budget). */
private fun queueBytes(list: List<com.sumago.fieldwork.data.QueuedAction>): Long =
    list.sumOf { a ->
        ("{\"idempotencyKey\":\"" + a.idempotencyKey + "\",\"kind\":\"" + a.kind +
            "\",\"summary\":\"" + a.summary + "\",\"createdAtMs\":" + a.createdAtMs + "}")
            .toByteArray(Charsets.UTF_8).size.toLong()
    }

private fun formatBytes(b: Long): String = when {
    b < 1024L -> "$b B"
    b < 1024L * 1024L -> String.format(java.util.Locale.US, "%.1f KB", b / 1024.0)
    else -> String.format(java.util.Locale.US, "%.1f MB", b / (1024.0 * 1024.0))
}

/** Share of the 200 MB queue budget in use, rounded to a whole percent. */
private fun queuePercent(b: Long): Long = Math.round(b * 100.0 / (200.0 * 1024 * 1024))

/** "Today at HH:MM" for a bare timestamp, otherwise the label unchanged. */
private fun friendlySync(label: String?): String {
    if (label.isNullOrBlank()) return "Not yet synced"
    val m = Regex("^(\\d{1,2}):(\\d{2})(:\\d{2})?$").find(label.trim())
    return if (m != null) "Today at ${m.groupValues[1].padStart(2, '0')}:${m.groupValues[2]}" else label
}
