package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

data class PlaceItemUi(
    val name: String,
    val type: String,
    val subtitle: String,
    val icon: ImageVector,
    val tone: PillTone
)

@Composable
fun Screen22Places(
    assignedPlaces: List<PlaceItemUi>,
    taggedPlaces: List<PlaceItemUi>,
    hasUnreadNotifications: Boolean,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onPlaceClick: (PlaceItemUi) -> Unit,
    onTagPlaceClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        ScreenHeader(
            title = "Places",
            subtitle = "${assignedPlaces.size} assigned · ${taggedPlaces.size} tagged by you",
            showBell = true,
            showBellDot = hasUnreadNotifications,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = sp.screenHorizontal)
                    .height(48.dp),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = AppIcons.Search,
                        contentDescription = null,
                        tint = c.textMuted,
                        modifier = Modifier.size(18.dp)
                    )
                    Spacer(Modifier.width(10.dp))
                    Text(
                        text = "Search a place or village",
                        style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted)
                    )
                }
            }

            Spacer(Modifier.height(16.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                assignedPlaces.forEachIndexed { idx, place ->
                    PlaceRow(place.icon, place.tone, place.name, place.subtitle) {
                        onPlaceClick(place)
                    }
                    if (idx < assignedPlaces.lastIndex) {
                        CardDivider()
                    }
                }
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(
                title = "Recently tagged by you",
                trailingText = "${taggedPlaces.size} ${if (taggedPlaces.size == 1) "place" else "places"}",
                onTrailingClick = onTagPlaceClick
            )
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                taggedPlaces.forEachIndexed { idx, place ->
                    PlaceRow(place.icon, place.tone, place.name, place.subtitle) {
                        onPlaceClick(place)
                    }
                    if (idx < taggedPlaces.lastIndex) {
                        CardDivider()
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Tag a place from here",
                leadingIcon = AppIcons.MapPin,
                onClick = onTagPlaceClick
            )
        }
    }
}

@Composable
private fun PlaceRow(
    icon: ImageVector,
    tone: PillTone,
    title: String,
    subtitle: String,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 14.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        IconTile(icon = icon, tone = tone, size = 40.dp)
        Spacer(Modifier.width(14.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.SemiBold
                )
            )
            Spacer(Modifier.height(2.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        Icon(
            imageVector = AppIcons.ChevronRight,
            contentDescription = null,
            tint = c.textMuted,
            modifier = Modifier.size(18.dp)
        )
    }
}
