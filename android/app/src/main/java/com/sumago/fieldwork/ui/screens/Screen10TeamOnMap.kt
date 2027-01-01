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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.Icon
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
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.FieldMap
import com.sumago.fieldwork.ui.components.NeutralRow
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 10 Team on map — LAYOUT FROZEN per Section 3:
 * search bar at top, map, zoom controls on the right, team sheet above bottom nav.
 * Only typography and colour tokens are updated.
 */
@Composable
fun Screen10TeamOnMap(
    onTeammateClick: () -> Unit,
    points: List<com.sumago.fieldwork.ui.components.MapPoint> = emptyList(),
    updatedLabel: String? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var query by rememberSaveable { mutableStateOf("") }
    var sortByName by rememberSaveable { mutableStateOf(false) }
    val filteredPoints = (if (query.isBlank()) points else points.filter {
        it.label.contains(query, ignoreCase = true)
    }).let { list -> if (sortByName) list.sortedBy { it.label.lowercase() } else list }
    val formattedUpdated = updatedLabel?.let { iso ->
        runCatching {
            java.time.OffsetDateTime.parse(iso)
                .atZoneSameInstant(java.time.ZoneId.of("Asia/Kolkata"))
                .format(java.time.format.DateTimeFormatter.ofPattern("d MMM, HH:mm", java.util.Locale.ENGLISH))
        }.getOrElse { iso.take(16).replace("T", " ") }
    }

    Box(modifier = Modifier.fillMaxSize().background(c.mapBackground)) {
        FieldMap(
            modifier = Modifier.fillMaxSize(),
            points = filteredPoints,
            emptyMessage = null,
            bottomControlsPadding = 160.dp
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .safeTopInset()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.controlBorder)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = AppIcons.Search,
                            contentDescription = null,
                            tint = c.textFaint,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(10.dp))
                        BasicTextField(
                            value = query,
                            onValueChange = { query = it },
                            singleLine = true,
                            textStyle = t.body.copy(color = c.ink),
                            cursorBrush = SolidColor(c.accent),
                            modifier = Modifier.fillMaxWidth(),
                            decorationBox = { inner ->
                                if (query.isEmpty()) {
                                    Text(
                                        text = "Find a teammate",
                                        style = t.body.copy(color = c.textFaint)
                                    )
                                }
                                inner()
                            }
                        )
                    }
                }
                Surface(
                    modifier = Modifier
                        .size(48.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .clickable { sortByName = !sortByName },
                    shape = RoundedCornerShape(14.dp),
                    color = if (sortByName) c.tileSky else c.surface,
                    border = BorderStroke(1.dp, if (sortByName) c.accent else c.controlBorder)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = AppIcons.Filter,
                            contentDescription = if (sortByName) "Sorted A–Z" else "Sort A–Z",
                            tint = if (sortByName) c.onTileSky else c.ink,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }
        }

        Surface(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth(),
            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.border)
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .align(Alignment.CenterHorizontally)
                        .width(38.dp)
                        .height(4.dp)
                        .clip(RoundedCornerShape(2.dp))
                        .background(c.sheetHandle)
                )
                Spacer(Modifier.height(12.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text(
                            text = "Team on site",
                            style = t.heroFigure.copy(color = c.ink)
                        )
                        Spacer(Modifier.height(3.dp))
                        Text(
                            text = buildString {
                                append(filteredPoints.size.toString())
                                append(if (filteredPoints.size == 1) " person on the map" else " people on the map")
                                append(" · ")
                                append(formattedUpdated?.let { "updated $it" } ?: "no update yet")
                            },
                            style = t.meta.copy(color = c.textFaint)
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 220.dp)
                        .verticalScroll(rememberScrollState())
                ) {
                    if (filteredPoints.isNotEmpty()) {
                        filteredPoints.forEach { pt ->
                            NeutralRow(
                                title = pt.label.ifBlank { "Teammate" },
                                leadingIcon = AppIcons.Users,
                                showChevron = true,
                                onClick = onTeammateClick
                            )
                        }
                    } else if (query.isNotBlank()) {
                        Text(
                            text = "No teammates match \"$query\"",
                            style = t.meta.copy(color = c.textMuted),
                            modifier = Modifier.padding(horizontal = 20.dp, vertical = 10.dp)
                        )
                    }
                    NeutralRow(
                        title = "My day",
                        leadingIcon = AppIcons.NavigationArrow,
                        showChevron = true,
                        onClick = onTeammateClick
                    )
                }
            }
        }
    }
}
