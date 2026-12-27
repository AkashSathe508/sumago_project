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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen20AddPlanItem(
    selectedPlaceName: String,
    selectedPlaceSubtitle: String,
    onBack: () -> Unit,
    onChangePlace: () -> Unit,
    onSave: (title: String, placeName: String, plannedTime: String, estimate: String, note: String) -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    var title by rememberSaveable { mutableStateOf("") }
    var plannedTime by rememberSaveable { mutableStateOf("") }
    var estimate by rememberSaveable { mutableStateOf("") }
    var note by rememberSaveable { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .imePadding()
    ) {
        BackTopBar(title = "Add plan item", onBack = onBack)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(6.dp))

            FieldLabel("What will you do?")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Box(
                    modifier = Modifier.padding(horizontal = 16.dp),
                    contentAlignment = Alignment.CenterStart
                ) {
                    BasicTextField(
                        value = title,
                        onValueChange = { title = it },
                        singleLine = true,
                        textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                        cursorBrush = SolidColor(c.primary),
                        modifier = Modifier.fillMaxWidth(),
                        decorationBox = { inner ->
                            if (title.isEmpty()) {
                                Text(
                                    text = "Material check at godown",
                                    style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                                )
                            }
                            inner()
                        }
                    )
                }
            }

            Spacer(Modifier.height(20.dp))

            FieldLabel("Place")
            Spacer(Modifier.height(8.dp))

            GroupedCard(cornerRadius = 18.dp) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(146.dp)
                ) {
                    StyledMapCanvas(
                        modifier = Modifier.fillMaxSize(),
                        showRoute = false,
                        showWater = true
                    ) {
                        Text(
                            text = "Ambad Link Rd",
                            style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                            modifier = Modifier.padding(top = 34.dp, start = 122.dp)
                        )
                        Text(
                            text = "Satpur MIDC",
                            style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                            modifier = Modifier.padding(top = 98.dp, start = 28.dp)
                        )
                        Box(
                            modifier = Modifier
                                .align(Alignment.Center)
                                .size(28.dp)
                                .clip(CircleShape)
                                .background(c.blueBg)
                                .border(3.dp, c.white, CircleShape)
                        )
                    }
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = selectedPlaceName,
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = selectedPlaceSubtitle,
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    Text(
                        text = "Change",
                        style = MaterialTheme.typography.titleSmall.copy(color = c.primary),
                        modifier = Modifier.clickable(onClick = onChangePlace)
                    )
                }
            }

            Spacer(Modifier.height(20.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    FieldLabel("Planned time")
                    Spacer(Modifier.height(8.dp))
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp),
                        shape = RoundedCornerShape(14.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.border)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            BasicTextField(
                                value = plannedTime,
                                onValueChange = { plannedTime = it },
                                singleLine = true,
                                textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                                cursorBrush = SolidColor(c.primary),
                                modifier = Modifier.weight(1f),
                                decorationBox = { inner ->
                                    if (plannedTime.isEmpty()) {
                                        Text(
                                            text = "12:00",
                                            style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                                        )
                                    }
                                    inner()
                                }
                            )
                            Icon(
                                imageVector = AppIcons.Clock,
                                contentDescription = null,
                                tint = c.textSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
                Column(modifier = Modifier.weight(1f)) {
                    FieldLabel("Estimate")
                    Spacer(Modifier.height(8.dp))
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp),
                        shape = RoundedCornerShape(14.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.border)
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(horizontal = 16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            BasicTextField(
                                value = estimate,
                                onValueChange = { estimate = it },
                                singleLine = true,
                                textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                                cursorBrush = SolidColor(c.primary),
                                modifier = Modifier.weight(1f),
                                decorationBox = { inner ->
                                    if (estimate.isEmpty()) {
                                        Text(
                                            text = "1h 00m",
                                            style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                                        )
                                    }
                                    inner()
                                }
                            )
                            Icon(
                                imageVector = AppIcons.ChevronRight,
                                contentDescription = null,
                                tint = c.textSecondary,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(20.dp))

            Text(
                text = buildAnnotatedString {
                    withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = c.textSecondary)) {
                        append("Note for the manager ")
                    }
                    withStyle(SpanStyle(fontWeight = FontWeight.Normal, color = c.textMuted)) {
                        append("(optional)")
                    }
                },
                style = MaterialTheme.typography.titleSmall
            )
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(94.dp),
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                BasicTextField(
                    value = note,
                    onValueChange = { note = it },
                    textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                    cursorBrush = SolidColor(c.primary),
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp),
                    decorationBox = { inner ->
                        if (note.isEmpty()) {
                            Text(
                                text = "Cement bags and steel for Block B",
                                style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                            )
                        }
                        inner()
                    }
                )
            }

            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Save to today's plan",
                enabled = title.isNotBlank(),
                onClick = {
                    onSave(
                        title.trim(),
                        selectedPlaceName,
                        plannedTime.trim(),
                        estimate.trim(),
                        note.trim()
                    )
                }
            )
        }
    }
}
