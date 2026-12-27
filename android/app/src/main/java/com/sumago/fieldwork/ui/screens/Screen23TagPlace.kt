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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.components.StyledMapCanvas
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen23TagPlace(
    onSave: (name: String, type: String) -> Unit,
    onCancel: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val types = listOf("Site", "Office", "Store", "Village")
    var selectedType by rememberSaveable { mutableIntStateOf(0) }
    var name by rememberSaveable { mutableStateOf("") }

    Box(modifier = Modifier.fillMaxSize()) {
        StyledMapCanvas(
            modifier = Modifier.fillMaxSize(),
            showRoute = false,
            showWater = false
        ) {
            Text(
                text = "Pathardi Phata",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier.padding(top = 188.dp, start = 108.dp)
            )
            Text(
                text = "Nashik Rd",
                style = MaterialTheme.typography.labelSmall.copy(color = c.mapLabel),
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .padding(top = 408.dp, end = 102.dp)
            )

            // Center Pin + label pill
            Column(
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 216.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = c.surface,
                    border = BorderStroke(0.5.dp, c.border),
                    modifier = Modifier.shadow(4.dp, RoundedCornerShape(10.dp), ambientColor = c.shadow, spotColor = c.shadow)
                ) {
                    Text(
                        text = "Pathardi Phata",
                        style = MaterialTheme.typography.labelMedium.copy(
                            color = c.ink,
                            fontWeight = FontWeight.Bold
                        ),
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)
                    )
                }
                Spacer(Modifier.height(6.dp))
                Icon(
                    imageVector = AppIcons.MapPin,
                    contentDescription = null,
                    tint = c.ink,
                    modifier = Modifier.size(32.dp)
                )
            }
        }

        // Bottom Sheet
        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .shadow(20.dp, RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp), ambientColor = c.shadow, spotColor = c.shadow),
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            color = c.surface
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .imePadding()
                    .padding(horizontal = 22.dp, vertical = 14.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(38.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(c.sheetHandle)
                )
                Spacer(Modifier.height(18.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Tag this place",
                            style = MaterialTheme.typography.headlineSmall.copy(color = c.ink)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "18.5210, 73.8791 · ±6 m",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    StatusPill(
                        text = "Move map to adjust",
                        tone = PillTone.Neutral,
                        outlined = true
                    )
                }

                Spacer(Modifier.height(18.dp))

                FieldLabel("Name")
                Spacer(Modifier.height(8.dp))
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(50.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Box(
                        modifier = Modifier.padding(horizontal = 16.dp),
                        contentAlignment = Alignment.CenterStart
                    ) {
                        BasicTextField(
                            value = name,
                            onValueChange = { name = it },
                            singleLine = true,
                            textStyle = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                            cursorBrush = SolidColor(c.primary),
                            modifier = Modifier.fillMaxWidth(),
                            decorationBox = { inner ->
                                if (name.isEmpty()) {
                                    Text(
                                        text = "Pathardi supplier godown",
                                        style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                                    )
                                }
                                inner()
                            }
                        )
                    }
                }

                Spacer(Modifier.height(16.dp))

                FieldLabel("Type")
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    types.forEachIndexed { idx, label ->
                        val selected = idx == selectedType
                        Surface(
                            modifier = Modifier.clickable { selectedType = idx },
                            shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
                            color = if (selected) c.blueBg else c.surface,
                            border = if (selected) null else BorderStroke(1.dp, c.border)
                        ) {
                            Text(
                                text = label,
                                style = MaterialTheme.typography.labelMedium.copy(
                                    color = if (selected) c.blueFg else c.ink,
                                    fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                                ),
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)
                            )
                        }
                    }
                }

                Spacer(Modifier.height(20.dp))

                PrimaryButton(
                    text = "Save place",
                    enabled = name.isNotBlank(),
                    onClick = { onSave(name.trim(), types[selectedType]) }
                )
                Spacer(Modifier.height(10.dp))
                SecondaryButton(text = "Cancel", onClick = onCancel)
                Spacer(Modifier.height(4.dp))
            }
        }
    }
}
