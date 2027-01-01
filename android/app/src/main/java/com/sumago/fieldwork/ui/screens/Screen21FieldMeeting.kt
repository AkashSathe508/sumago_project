package com.sumago.fieldwork.ui.screens

import androidx.compose.ui.Alignment
import androidx.compose.foundation.layout.Row
import com.sumago.fieldwork.ui.components.AppIcons
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.compose.ui.graphics.Color
import androidx.compose.material3.Icon
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.ui.draw.clip
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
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
fun Screen21FieldMeeting(
    onBack: () -> Unit,
    onSave: (people: List<String>, place: String, topics: String, decisions: String, followUp: String) -> Unit,
    onChangePlace: () -> Unit = {},
    selectedPlaceName: String? = null,
    siteDistanceLabel: String? = null,
    siteLat: Double? = null,
    siteLon: Double? = null,
    onDirtyChange: (Boolean) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val t = FieldWorkTheme.type
    val context = androidx.compose.ui.platform.LocalContext.current

    var people by rememberSaveable { mutableStateOf(java.util.ArrayList<String>()) }
    var showAddPerson by rememberSaveable { mutableStateOf(false) }
    var draftName by rememberSaveable { mutableStateOf("") }
    var place by rememberSaveable { mutableStateOf("") }
    var topics by rememberSaveable { mutableStateOf("") }
    var decisions by rememberSaveable { mutableStateOf("") }
    var followUp by rememberSaveable { mutableStateOf("") }

    androidx.compose.runtime.LaunchedEffect(people, topics, decisions, followUp) {
        onDirtyChange(people.isNotEmpty() || topics.isNotBlank() || decisions.isNotBlank() || followUp.isNotBlank())
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .imePadding()
    ) {
        BackTopBar(title = "Field meeting", onBack = onBack, topPadding = 3.dp)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(sp.tight))

            FieldLabel("People met")
            Spacer(Modifier.height(sp.tight))
            PeopleChipRow(
                people = people,
                onRemove = { idx -> people = java.util.ArrayList(people).also { it.removeAt(idx) } },
                onAdd = { draftName = ""; showAddPerson = true }
            )

            Spacer(Modifier.height(sp.sibling))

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
                    Text(
                        text = "Change",
                        style = t.chip.copy(color = c.accent),
                        modifier = Modifier
                            .clickable(onClick = onChangePlace)
                            .padding(horizontal = 8.dp, vertical = 12.dp)
                    )
                }
            }

            Spacer(Modifier.height(sp.sibling))

            FieldLabel("Topics discussed")
            Spacer(Modifier.height(sp.tight))
            MultilineField(value = topics, onValueChange = { topics = it }, hint = "Topics discussed")

            Spacer(Modifier.height(sp.sibling))

            FieldLabel("Decisions")
            Spacer(Modifier.height(sp.tight))
            MultilineField(value = decisions, onValueChange = { decisions = it }, hint = "Key decisions")

            Spacer(Modifier.height(sp.sibling))

            FieldLabel("Next follow-up")
            Spacer(Modifier.height(sp.tight))
            // Real date then time picker; the value is stored as yyyy-MM-dd HH:mm.
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable { openDateTimePicker(context, followUp) { followUp = it } },
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.controlBorder)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = followUpLabel(followUp),
                        style = t.rowTitle.copy(
                            color = if (followUp.isBlank()) c.textFaint else c.ink
                        ),
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = AppIcons.Calendar,
                        contentDescription = null,
                        tint = c.textMuted,
                        modifier = Modifier.size(16.dp)
                    )
                }
            }

            Spacer(Modifier.height(sp.group))
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 12.dp)
        ) {
            PrimaryButton(
                text = "Save meeting update",
                enabled = people.isNotEmpty() || topics.isNotBlank(),
                onClick = { onSave(people, place.ifBlank { selectedPlaceName ?: "" }, topics, decisions, followUp) }
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = followUpFootnote(followUp),
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                modifier = Modifier.fillMaxWidth(),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
        }
    }
    if (showAddPerson) {
        AlertDialog(
            onDismissRequest = { showAddPerson = false },
            containerColor = c.surface,
            title = { Text("Who did you meet?", style = t.rowTitle) },
            text = {
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp),
                    shape = RoundedCornerShape(12.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.controlBorder)
                ) {
                    Box(
                        modifier = Modifier.padding(horizontal = 12.dp),
                        contentAlignment = Alignment.CenterStart
                    ) {
                        BasicTextField(
                            value = draftName,
                            onValueChange = { draftName = it },
                            singleLine = true,
                            textStyle = t.rowTitle.copy(color = c.ink),
                            cursorBrush = SolidColor(c.accent),
                            modifier = Modifier.fillMaxWidth(),
                            decorationBox = { inner ->
                                if (draftName.isEmpty()) {
                                    Text("Name", style = t.rowTitle.copy(color = c.textFaint))
                                }
                                inner()
                            }
                        )
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = {
                    val n = draftName.trim()
                    if (n.isNotEmpty()) {
                        people = java.util.ArrayList(people).also { it.add(n) }
                    }
                    showAddPerson = false
                }) { Text("Add", color = c.accent) }
            },
            dismissButton = {
                TextButton(onClick = { showAddPerson = false }) {
                    Text("Cancel", color = c.accent)
                }
            }
        )
    }
}

@Composable
private fun PeopleChipRow(
    people: List<String>,
    onRemove: (Int) -> Unit,
    onAdd: () -> Unit
) {
    Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier.horizontalScroll(rememberScrollState())
    ) {
        people.forEachIndexed { i, name ->
            PersonChip(name = name, onRemove = { onRemove(i) })
        }
        Box(modifier = if (people.isEmpty()) Modifier else Modifier.padding(start = 4.dp)) {
            AddPersonChip(onAdd = onAdd)
        }
    }
}

/**
 * Mockup chip: filled pill, 25 dp tall, 9 dp side padding. The mockup draws no x; the removal
 * control is added deliberately so a stray tap cannot silently drop a typed name.
 */
@Composable
private fun PersonChip(name: String, onRemove: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val bg = c.tileSky
    val fg = c.onTileSky
    Row(
        modifier = Modifier
            .heightIn(min = 25.dp)
            .clip(RoundedCornerShape(12.5.dp))
            .background(bg)
            .padding(start = 9.dp, end = 6.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(text = name, style = t.chip.copy(color = fg), maxLines = 1)
        Spacer(Modifier.width(4.dp))
        Icon(
            imageVector = AppIcons.Close,
            contentDescription = "Remove " + name,
            tint = fg.copy(alpha = 0.75f),
            modifier = Modifier
                .size(11.dp)
                .clickable { onRemove() }
        )
    }
}

/** Mockup "+ Add" pill: outlined, surfaceVariant fill, plus glyph then label. */
@Composable
private fun AddPersonChip(onAdd: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .heightIn(min = 25.dp)
            .clip(RoundedCornerShape(12.5.dp))
            .background(c.surfaceVariant)
            .border(1.dp, c.border, RoundedCornerShape(12.5.dp))
            .clickable { onAdd() }
            .padding(horizontal = 11.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp)
    ) {
        Icon(
            imageVector = AppIcons.Plus,
            contentDescription = null,
            tint = c.textSecondary,
            modifier = Modifier.size(12.dp)
        )
        Text(text = "Add", style = t.chip.copy(color = c.textSecondary), maxLines = 1)
    }
}

@Composable
private fun MultilineField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(88.dp),
        shape = RoundedCornerShape(14.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.controlBorder)
    ) {
        BasicTextField(
            value = value,
            onValueChange = onValueChange,
            textStyle = t.body.copy(color = c.ink),
            cursorBrush = SolidColor(c.accent),
            modifier = Modifier
                .fillMaxSize()
                .padding(14.dp),
            decorationBox = { inner ->
                if (value.isEmpty()) {
                    Text(text = hint, style = t.body.copy(color = c.textFaint))
                }
                inner()
            }
        )
    }
}

/** "30 Dec · 11:00" for a stored value, "Set date and time" when empty. */
private fun followUpLabel(value: String): String {
    if (value.isBlank()) return "Set date and time"
    return runCatching {
        java.time.LocalDateTime.parse(value.replace(' ', 'T'))
            .format(java.time.format.DateTimeFormatter.ofPattern("d MMM · HH:mm", java.util.Locale.ENGLISH))
    }.getOrDefault(value)
}

private fun followUpFootnote(value: String): String =
    if (value.isBlank()) "Follow-up appears in your plan on the day you set"
    else "Follow-up appears in your plan on " + runCatching {
        java.time.LocalDate.parse(value.substringBefore(' '))
            .format(java.time.format.DateTimeFormatter.ofPattern("d MMM", java.util.Locale.ENGLISH))
    }.getOrDefault("that day")

/** Date picker, then time picker; the pair is stored as yyyy-MM-dd HH:mm. */
private fun openDateTimePicker(context: android.content.Context, current: String, onPicked: (String) -> Unit) {
    val today = java.time.LocalDate.now()
    val startDate = runCatching { java.time.LocalDate.parse(current.substringBefore(' ')) }.getOrDefault(today)
    android.app.DatePickerDialog(
        context,
        { _, y, m, d ->
            val date = java.time.LocalDate.of(y, m + 1, d)
            val timeParts = current.substringAfter(' ', "09:00").split(":")
            android.app.TimePickerDialog(
                context,
                { _, hh, mm ->
                    onPicked(
                        date.format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd", java.util.Locale.US)) +
                            String.format(java.util.Locale.US, " %02d:%02d", hh, mm)
                    )
                },
                timeParts.getOrNull(0)?.toIntOrNull() ?: 9,
                timeParts.getOrNull(1)?.toIntOrNull() ?: 0,
                true
            ).show()
        },
        startDate.year, startDate.monthValue - 1, startDate.dayOfMonth
    ).show()
}
