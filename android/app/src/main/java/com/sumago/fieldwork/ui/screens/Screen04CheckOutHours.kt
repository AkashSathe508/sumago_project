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
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import java.time.LocalTime
import java.time.format.DateTimeFormatter

/**
 * 04 Check out, rebuilt against 04-check-out-hours--light-2ec67a1b.png at 1170x2532 / 3x.
 *
 * Measured off the mockup (mock px, /3 for dp), each label naming the gap it sits between:
 *   status bar           0..90
 *   top bar row        108..234   h 42 dp, chevron at x 100, title ink 171..210 (18 sp bold),
 *                                 "On duty" pill x 800..1109, h 74 = 25 dp, r 12 dp
 *   bar -> hero card   234..276   (14 dp)
 *   hero card          276..814   h 538 = 179 dp, x 60..1109, r 73 px = 24 dp
 *     date line ink    352..385   (14 sp, muted, centred)
 *     hours ink        444..545   (46 sp bold, ink, centred)
 *     in/out ink       601..628   (14 sp, muted, centred)
 *     chips            686..760   h 25 dp, mint x 304..640, blue x 666..864, gap 8 dp
 *   card -> stat card  814..875   (20 dp)
 *   stat card          875..1689  four rows of 201 px = 67 dp, hairlines at 1077/1281/1485,
 *                                 label ink 16 sp bold, sub 13 sp muted, value 16 sp bold
 *   stat -> warning    1689..1744 (18 dp)
 *   warning card       1744..2026 h 94 dp, r 20 dp, amber tile 34 dp r 10 dp at x 111,
 *                                 title ink 1817..1852, body 15 sp muted, line pitch 19 dp
 *   warning -> foot    2026..2088 (20 dp)
 *   footnote           2088..2173 two lines 15 sp muted, pin at x 65, text at x 110
 *   hairline           2273       full width
 *   CTA                2316..2471 h 52 dp, r 16 dp, "Check out at HH:MM"
 *
 * Data honesty: distance travelled, outside check-ins and photos with location have no backend
 * column in Module 1, so those three rows render "—" with an explicit "nothing recorded" sub-line
 * instead of a number. Plan completed comes from the real plan rows; logs submitted from the
 * employee's work-log rows for today. The mockup's "6 photos" chip is omitted for the same reason.
 */
@Composable
fun Screen04CheckOutHours(
    workDate: String?,
    siteName: String?,
    checkInTime: String?,
    checkOutTime: String?,
    hoursLabel: String?,
    planDoneCount: Int,
    planTotalCount: Int,
    logsSubmitted: Int,
    onBack: () -> Unit,
    onCheckOut: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    val checkedIn = checkInTime != null
    val dateLine = listOfNotNull(workDate?.takeIf { it.isNotBlank() }, siteName?.takeIf { it.isNotBlank() })
        .joinToString(" · ")
    val inOutLine = when {
        checkInTime == null -> "Not checked in yet"
        checkOutTime == null -> "$checkInTime in · not out yet"
        else -> "$checkInTime in · $checkOutTime out"
    }
    val clockNow = remember { LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm")) }
    val planPercent = if (planTotalCount > 0) {
        Math.round(planDoneCount * 100.0 / planTotalCount).toInt()
    } else {
        null
    }
    val missingPlanItems = (planTotalCount - planDoneCount).coerceAtLeast(0)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        // top bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 16.dp, end = 20.dp, top = 13.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .clickable(onClick = onBack),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = AppIcons.ChevronLeft,
                    contentDescription = "Back",
                    tint = c.ink,
                    modifier = Modifier.size(22.dp)
                )
            }
            Spacer(Modifier.width(8.dp))
            Text(
                text = "Check out",
                style = t.cardTitle.copy(fontSize = 17.5.sp, fontWeight = FontWeight(700), color = c.ink),
                modifier = Modifier.weight(1f)
            )
            Box(
                modifier = Modifier
                    .heightIn(min = 25.dp)
                    .clip(RoundedCornerShape(13.dp))
                    .background(if (checkedIn) c.tileMint else c.surfaceVariant)
                    .padding(horizontal = 13.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = when {
                        !checkedIn -> "Not checked in"
                        hoursLabel != null -> "On duty $hoursLabel"
                        else -> "Checked in"
                    },
                    style = t.meta.copy(
                        fontSize = 10.5.sp,
                        fontWeight = FontWeight(600),
                        color = if (checkedIn) MintChipInk else c.textMuted
                    )
                )
            }
        }

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(7.dp))       // bar -> hero card
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(24.dp),
                color = c.surface
            ) {
                Column(
                    modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 22.dp, bottom = 22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = dateLine,
                        style = t.body.copy(fontSize = 14.sp, fontWeight = FontWeight(500), color = c.textMuted)
                    )
                    Spacer(Modifier.height(5.dp))
                    Text(
                        text = hoursLabel ?: "0h 00m",
                        style = t.screenTitle.copy(
                            fontSize = 46.sp,
                            lineHeight = 52.sp,
                            letterSpacing = (-0.03).em,
                            color = c.ink
                        )
                    )
                    Spacer(Modifier.height(5.dp))
                    Text(
                        text = inOutLine,
                        style = t.body.copy(fontSize = 12.sp, fontWeight = FontWeight(500), color = c.textMuted)
                    )
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        CountChip(text = "$logsSubmitted logs submitted", mint = true)
                        // "6 photos" from the mockup is omitted: Module 1 has no photo store, so any
                        // number here would be invented. Recorded as a content-driven delta.
                    }
                }
            }

            Spacer(Modifier.height(15.dp))      // hero card -> stat card
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 20.dp),
                shape = RoundedCornerShape(20.dp),
                color = c.surface
            ) {
                Column(modifier = Modifier.padding(horizontal = 17.dp)) {
                    StatRow(
                        label = "Distance travelled",
                        sub = "No distance recorded",
                        value = "—"
                    )
                    RowDivider()
                    StatRow(
                        label = "Plan completed",
                        sub = if (planTotalCount > 0) {
                            "$planDoneCount of $planTotalCount items"
                        } else {
                            "No plan items today"
                        },
                        value = planPercent?.let { "$it%" } ?: "—"
                    )
                    RowDivider()
                    StatRow(
                        label = "Outside check-in",
                        sub = "No outside check-in recorded",
                        value = "—"
                    )
                    RowDivider()
                    StatRow(
                        label = "Photos with location",
                        sub = "No photos recorded",
                        value = "—"
                    )
                }
            }

            if (missingPlanItems > 0) {
                Spacer(Modifier.height(18.dp))      // stat card -> warning
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    shape = RoundedCornerShape(20.dp),
                    color = c.surface
                ) {
                    Row(modifier = Modifier.padding(start = 17.dp, end = 20.dp, top = 16.dp, bottom = 18.dp)) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(AmberTile),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = AppIcons.AlertTriangle,
                                contentDescription = null,
                                tint = AmberTileInk,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Spacer(Modifier.width(13.dp))
                        Column {
                            Text(
                                text = if (missingPlanItems == 1) {
                                    "One plan item not logged"
                                } else {
                                    "$missingPlanItems plan items not logged"
                                },
                                style = t.rowTitle.copy(
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight(700),
                                    color = c.ink
                                )
                            )
                            Spacer(Modifier.height(6.dp))
                            Text(
                                text = "Your manager can still approve the day.",
                                style = t.body.copy(
                                    fontSize = 12.sp,
                                    lineHeight = 19.sp,
                                    fontWeight = FontWeight(500),
                                    color = c.textMuted
                                )
                            )
                        }
                    }
                }
            }

            Spacer(Modifier.height(24.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(1.dp)
                .background(c.divider)
        )
        Box(modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 14.dp, bottom = 20.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(onClick = onCheckOut),
                shape = RoundedCornerShape(16.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Check out at $clockNow",
                        style = t.rowTitle.copy(fontSize = 17.sp, fontWeight = FontWeight(700), color = c.onAccent)
                    )
                }
            }
        }
    }
}

/** Chip text colours sampled off the 04 mockup (mint chip, pale-blue chip). */
private val MintChipInk = Color(0xFF0D5540)
private val AmberTile = Color(0xFFFBE3B8)
private val AmberTileInk = Color(0xFF6B4406)

@Composable
private fun CountChip(text: String, mint: Boolean) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Box(
        modifier = Modifier
            .heightIn(min = 25.dp)
            .clip(RoundedCornerShape(13.dp))
            .background(if (mint) c.tileMint else c.tileSky)
            .padding(horizontal = 12.dp),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            style = t.meta.copy(
                fontSize = 10.5.sp,
                fontWeight = FontWeight(600),
                color = if (mint) MintChipInk else SkyChipInk
            )
        )
    }
}

private val SkyChipInk = Color(0xFF0E4467)

@Composable
private fun StatRow(label: String, sub: String, value: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .height(67.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = label,
                style = t.rowTitle.copy(fontSize = 15.5.sp, fontWeight = FontWeight(700), color = c.ink)
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = sub,
                style = t.body.copy(fontSize = 12.sp, fontWeight = FontWeight(500), color = c.textMuted)
            )
        }
        Spacer(Modifier.width(12.dp))
        Text(
            text = value,
            style = t.rowTitle.copy(fontSize = 15.5.sp, fontWeight = FontWeight(700), color = c.ink)
        )
    }
}

@Composable
private fun RowDivider() {
    Box(
        modifier = Modifier
            .fillMaxWidth()
            .height(1.dp)
            .background(FieldWorkTheme.colors.divider)
    )
}
