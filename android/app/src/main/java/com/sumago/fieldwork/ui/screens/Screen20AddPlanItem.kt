package com.sumago.fieldwork.ui.screens

import androidx.compose.ui.draw.clip
import com.sumago.fieldwork.ui.components.AppIcons
import androidx.compose.material3.Icon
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.FieldMap
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen20AddPlanItem(
    saveLabel: String = "Save to today's plan",
    selectedPlaceName: String?,
    siteDistanceLabel: String? = null,
    siteLat: Double? = null,
    siteLon: Double? = null,
    onBack: () -> Unit,
    onChangePlace: () -> Unit,
    onSave: (title: String, note: String, plannedTime: String) -> Unit,
    onDirtyChange: (Boolean) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val t = FieldWorkTheme.type
    val context = androidx.compose.ui.platform.LocalContext.current

    var title by rememberSaveable { mutableStateOf("") }
    var plannedTime by rememberSaveable { mutableStateOf("") }
    var estimateMinutes by rememberSaveable { mutableIntStateOf(60) }
    var note by rememberSaveable { mutableStateOf("") }

    LaunchedEffect(title, plannedTime, note) {
        onDirtyChange(title.isNotBlank() || plannedTime.isNotBlank() || note.isNotBlank())
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .imePadding()
    ) {
        BackTopBar(title = "Add plan item", onBack = onBack, topPadding = 3.dp)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(sp.tight))

            FieldLabel("What will you do?")
            Spacer(Modifier.height(sp.tight))
            SimpleInputField(value = title, onValueChange = { title = it }, hint = "Material check at godown")

            Spacer(Modifier.height(sp.group))

            FieldLabel("Place")
            Spacer(Modifier.height(sp.tight))
            GroupedCard {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(132.dp)
                ) {
                    FieldMap(
                        modifier = Modifier.fillMaxSize(),
                        points = if (siteLat != null && siteLon != null) {
                            listOf(
                                com.sumago.fieldwork.ui.components.MapPoint(
                                    id = "site",
                                    latitude = siteLat,
                                    longitude = siteLon,
                                    label = selectedPlaceName ?: "Site"
                                )
                            )
                        } else {
                            emptyList()
                        },
                        emptyMessage = if (selectedPlaceName.isNullOrBlank()) "No place selected" else null,
                        showControls = false,
                        showAttribution = false
                    )
                }
                // Licence term, kept visible but under the preview instead of across it.
                Text(
                    text = "OpenFreeMap · OpenStreetMap contributors",
                    style = t.meta.copy(fontSize = 10.sp, color = c.textFaint),
                    modifier = Modifier.padding(start = 16.dp, top = 4.dp)
                )
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = selectedPlaceName ?: "Select place",
                            style = t.rowTitle.copy(
                                color = if (selectedPlaceName.isNullOrBlank()) c.textFaint else c.ink
                            )
                        )
                        if (!selectedPlaceName.isNullOrBlank() && !siteDistanceLabel.isNullOrBlank()) {
                            Spacer(Modifier.height(2.dp))
                            Text(
                                text = siteDistanceLabel,
                                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                            )
                        }
                    }
                    Box(
                        modifier = Modifier
                            .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                            .clickable(onClick = onChangePlace),
                        contentAlignment = Alignment.CenterEnd
                    ) {
                        Text(text = "Change", style = t.chip.copy(color = c.accent))
                    }
                }
            }

            Spacer(Modifier.height(sp.group))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(sp.sibling)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    FieldLabel("Planned time")
                    Spacer(Modifier.height(sp.tight))
                    // Real time picker: tapping opens the platform clock and fills HH:mm.
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .clickable { openTimePicker(context, plannedTime) { plannedTime = it } },
                        shape = RoundedCornerShape(14.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.controlBorder)
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = plannedTime.ifBlank { "Set time" },
                                style = t.rowTitle.copy(
                                    color = if (plannedTime.isBlank()) c.textFaint else c.ink
                                ),
                                modifier = Modifier.weight(1f)
                            )
                            Icon(
                                imageVector = AppIcons.Clock,
                                contentDescription = null,
                                tint = c.textMuted,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
                Column(modifier = Modifier.weight(1f)) {
                    FieldLabel("Estimate")
                    Spacer(Modifier.height(sp.tight))
                    EstimateStepper(
                        minutes = estimateMinutes,
                        onDelta = { d -> estimateMinutes = (estimateMinutes + d).coerceIn(0, 600) }
                    )
                }
            }

            Spacer(Modifier.height(sp.sibling))

            FieldLabel("Note for the manager (optional)")
            Spacer(Modifier.height(sp.tight))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(88.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.controlBorder)
            ) {
                BasicTextField(
                    value = note,
                    onValueChange = { note = it },
                    textStyle = t.body.copy(color = c.ink),
                    cursorBrush = SolidColor(c.accent),
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(14.dp),
                    decorationBox = { inner ->
                        if (note.isEmpty()) {
                            Text(text = "Optional", style = t.body.copy(color = c.textFaint))
                        }
                        inner()
                    }
                )
            }

            Spacer(Modifier.height(sp.group))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 12.dp)
        ) {
            PrimaryButton(
                text = saveLabel,
                enabled = title.isNotBlank(),
                onClick = {
                    val estNote = "Estimate: ${estimateMinutes}m"
                    val combinedNote = listOf(note.trim(), estNote).filter { it.isNotBlank() }.joinToString(" · ")
                    onSave(title, combinedNote, plannedTime)
                }
            )
        }
    }
}

/** Opens the platform clock; the chosen time is written back as HH:mm. */
private fun openTimePicker(context: android.content.Context, current: String, onPicked: (String) -> Unit) {
    val parts = current.split(":")
    val hour = parts.getOrNull(0)?.toIntOrNull() ?: 9
    val minute = parts.getOrNull(1)?.toIntOrNull() ?: 0
    android.app.TimePickerDialog(
        context,
        { _, h, m -> onPicked(String.format(java.util.Locale.US, "%02d:%02d", h, m)) },
        hour,
        minute,
        true
    ).show()
}

/** Estimate in 15-minute steps, shown the way the mockup prints it ("1h 00m"). */
@Composable
private fun EstimateStepper(minutes: Int, onDelta: (Int) -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(52.dp),
        shape = RoundedCornerShape(14.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.controlBorder)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clickable { onDelta(-15) },
                contentAlignment = Alignment.Center
            ) { Text("\u2212", style = t.rowTitle.copy(color = c.textMuted)) }
            Text(
                text = if (minutes >= 60) "${minutes / 60}h ${String.format(java.util.Locale.US, "%02d", minutes % 60)}m" else "${minutes}m",
                style = t.rowTitle.copy(color = c.ink),
                modifier = Modifier.weight(1f),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            Box(
                modifier = Modifier
                    .size(44.dp)
                    .clickable { onDelta(15) },
                contentAlignment = Alignment.Center
            ) { Text("+", style = t.rowTitle.copy(color = c.accent)) }
        }
    }
}
