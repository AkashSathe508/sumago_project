package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.data.PlanRow
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 16 Check-in confirmed, rebuilt against 16-check-in-confirmed-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming what the gap sits between:
 *   close button      168..293   x 48..173    (42 dp circle, 16 dp from the left)
 *   success circle    414..713   x 435..734   (100 dp mint circle, centred)
 *   circle -> title   789..847   title ink h 59 = 24 sp bold
 *   title -> meta     903..938   meta ink h 36, mono
 *   meta -> pill row  1176..1259 pill row h 84 = 28 dp
 *   pill row -> card  1344       (28 dp)
 *   NEXT UP card      1344..1656 h 313 = 104 dp, x 60..1109
 *   card -> footnote  1738..1774
 *   CTA               2262..2429 h 168 = 56 dp, x 63..1106
 */
@Composable
fun Screen16CheckInConfirmed(
    workDate: String?,
    siteName: String?,
    checkInTime: String?,
    distanceLabel: String?,
    nextPlanItem: PlanRow?,
    onStartDay: () -> Unit,
    onReviewPlan: () -> Unit,
    onClose: () -> Unit = onStartDay
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        // close
        Box(
            modifier = Modifier
                .padding(start = 16.dp, top = 12.dp)
                .size(42.dp)
                .clip(CircleShape)
                .background(c.surface)
                .border(1.dp, c.border, CircleShape)
                .clickable(onClick = onClose),
            contentAlignment = Alignment.Center
        ) {
            Icon(
                imageVector = AppIcons.Close,
                contentDescription = "Close",
                tint = c.textMuted,
                modifier = Modifier.size(18.dp)
            )
        }

        Spacer(Modifier.height(39.dp))          // close button -> success circle

        Box(
            modifier = Modifier
                .fillMaxWidth(),
            contentAlignment = Alignment.Center
        ) {
            // Items 3 and 18: the one hero moment. 600ms, scale 1 -> 1.08 -> 1 on the spec's
            // spring, a ring expanding 0.8 -> 1.6 while fading 0.35 -> 0, and a 60ms haptic as it
            // starts. Nothing loops afterwards; the summary below is static.
            val animationsOn = com.sumago.fieldwork.ui.components.rememberAnimationsEnabled()
            val scale = remember { androidx.compose.animation.core.Animatable(1f) }
            val ring = remember { androidx.compose.animation.core.Animatable(0f) }
            val view = androidx.compose.ui.platform.LocalView.current
            LaunchedEffect(Unit) {
                if (animationsOn) {
                    com.sumago.fieldwork.ui.components.SumagoHaptics.celebrate(view)
                    // Anticipation wind-up before the exaggerated celebration pop.
                    scale.animateTo(
                        0.90f,
                        androidx.compose.animation.core.tween(85, easing = com.sumago.fieldwork.ui.components.Motion.StandardAccelerate)
                    )
                    scale.animateTo(
                        1.12f,
                        androidx.compose.animation.core.spring(
                            dampingRatio = com.sumago.fieldwork.ui.components.Motion.BOUNCE_DAMPING,
                            stiffness = com.sumago.fieldwork.ui.components.Motion.BOUNCE_STIFFNESS
                        )
                    )
                    scale.animateTo(
                        1f,
                        androidx.compose.animation.core.tween(280, easing = com.sumago.fieldwork.ui.components.Motion.EmphasizedDecelerate)
                    )
                }
                ring.snapTo(0f)
                if (animationsOn) {
                    ring.animateTo(
                        1f,
                        androidx.compose.animation.core.tween(600, easing = com.sumago.fieldwork.ui.components.Motion.EmphasizedDecelerate)
                    )
                }
            }
            Box(contentAlignment = Alignment.Center) {
                Box(
                    modifier = Modifier
                        .size(100.dp)
                        .graphicsLayer {
                            val r = 0.8f + 0.8f * ring.value
                            scaleX = r
                            scaleY = r
                            alpha = 0.35f * (1f - ring.value)
                        }
                        .clip(CircleShape)
                        .background(c.tileMint)
                )
                Box(
                    modifier = Modifier
                        .size(100.dp)
                        .graphicsLayer {
                            scaleX = scale.value
                            scaleY = scale.value
                        }
                        .clip(CircleShape)
                        .background(c.tileMint),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = AppIcons.Check,
                        contentDescription = null,
                        tint = c.onTileMint,
                        modifier = Modifier.size(44.dp)
                    )
                }
            }
        }

        Spacer(Modifier.height(25.dp))          // circle -> title
        Text(
            text = "Checked in",
            style = t.screenTitle.copy(fontSize = 24.sp, lineHeight = 28.sp, color = c.ink),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )

        Spacer(Modifier.height(6.dp))           // title -> meta
        Text(
            text = listOfNotNull(checkInTime, siteName).joinToString(" · "),
            style = t.meta.copy(fontSize = 12.sp, color = c.textMuted),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )

        Spacer(Modifier.height(80.dp))          // meta -> pill row

        @OptIn(ExperimentalLayoutApi::class)
        FlowRow(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            if (distanceLabel != null) {
                InfoPill(icon = AppIcons.MapPin, text = distanceLabel)
            }
            InfoPill(icon = AppIcons.Camera, text = "Selfie saved")
        }

        Spacer(Modifier.height(28.dp))          // pill row -> NEXT UP card

        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp)
                .clip(RoundedCornerShape(8.dp))
                .clickable(enabled = nextPlanItem != null, onClick = onReviewPlan),
            shape = RoundedCornerShape(FieldWorkTheme.radii.lg),
            color = c.surface,
            border = androidx.compose.foundation.BorderStroke(1.dp, c.border)
        ) {
            Column(modifier = Modifier.padding(horizontal = 17.dp, vertical = 14.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "NEXT UP",
                        style = t.meta.copy(
                            fontSize = 10.sp,
                            letterSpacing = 0.08.em,
                            fontWeight = FontWeight(600),
                            color = c.textMuted
                        ),
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(8.dp))
                if (nextPlanItem != null) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .size(34.dp)
                                .clip(RoundedCornerShape(11.dp))
                                .background(if (nextPlanItem.status.equals("Done", true)) c.tileMint else c.tileSky),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (nextPlanItem.status.equals("Done", true)) AppIcons.Check else AppIcons.Clock,
                                contentDescription = null,
                                tint = if (nextPlanItem.status.equals("Done", true)) c.onTileMint else c.onTileSky,
                                modifier = Modifier.size(18.dp)
                            )
                        }
                        Spacer(Modifier.width(13.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = nextPlanItem.title,
                                style = t.rowTitle.copy(color = c.ink),
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                text = nextPlanItem.timeLabel,
                                style = t.meta.copy(color = c.textMuted),
                                maxLines = 1
                            )
                        }
                        Icon(
                            imageVector = AppIcons.ChevronRight,
                            contentDescription = null,
                            tint = c.textFaint,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                } else {
                    Text(
                        text = "No plan items left today",
                        style = t.rowTitle.copy(color = c.textMuted)
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .navigationBarsPadding()
                .padding(start = 21.dp, end = 21.dp, bottom = 24.dp)
        ) {
            PrimaryButton(
                text = "Done",
                onClick = onStartDay,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
private fun InfoPill(icon: androidx.compose.ui.graphics.vector.ImageVector, text: String) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Row(
        modifier = Modifier
            .height(28.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(14.dp))
            .padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = c.textMuted,
            modifier = Modifier.size(13.dp)
        )
        Spacer(Modifier.width(6.dp))
        Text(
            text = text,
            style = t.meta.copy(fontSize = 11.sp, color = c.textSecondary),
            maxLines = 1,
            softWrap = false
        )
    }
}
