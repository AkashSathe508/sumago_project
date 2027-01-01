package com.sumago.fieldwork.ui.screens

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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.FieldMap
import com.sumago.fieldwork.ui.components.MapPoint
import com.sumago.fieldwork.ui.rememberDeviceFix
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import java.util.Locale
import kotlin.math.roundToInt

/**
 * 23 Tag place. The map is the live surface: it is centred on the device's position, the pin sits
 * at the camera centre, and the coordinate line reads that centre back. With no position the
 * screen draws no pin and prints no coordinates, because a place tag goes to a manager for review
 * and a made-up coordinate is worse than a blank one.
 */
@Composable
fun Screen23TagPlace(
    onSave: (name: String, latitude: Double, longitude: Double, kind: String) -> Unit,
    onCancel: () -> Unit,
    siteLat: Double? = null,
    siteLon: Double? = null,
    siteName: String? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var name by remember { mutableStateOf("") }
    var typeIdx by remember { mutableIntStateOf(0) }
    val types = listOf("Site", "Office", "Store", "Village")

    val fix = rememberDeviceFix()
    var centre by remember { mutableStateOf<Pair<Double, Double>?>(null) }
    var sheetHeightPx by remember { mutableIntStateOf(0) }
    val density = LocalDensity.current

    // The first fix positions the map; after that the camera centre is the truth, so panning the
    // map moves the coordinates and the pin stays put.
    LaunchedEffect(fix, siteLat, siteLon) {
        val f = fix
        if (f != null && centre == null) {
            centre = f.latitude to f.longitude
        } else if (f == null && centre == null && siteLat != null && siteLon != null) {
            // No fix of our own yet: open on the site rather than nowhere. The coordinate line
            // below says it is the site, never the device.
            centre = siteLat to siteLon
        }
    }

    val points = when {
        fix != null -> listOf(MapPoint(id = "fix", latitude = fix.latitude, longitude = fix.longitude))
        siteLat != null && siteLon != null ->
            listOf(MapPoint(id = "site", latitude = siteLat, longitude = siteLon, label = siteName ?: "Site"))
        else -> emptyList()
    }
    val sheetHeight = with(density) { sheetHeightPx.toDp() }

    Box(modifier = Modifier.fillMaxSize().background(c.mapBackground).safeTopInset()) {
        FieldMap(
            modifier = Modifier.fillMaxSize(),
            points = points,
            emptyMessage = null,
            showControls = false,
            showAttribution = false,
            showMarkers = false,
            bottomInset = sheetHeight,
            onCentreChanged = { lat, lon ->
                centre = lat to lon
            },
            overlayContent = {
                Box(modifier = Modifier.fillMaxSize()) {
                    if (fix != null) {
                        Column(
                            modifier = Modifier
                                .align(Alignment.Center)
                                .offset(y = -(sheetHeight / 2) - 16.dp),
                            horizontalAlignment = Alignment.CenterHorizontally
                        ) {
                            if (name.isNotBlank()) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = c.surface,
                                    shadowElevation = 2.dp
                                ) {
                                    Text(
                                        text = name,
                                        style = t.chip.copy(color = c.ink),
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 5.dp)
                                    )
                                }
                                Spacer(Modifier.height(6.dp))
                            }
                            // Waypoint's anchor: a dot drawn in code (soft halo, white ring,
                            // filled centre), not a pin and not a bitmap, so it holds up on
                            // camera move the same way its TodayMap dot does.
                            Box(
                                modifier = Modifier.size(34.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(CircleShape)
                                        .background(c.mapDot.copy(alpha = 0.16f))
                                )
                                Box(
                                    modifier = Modifier
                                        .size(22.dp)
                                        .clip(CircleShape)
                                        .background(c.surface)
                                )
                                Box(
                                    modifier = Modifier
                                        .size(14.dp)
                                        .clip(CircleShape)
                                        .background(c.mapDot)
                                )
                            }
                        }
                    }
                    // Licence term: stays visible, just above the sheet rather than under the
                    // status bar clock.
                    Text(
                        text = "OpenFreeMap · OpenStreetMap contributors",
                        style = t.meta.copy(fontSize = 10.sp, color = c.textFaint),
                        modifier = Modifier
                            .align(Alignment.BottomStart)
                            .offset(y = -sheetHeight)
                            .padding(start = 12.dp, bottom = 8.dp)
                    )
                }
            }
        )

        Column(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.Bottom
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .imePadding()
                    .onSizeChanged { sheetHeightPx = it.height },
                shape = RoundedCornerShape(topStart = FieldWorkTheme.radii.sheet, topEnd = FieldWorkTheme.radii.sheet),
                color = c.surface
            ) {
                Column(
                    modifier = Modifier
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 20.dp)
                        .padding(top = 14.dp, bottom = 12.dp)
                ) {
                    Box(modifier = Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                        Box(
                            modifier = Modifier
                                .width(38.dp)
                                .height(4.dp)
                                .clip(RoundedCornerShape(2.dp))
                                .background(c.sheetHandle)
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "Tag this place",
                            style = t.cardTitle.copy(fontSize = 18.sp, fontWeight = FontWeight(700), color = c.ink),
                            modifier = Modifier.weight(1f)
                        )
                        Row(
                            modifier = Modifier
                                .heightIn(min = 30.dp)
                                .clip(RoundedCornerShape(15.dp))
                                .background(c.surfaceVariant)
                                .padding(horizontal = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Move map to adjust",
                                style = t.meta.copy(fontSize = 10.5.sp, color = c.textSecondary)
                            )
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        text = coordinateLine(fix, centre, siteName),
                        style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                    )

                    Spacer(Modifier.height(14.dp))
                    FieldLabel("Name")
                    Spacer(Modifier.height(8.dp))
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp),
                        shape = RoundedCornerShape(12.dp),
                        color = c.surface,
                        border = androidx.compose.foundation.BorderStroke(1.dp, c.border)
                    ) {
                        Box(
                            modifier = Modifier.padding(horizontal = 14.dp),
                            contentAlignment = Alignment.CenterStart
                        ) {
                            androidx.compose.foundation.text.BasicTextField(
                                value = name,
                                onValueChange = { name = it },
                                singleLine = true,
                                textStyle = t.rowTitle.copy(color = c.ink),
                                cursorBrush = androidx.compose.ui.graphics.SolidColor(c.accent),
                                modifier = Modifier.fillMaxWidth(),
                                decorationBox = { inner ->
                                    if (name.isEmpty()) {
                                        Text(
                                            "Name this place",
                                            style = t.rowTitle.copy(color = c.textFaint)
                                        )
                                    }
                                    inner()
                                }
                            )
                        }
                    }

                    Spacer(Modifier.height(14.dp))
                    FieldLabel("Type")
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        types.forEachIndexed { idx, label ->
                            TypeChip(
                                label = label,
                                selected = idx == typeIdx,
                                onClick = { typeIdx = idx }
                            )
                        }
                    }

                    Spacer(Modifier.height(18.dp))
                    val canSave = name.isNotBlank() && centre != null
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .clickable(enabled = canSave) {
                                val c0 = centre
                                if (c0 != null) onSave(name.trim(), c0.first, c0.second, types[typeIdx])
                            },
                        shape = RoundedCornerShape(16.dp),
                        color = if (canSave) c.accent else c.surfaceVariant
                    ) {
                        Row(
                            modifier = Modifier.fillMaxSize(),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Save place",
                                style = t.rowTitle.copy(
                                    fontWeight = FontWeight(700),
                                    color = if (canSave) c.onAccent else c.textFaint
                                )
                            )
                        }
                    }
                    Spacer(Modifier.height(10.dp))
                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .clip(RoundedCornerShape(16.dp))
                            .clickable(onClick = onCancel),
                        shape = RoundedCornerShape(16.dp),
                        color = c.surface,
                        border = androidx.compose.foundation.BorderStroke(1.dp, c.border)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxSize(),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Cancel",
                                style = t.rowTitle.copy(fontWeight = FontWeight(600), color = c.ink)
                            )
                        }
                    }
                    Spacer(Modifier.height(24.dp))
                }
            }
        }
    }
}

/**
 * The coordinate line. No position means no numbers: "Waiting for GPS" is the honest reading when
 * permission was refused or the device has not produced a fix.
 */
private fun coordinateLine(
    fix: com.sumago.fieldwork.ui.DeviceFix?,
    centre: Pair<Double, Double>?,
    siteName: String? = null
): String {
    if (fix == null || centre == null) {
        // No fix of our own: say so, and say what the map is showing instead of a position.
        return if (siteName.isNullOrBlank()) "Waiting for GPS" else "No GPS fix · showing $siteName"
    }
    val base = String.format(Locale.US, "%.4f, %.4f", centre.first, centre.second)
    val accuracy = fix.accuracyM.roundToInt()
    return if (accuracy > 0) {
        base + String.format(Locale.US, " · ±%d m", accuracy)
    } else {
        base
    }
}

@Composable
private fun TypeChip(label: String, selected: Boolean, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val selectedBg = c.tileSky
    val selectedInk = c.onTileSky
    Row(
        modifier = Modifier
            .height(32.dp)
            .clip(RoundedCornerShape(16.dp))
            .background(if (selected) selectedBg else c.surfaceVariant)
            .border(1.dp, if (selected) selectedBg else c.border, RoundedCornerShape(16.dp))
            .clickable { onClick() }
            .padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Text(
            text = label,
            style = t.chip.copy(color = if (selected) selectedInk else c.textSecondary)
        )
    }
}
