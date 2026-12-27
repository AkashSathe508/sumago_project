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
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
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
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

data class PlanItemUi(
    val title: String,
    val subtitle: String,
    val homeSubtitle: String,
    val status: String,
    val isMorning: Boolean,
    val note: String = ""
)

@Composable
fun Screen05DailyPlan(
    planItems: List<PlanItemUi>,
    hasUnreadNotifications: Boolean,
    onAddPlanItem: () -> Unit,
    onPlanItemClick: () -> Unit,
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val days = listOf(
        "WED" to "23",
        "THU" to "24",
        "FRI" to "25",
        "SAT" to "26",
        "SUN" to "27",
        "MON" to "28",
        "TUE" to "29"
    )
    var selectedDay by remember { mutableIntStateOf(3) }
    val morningItems = planItems.filter { it.isMorning }
    val afternoonItems = planItems.filterNot { it.isMorning }
    val doneCount = planItems.count { it.status == "Done" }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
    ) {
        ScreenHeader(
            title = "Daily plan",
            subtitle = "Sat 26 Dec · $doneCount of ${planItems.size} done",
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
            // Week strip
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = sp.screenHorizontal, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                days.forEachIndexed { idx, (label, num) ->
                    val selected = idx == selectedDay
                    val mutedDay = idx == 2 || idx == 4
                    Column(
                        modifier = Modifier.weight(1f),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelSmall.copy(
                                color = if (selected) c.ink else c.textMuted,
                                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                            )
                        )
                        Spacer(Modifier.height(6.dp))
                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(46.dp)
                                .clip(RoundedCornerShape(13.dp))
                                .clickable { selectedDay = idx },
                            shape = RoundedCornerShape(13.dp),
                            color = if (selected) c.selectedChipBg else c.surface,
                            border = if (selected) null else BorderStroke(1.dp, c.border)
                        ) {
                            Box(contentAlignment = Alignment.Center) {
                                Text(
                                    text = num,
                                    style = MaterialTheme.typography.titleMedium.copy(
                                        color = when {
                                            selected -> c.selectedChipFg
                                            mutedDay -> c.textMuted.copy(alpha = 0.7f)
                                            else -> c.ink
                                        },
                                        fontWeight = FontWeight.Bold
                                    )
                                )
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.height(20.dp))

            SectionTitleRow(
                title = "Morning",
                trailingPill = {
                    StatusPill(
                        text = "${morningItems.size} ${if (morningItems.size == 1) "item" else "items"}",
                        tone = PillTone.Neutral,
                        outlined = true
                    )
                }
            )
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                morningItems.forEachIndexed { idx, item ->
                    val (icon, iconTone, pillTone, outlined) = planVisuals(item.status)
                    PlanRow(
                        icon = icon,
                        tone = iconTone,
                        title = item.title,
                        subtitle = item.subtitle,
                        pillText = item.status,
                        pillTone = pillTone,
                        outlinedPill = outlined,
                        onClick = onPlanItemClick
                    )
                    if (idx < morningItems.lastIndex) {
                        CardDivider()
                    }
                }
            }

            Spacer(Modifier.height(22.dp))

            SectionTitleRow(
                title = "Afternoon",
                trailingPill = {
                    StatusPill(
                        text = "${afternoonItems.size} ${if (afternoonItems.size == 1) "item" else "items"}",
                        tone = PillTone.Neutral,
                        outlined = true
                    )
                }
            )
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                afternoonItems.forEach { item ->
                    val (icon, iconTone, pillTone, outlined) = planVisuals(item.status)
                    PlanRow(
                        icon = icon,
                        tone = iconTone,
                        title = item.title,
                        subtitle = item.subtitle,
                        pillText = item.status,
                        pillTone = pillTone,
                        outlinedPill = outlined,
                        onClick = onPlanItemClick
                    )
                    CardDivider()
                }
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable(onClick = onAddPlanItem)
                        .padding(horizontal = 18.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    val dashColor = c.border
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .drawBehind {
                                drawRoundRect(
                                    color = dashColor,
                                    cornerRadius = CornerRadius(12.dp.toPx()),
                                    style = Stroke(
                                        width = 1.4.dp.toPx(),
                                        pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f))
                                    )
                                )
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = AppIcons.Plus,
                            contentDescription = "Add",
                            tint = c.textMuted,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                    Spacer(Modifier.width(14.dp))
                    Text(
                        text = "Add a plan item",
                        style = MaterialTheme.typography.titleMedium.copy(
                            color = c.textSecondary,
                            fontWeight = FontWeight.Medium
                        )
                    )
                }
            }

            Spacer(Modifier.height(16.dp))

            Text(
                text = "Plan items are visible to your manager as soon as you add them.",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                modifier = Modifier.padding(horizontal = sp.screenHorizontal)
            )

            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Add plan item",
                leadingIcon = AppIcons.Plus,
                onClick = onAddPlanItem
            )
        }
    }
}

@Composable
private fun PlanRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    tone: PillTone,
    title: String,
    subtitle: String,
    pillText: String,
    pillTone: PillTone,
    outlinedPill: Boolean = false,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .padding(horizontal = 18.dp, vertical = 16.dp),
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
            Spacer(Modifier.height(3.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        Spacer(Modifier.width(8.dp))
        StatusPill(text = pillText, tone = pillTone, outlined = outlinedPill)
    }
}

private data class PlanVisuals(
    val icon: androidx.compose.ui.graphics.vector.ImageVector,
    val iconTone: PillTone,
    val pillTone: PillTone,
    val outlinedPill: Boolean
)

private fun planVisuals(status: String): PlanVisuals = when (status) {
    "Done" -> PlanVisuals(AppIcons.Check, PillTone.Green, PillTone.Green, false)
    "Next" -> PlanVisuals(AppIcons.NavigationArrow, PillTone.Blue, PillTone.Blue, false)
    else -> PlanVisuals(AppIcons.Flag, PillTone.Neutral, PillTone.Neutral, true)
}
