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
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.data.PlanRow
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.PrimaryButton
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
    onSubmit: (planItemId: String?, title: String, body: String, hoursMinutes: Int, result: String) -> Unit,
    onAddPhoto: () -> Unit = {},
    onMeetingClick: () -> Unit = {},
    initialPlanItemId: String? = null,
    submitting: Boolean = false,
    onDirtyChange: (Boolean) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var body by remember { mutableStateOf("") }
    var hoursMinutes by remember { mutableIntStateOf(60) }
    var selectedPlanId by remember(initialPlanItemId, planItems) {
        mutableStateOf(initialPlanItemId ?: planItems.firstOrNull()?.id)
    }
    var resultIdx by remember { mutableIntStateOf(0) }
    val resultOptions = listOf("Done", "In progress", "Blocked")
    var showPlanPicker by remember { mutableStateOf(false) }
    val selectedPlan = planItems.firstOrNull { it.id == selectedPlanId }
    val initialPlanId = remember(initialPlanItemId, planItems) { initialPlanItemId ?: planItems.firstOrNull()?.id }
    val hoursLabel = "${hoursMinutes / 60}h ${(hoursMinutes % 60).toString().padStart(2, '0')}m"
    LaunchedEffect(body, hoursMinutes, resultIdx, selectedPlanId, initialPlanId) {
        onDirtyChange(
            body.isNotBlank() || hoursMinutes != 60 || resultIdx != 0 || selectedPlanId != initialPlanId
        )
    }

    if (showPlanPicker) {
        AlertDialog(
            onDismissRequest = { showPlanPicker = false },
            containerColor = c.surface,
            title = { Text("Link plan item", style = t.cardTitle.copy(color = c.ink)) },
            text = {
                Column(
                    modifier = Modifier.verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .clickable {
                                selectedPlanId = null
                                showPlanPicker = false
                            }
                            .padding(vertical = 10.dp, horizontal = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "No plan item linked",
                            style = t.rowTitle.copy(
                                color = if (selectedPlanId == null) c.accent else c.ink
                            )
                        )
                    }
                    planItems.forEach { item ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .clickable {
                                    selectedPlanId = item.id
                                    showPlanPicker = false
                                }
                                .padding(vertical = 10.dp, horizontal = 8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "${item.timeLabel} · ${item.title}",
                                style = t.rowTitle.copy(
                                    color = if (selectedPlanId == item.id) c.accent else c.ink
                                )
                            )
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showPlanPicker = false }) {
                    Text("Close", color = c.accent)
                }
            }
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .imePadding()
    ) {
        BackTopBar(title = "New work log", onBack = onBack, topPadding = 3.dp)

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
                onClick = { if (planItems.isNotEmpty()) showPlanPicker = true }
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
                    .heightIn(min = 96.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 96.dp)
                        .padding(14.dp)
                ) {
                    androidx.compose.foundation.text.BasicTextField(
                        value = body,
                        onValueChange = { body = it },
                        textStyle = t.body.copy(fontSize = 14.sp, color = c.ink),
                        cursorBrush = androidx.compose.ui.graphics.SolidColor(c.navActive),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 68.dp),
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
                                .size(48.dp)
                                .clickable { hoursMinutes = (hoursMinutes - 15).coerceAtLeast(15) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(AppIcons.Minus, "Decrease hours", tint = c.textMuted, modifier = Modifier.size(16.dp))
                        }
                        Text(
                            text = hoursLabel,
                            style = t.rowTitle.copy(color = c.ink),
                            modifier = Modifier.weight(1f),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center
                        )
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clickable { hoursMinutes = (hoursMinutes + 15).coerceAtMost(12 * 60) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(AppIcons.Plus, "Increase hours", tint = c.accent, modifier = Modifier.size(16.dp))
                        }
                    }
                }
                Column(modifier = Modifier.weight(1f)) {
                    Label("Result", padded = false)
                    Spacer(Modifier.height(8.dp))
                    SelectRow(
                        value = resultOptions[resultIdx],
                        padded = false,
                        onClick = { resultIdx = (resultIdx + 1) % resultOptions.size }
                    )
                }
            }

            Spacer(Modifier.height(20.dp))
            Label("Photos")
            Spacer(Modifier.height(8.dp))
            Row(
                modifier = Modifier.padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(58.dp)
                        .clip(RoundedCornerShape(8.dp))
                        .background(c.surface)
                        .border(1.dp, c.border, RoundedCornerShape(8.dp))
                        .clickable(onClick = onAddPhoto),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.Camera, "Add photo", tint = c.textMuted, modifier = Modifier.size(18.dp))
                }
                Spacer(Modifier.width(12.dp))
                Text(
                    text = "Each photo saves its GPS point and time.",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
            Spacer(Modifier.height(16.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(c.surface)
                    .border(1.dp, c.border, RoundedCornerShape(14.dp))
                    .clickable(onClick = onMeetingClick)
                    .padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(AppIcons.Users, null, tint = c.accent, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(10.dp))
                Text(
                    text = "Record a field meeting",
                    style = t.rowTitle.copy(color = c.ink),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.weight(1f)
                )
                Icon(AppIcons.ChevronRight, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
            }
            Spacer(Modifier.height(20.dp))
        }

        Box(modifier = Modifier.padding(horizontal = 20.dp)) {
            val canSubmit = body.isNotBlank() && !submitting
            val titleText = selectedPlan?.title ?: body.trim().lineSequence().firstOrNull()?.take(60) ?: "Work log"
            PrimaryButton(
                text = "Submit for review",
                enabled = canSubmit,
                loading = submitting,
                onClick = {
                    onSubmit(selectedPlanId, titleText, body.trim(), hoursMinutes, resultOptions[resultIdx])
                }
            )
        }
        Spacer(Modifier.height(10.dp))
        Text(
            text = if (managerName != null) "Goes to $managerName" else "Goes to your manager",
            style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
            modifier = Modifier
                .fillMaxWidth()
                .padding(bottom = 16.dp),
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
private fun SelectRow(value: String, padded: Boolean = true, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .then(if (padded) Modifier.padding(horizontal = 20.dp) else Modifier)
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
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        Icon(AppIcons.ChevronRight, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
    }
}
