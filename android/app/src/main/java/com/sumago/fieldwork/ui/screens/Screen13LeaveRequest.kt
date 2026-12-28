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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 13 Apply for leave, rebuilt against the light mockup at 1170x2532 / 3x.
 * Bands: title 173..216, Type label 289..321, segmented 351..476, From/To 538..744,
 * working-day card 851..952, Reason 993..1099, textarea 1136..1408, warning 1464..1500,
 * Send request 2316..2471 (52 dp).
 */
@Composable
fun Screen13LeaveRequest(
    casualLeft: Int?,
    casualTotal: Int?,
    onBack: () -> Unit,
    onSubmit: () -> Unit,
    onDirtyChange: (Boolean) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var typeIdx by remember { mutableIntStateOf(0) }
    val types = listOf("Casual", "Sick", "Comp-off")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 16.dp, end = 20.dp, top = 0.dp),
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
                Icon(AppIcons.ChevronLeft, "Back", tint = c.ink, modifier = Modifier.size(18.dp))
            }
            Spacer(Modifier.width(14.dp))
            Text(
                text = "Apply for leave",
                style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink)
            )
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(20.dp))
            LeaveFieldLabel("Type")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surfaceVariant
            ) {
                Row(modifier = Modifier.fillMaxWidth().padding(5.dp)) {
                    types.forEachIndexed { idx, label ->
                        val selected = idx == typeIdx
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 36.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (selected) c.surface else androidx.compose.ui.graphics.Color.Transparent)
                                .clickable { typeIdx = idx },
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

            Spacer(Modifier.height(18.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    LeaveFieldLabel("From", padded = false)
                    Spacer(Modifier.height(8.dp))
                    DateChip(todayLabel())
                }
                Column(modifier = Modifier.weight(1f)) {
                    LeaveFieldLabel("To", padded = false)
                    Spacer(Modifier.height(8.dp))
                    DateChip(todayLabel())
                }
            }

            Spacer(Modifier.height(20.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 16.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(34.dp)
                            .clip(RoundedCornerShape(11.dp))
                            .background(c.tileSky),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(AppIcons.Calendar, null, tint = c.onTileSky, modifier = Modifier.size(17.dp))
                    }
                    Spacer(Modifier.width(13.dp))
                    Column {
                        Text(
                            text = "1 working day",
                            style = t.rowTitle.copy(color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "${casualLeft ?: 0} of ${casualTotal ?: 0} casual days still available",
                            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
            LeaveFieldLabel("Reason")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(88.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Box(modifier = Modifier.padding(14.dp)) {
                    Text(
                        text = "Tell your manager why you need this leave",
                        style = t.body.copy(fontSize = 14.sp, color = c.textFaint)
                    )
                }
            }

            Spacer(Modifier.height(14.dp))
            Row(
                modifier = Modifier.padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = AppIcons.AlertTriangle,
                    contentDescription = null,
                    tint = c.warningText,
                    modifier = Modifier.size(14.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = "Applying inside 2 days usually needs a call to your manager.",
                    style = t.meta.copy(fontSize = 10.5.sp, color = c.textMuted)
                )
            }
            Spacer(Modifier.height(20.dp))
        }

        Box(modifier = Modifier.padding(horizontal = 20.dp, vertical = 16.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(onClick = onSubmit),
                shape = RoundedCornerShape(16.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Send request",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.onAccent)
                    )
                }
            }
        }
    }
}

@Composable
private fun LeaveFieldLabel(text: String, padded: Boolean = true) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Text(
        text = text,
        style = t.chip.copy(
            fontWeight = FontWeight(680),
            letterSpacing = 0.sp,
            color = c.textSecondary
        ),
        modifier = if (padded) Modifier.padding(horizontal = 20.dp) else Modifier
    )
}

@Composable
private fun DateChip(text: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(48.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(14.dp))
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = text,
            style = t.rowTitle.copy(fontWeight = FontWeight(400), color = c.ink),
            modifier = Modifier.weight(1f)
        )
        Icon(AppIcons.Calendar, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
    }
}

private fun todayLabel(): String =
    java.time.LocalDate.now().format(
        java.time.format.DateTimeFormatter.ofPattern("EEE d MMM", java.util.Locale.ENGLISH)
    )
