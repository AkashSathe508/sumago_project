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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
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
 * 15 Check-in outside reason, rebuilt against the light mockup at 1170x2532 / 3x.
 * The mockup is a map behind a bottom sheet: warning circle and title, the reason question,
 * three quick-reason chips, an Other field, the manager-visibility note, then
 * Check in as outside at 2130..2285 (52 dp) and Cancel under it.
 */
@Composable
fun Screen15CheckInOutsideReason(
    distanceLabel: String?,
    onConfirmOutside: (String) -> Unit,
    onCancel: () -> Unit,
    onReasonChange: (String) -> Unit = {}
) {
    var selectedChip by remember { mutableStateOf<String?>(null) }
    var otherReason by remember { mutableStateOf("") }
    val otherFocus = remember { FocusRequester() }
    val effectiveReason = when {
        selectedChip == "Other" || otherReason.isNotBlank() -> otherReason.trim()
        !selectedChip.isNullOrBlank() -> selectedChip!!
        else -> ""
    }
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(c.mapBackground)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeTopInset()
                .imePadding(),
            verticalArrangement = Arrangement.Bottom
        ) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(topStart = FieldWorkTheme.radii.sheet, topEnd = FieldWorkTheme.radii.sheet),
                color = c.surface
            ) {
                Column(
                    modifier = Modifier
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 20.dp, vertical = 18.dp)
                ) {
                    Row(verticalAlignment = Alignment.Top) {
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(CircleShape)
                                .background(c.warningBg),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = AppIcons.AlertCircle,
                                contentDescription = null,
                                tint = c.warningText,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                        Spacer(Modifier.width(12.dp))
                        Column {
                            Text(
                                text = "You're ${distanceLabel ?: "outside the site limit"}",
                                style = t.cardTitle.copy(fontSize = 19.sp, fontWeight = FontWeight(700), color = c.ink)
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                text = "Check-in needs a reason.",
                                style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted)
                            )
                        }
                    }

                    Spacer(Modifier.height(20.dp))
                    Text(
                        text = "Why are you checking in away from the site?",
                        style = t.rowTitle.copy(color = c.ink)
                    )
                    Spacer(Modifier.height(12.dp))
                    @OptIn(ExperimentalLayoutApi::class)
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("Client meeting", "Traffic delay", "Material pickup").forEach { reason ->
                            QuickChip(
                                text = reason,
                                selected = selectedChip == reason,
                                onClick = {
                                    selectedChip = reason
                                    otherReason = ""
                                    onReasonChange(reason)
                                }
                            )
                        }
                        QuickChip(
                            text = "Other",
                            selected = selectedChip == "Other",
                            onClick = {
                                selectedChip = "Other"
                                onReasonChange(otherReason.trim())
                                runCatching { otherFocus.requestFocus() }
                            }
                        )
                    }

                    Spacer(Modifier.height(16.dp))
                    Text(
                        text = "Other",
                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                    )
                    Spacer(Modifier.height(8.dp))
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(96.dp),
                        shape = RoundedCornerShape(12.dp),
                        color = c.surface,
                        border = BorderStroke(1.dp, c.border)
                    ) {
                        Box(modifier = Modifier.padding(14.dp)) {
                            if (otherReason.isBlank()) {
                                Text(
                                    text = "Tell your manager what is happening",
                                    style = t.body.copy(fontSize = 14.sp, color = c.textFaint)
                                )
                            }
                            BasicTextField(
                                value = otherReason,
                                onValueChange = {
                                    otherReason = it
                                    if (it.isNotBlank()) selectedChip = "Other"
                                    onReasonChange(it.trim())
                                },
                                textStyle = t.body.copy(fontSize = 14.sp, color = c.ink),
                                cursorBrush = SolidColor(c.ink),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .focusRequester(otherFocus)
                            )
                        }
                    }

                    Spacer(Modifier.height(12.dp))
                    Text(
                        text = "Your manager sees this reason with your check-in.",
                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                    )

                    Spacer(Modifier.height(20.dp))
                    val canSubmit = effectiveReason.isNotBlank()
                    com.sumago.fieldwork.ui.components.PrimaryButton(
                        text = "Check in as outside",
                        enabled = canSubmit,
                        onClick = { onConfirmOutside(effectiveReason) }
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "Cancel",
                        style = t.rowTitle.copy(color = c.textMuted),
                        modifier = Modifier
                            .fillMaxWidth()
                            .navigationBarsPadding()
                            .clickable(onClick = onCancel)
                            .padding(vertical = 10.dp),
                        textAlign = androidx.compose.ui.text.style.TextAlign.Center
                    )
                }
            }
        }
    }
}

@Composable
private fun QuickChip(text: String, selected: Boolean = false, onClick: (() -> Unit)? = null) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .height(34.dp)
            .clip(RoundedCornerShape(17.dp))
            .background(if (selected) c.tileSky else c.surfaceVariant)
            .border(1.dp, if (selected) c.tileSky else c.border, RoundedCornerShape(17.dp))
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
            .padding(horizontal = 10.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = text,
            style = t.meta.copy(
                fontSize = 10.5.sp,
                fontWeight = if (selected) FontWeight(600) else FontWeight(400),
                color = if (selected) c.onTileSky else c.textSecondary
            )
        )
    }
}
