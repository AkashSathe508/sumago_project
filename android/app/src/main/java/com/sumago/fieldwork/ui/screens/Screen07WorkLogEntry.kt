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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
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
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.data.PlanRow
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 07 Work log entry, rebuilt against the light mockup at 1170x2532 / 3x.
 * Bands: title 173..217, Plan item label 289..315, plan select 351..494, helper 527..559,
 * What did you do 629..662, textarea 692..979, Hours/Result 1041..1246, Photos 1308..1562,
 * Submit for review 2240..2395 (52 dp) with the footnote under it.
 */
@Composable
fun Screen07WorkLogEntry(
    planItems: List<PlanRow>,
    managerName: String?,
    onBack: () -> Unit,
    onSubmit: () -> Unit,
    onDirtyChange: (Boolean) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var body by remember { mutableStateOf("") }
    var hours by remember { mutableStateOf("0h 00m") }
    val selectedPlan = planItems.firstOrNull()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .imePadding()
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
                text = "New work log",
                style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink)
            )
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(22.dp))
            Label("Plan item")
            Spacer(Modifier.height(8.dp))
            SelectRow(
                value = selectedPlan?.title ?: "No plan item linked",
                onClick = {}
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = if (selectedPlan != null) {
                    "Links this entry to the ${selectedPlan.timeLabel} item so plan vs actual stays correct."
                } else {
                    "No plan item today, so this entry stands on its own."
                },
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                modifier = Modifier.padding(horizontal = 20.dp)
            )

            Spacer(Modifier.height(20.dp))
            Label("What did you do?")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(96.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Box(modifier = Modifier.padding(14.dp)) {
                    androidx.compose.foundation.text.BasicTextField(
                        value = body,
                        onValueChange = {
                            body = it
                            onDirtyChange(it.isNotBlank())
                        },
                        textStyle = t.body.copy(fontSize = 14.sp, color = c.ink),
                        cursorBrush = androidx.compose.ui.graphics.SolidColor(c.navActive),
                        modifier = Modifier.fillMaxWidth(),
                        decorationBox = { inner ->
                            if (body.isEmpty()) {
                                Text(
                                    text = "Describe the work you did on site",
                                    style = t.body.copy(fontSize = 14.sp, color = c.textFaint)
                                )
                            }
                            inner()
                        }
                    )
                }
            }

            Spacer(Modifier.height(20.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Label("Hours", padded = false)
                    Spacer(Modifier.height(8.dp))
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(c.surface)
                            .border(1.dp, c.border, RoundedCornerShape(14.dp)),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clickable { },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(AppIcons.Minus, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
                        }
                        Text(
                            text = hours,
                            style = t.rowTitle.copy(color = c.ink),
                            modifier = Modifier.weight(1f),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                        Box(
                            modifier = Modifier
                                .size(44.dp)
                                .clickable { },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(AppIcons.Plus, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
                        }
                    }
                }
                Column(modifier = Modifier.weight(1f)) {
                    Label("Result", padded = false)
                    Spacer(Modifier.height(8.dp))
                    SelectRow(value = "Done", onClick = {})
                }
            }

            Spacer(Modifier.height(20.dp))
            Label("Photos")
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                repeat(2) {
                    Box(
                        modifier = Modifier
                            .size(58.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(c.surfaceVariant)
                    )
                    Spacer(Modifier.width(8.dp))
                }
                Box(
                    modifier = Modifier
                        .size(58.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(c.surface)
                        .border(1.dp, c.border, RoundedCornerShape(8.dp)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.Camera, null, tint = c.textMuted, modifier = Modifier.size(18.dp))
                }
                Spacer(Modifier.width(12.dp))
                Text(
                    text = "Each photo saves its GPS point and time.",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
            Spacer(Modifier.height(20.dp))
        }

        Box(modifier = Modifier.padding(horizontal = 20.dp)) {
            val canSubmit = body.isNotBlank()
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(enabled = canSubmit, onClick = onSubmit),
                shape = RoundedCornerShape(16.dp),
                color = if (canSubmit) c.accent else c.surfaceVariant
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Submit for review",
                        style = t.rowTitle.copy(
                            fontWeight = FontWeight(700),
                            color = if (canSubmit) c.onAccent else c.textFaint
                        )
                    )
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = if (managerName != null) "Goes to $managerName" else "Goes to your manager",
            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 28.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )
    }
}

@Composable
private fun Label(text: String, padded: Boolean = true) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Text(
        text = text,
        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
        modifier = if (padded) Modifier.padding(horizontal = 20.dp) else Modifier
    )
}

@Composable
private fun SelectRow(value: String, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp)
            .height(52.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(14.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = value,
            style = t.rowTitle.copy(color = c.ink),
            modifier = Modifier.weight(1f),
            maxLines = 1
        )
        Icon(AppIcons.ChevronRight, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
    }
}
