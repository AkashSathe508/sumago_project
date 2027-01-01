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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/** One saved place. UI model only; there is no places table exposed to the app. */
data class PlaceRowUi(
    val id: String,
    val name: String,
    val meta: String,
    val tone: Int = 0,     // 0 sky, 1 lilac, 2 mint, 3 neutral
    val recent: Boolean = false
)

/**
 * 22 Places, rebuilt against the light mockup at 1170x2532 / 3x.
 * Header with the assigned line, search field, assigned list card, Recently tagged by you with
 * its count, the tagged rows, and Tag a place from here at 2268..2435 (56 dp).
 */
@Composable
fun Screen22Places(
    onBack: () -> Unit,
    assignedCount: Int = 0,
    taggedCount: Int = 0,
    places: List<PlaceRowUi> = emptyList(),
    recent: List<PlaceRowUi> = emptyList(),
    onPlaceClick: (String) -> Unit = {},
    onTagPlace: () -> Unit = {},
    hasUnreadNotifications: Boolean = false,
    onBellClick: () -> Unit = {},
    onAvatarClick: () -> Unit = {},
    avatarInitials: String = ""
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var query by remember { mutableStateOf("") }
    val filteredPlaces = if (query.isBlank()) places else places.filter {
        it.name.contains(query, ignoreCase = true) || it.meta.contains(query, ignoreCase = true)
    }
    val filteredRecent = if (query.isBlank()) recent else recent.filter {
        it.name.contains(query, ignoreCase = true) || it.meta.contains(query, ignoreCase = true)
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        ScreenHeader(
            title = "Places",
            titleSize = 22.sp,
            topPadding = 5.dp,
            subtitle = "$assignedCount assigned · $taggedCount tagged by you",
            showBell = true,
            showBellDot = hasUnreadNotifications,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick,
            avatarInitials = avatarInitials
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(14.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp)
                    .height(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(c.surface)
                    .border(1.dp, c.border, RoundedCornerShape(14.dp))
                    .padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(AppIcons.Search, null, tint = c.textMuted, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(10.dp))
                BasicTextField(
                    value = query,
                    onValueChange = { query = it },
                    singleLine = true,
                    textStyle = t.rowTitle.copy(color = c.ink),
                    cursorBrush = SolidColor(c.accent),
                    modifier = Modifier.weight(1f),
                    decorationBox = { inner ->
                        if (query.isEmpty()) {
                            Text(
                                text = "Search a place or village",
                                style = t.rowTitle.copy(color = c.textFaint)
                            )
                        }
                        inner()
                    }
                )
            }

            Spacer(Modifier.height(16.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    if (filteredPlaces.isEmpty()) {
                        Box(modifier = Modifier.padding(vertical = 22.dp)) {
                            Text(
                                text = if (query.isBlank()) "No places assigned yet" else "No matching places",
                                style = t.rowTitle.copy(color = c.textMuted)
                            )
                        }
                    } else {
                        filteredPlaces.forEachIndexed { idx, p ->
                            PlaceRow(p) { onPlaceClick(p.id) }
                            if (idx < filteredPlaces.lastIndex) Divider()
                        }
                    }
                }
            }

            Spacer(Modifier.height(20.dp))
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "Recently tagged by you",
                    style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = c.ink),
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = if (filteredRecent.size == 1) "1 place" else "${filteredRecent.size} places",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
            Spacer(Modifier.height(10.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Column(modifier = Modifier.padding(horizontal = 16.dp)) {
                    if (filteredRecent.isEmpty()) {
                        Box(modifier = Modifier.padding(vertical = 22.dp)) {
                            Text(
                                text = if (query.isBlank()) "Nothing tagged yet" else "No matching tagged places",
                                style = t.rowTitle.copy(color = c.textMuted)
                            )
                        }
                    } else {
                        filteredRecent.forEachIndexed { idx, p ->
                            PlaceRow(p) { onPlaceClick(p.id) }
                            if (idx < filteredRecent.lastIndex) Divider()
                        }
                    }
                }
            }
            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .background(c.background)
                .padding(horizontal = 20.dp, vertical = 16.dp)
        ) {
            com.sumago.fieldwork.ui.components.PrimaryButton(
                text = "Tag a place from here",
                leadingIcon = AppIcons.MapPin,
                onClick = onTagPlace
            )
        }
    }
}

@Composable
private fun PlaceRow(place: PlaceRowUi, onClick: () -> Unit) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = when (place.tone % 4) {
        0 -> c.tileSky to c.onTileSky
        1 -> c.tileLilac to c.onTileLilac
        2 -> c.tileMint to c.onTileMint
        else -> c.warningBg to c.warningText
    }
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(64.dp)
            .clickable(onClick = onClick),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(11.dp))
                .background(bg),
            contentAlignment = Alignment.Center
        ) {
            Icon(AppIcons.MapPin, null, tint = fg, modifier = Modifier.size(17.dp))
        }
        Spacer(Modifier.width(13.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = place.name,
                style = t.rowTitle.copy(color = c.ink),
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = place.meta,
                style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                maxLines = 1
            )
        }
        Icon(AppIcons.ChevronRight, null, tint = c.textFaint, modifier = Modifier.size(16.dp))
    }
}

@Composable
private fun Divider() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(1.dp)
            .background(FieldWorkTheme.colors.divider)
    )
}
