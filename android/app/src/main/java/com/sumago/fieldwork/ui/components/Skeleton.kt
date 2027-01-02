package com.sumago.fieldwork.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import kotlinx.coroutines.delay

/**
 * Delays showing a skeleton for 300ms so fast responses never flash placeholders (Doherty threshold).
 */
@Composable
fun rememberDelayedLoading(loading: Boolean, delayMs: Long = 300L): Boolean {
    var visible by remember { mutableStateOf(false) }
    LaunchedEffect(loading) {
        if (loading) {
            delay(delayMs)
            visible = true
        } else {
            visible = false
        }
    }
    return visible
}

/**
 * Theme-aware shimmer wireframe block (replaces flat pulse / spinners for loading shapes).
 */
@Composable
fun SkeletonBlock(
    modifier: Modifier = Modifier,
    height: Dp = 16.dp,
    cornerRadius: Dp = 8.dp
) {
    val c = FieldWorkTheme.colors
    val animationsOn = rememberAnimationsEnabled()
    val base = if (c.isDark) c.ink.copy(alpha = 0.09f) else c.ink.copy(alpha = 0.07f)
    val highlight = if (c.isDark) c.ink.copy(alpha = 0.20f) else c.ink.copy(alpha = 0.14f)

    if (!animationsOn) {
        Box(
            modifier = modifier
                .height(height)
                .clip(RoundedCornerShape(cornerRadius))
                .background(base)
        )
        return
    }

    val transition = rememberInfiniteTransition(label = "skeletonShimmer")
    val shift by transition.animateFloat(
        initialValue = -400f,
        targetValue = 900f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = 1250, easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shimmerX"
    )
    val brush = Brush.linearGradient(
        colors = listOf(base, highlight, base),
        start = Offset(shift, 0f),
        end = Offset(shift + 360f, 120f)
    )
    Box(
        modifier = modifier
            .height(height)
            .clip(RoundedCornerShape(cornerRadius))
            .background(brush)
    )
}

@Composable
fun SkeletonCardList(
    count: Int = 3,
    modifier: Modifier = Modifier
) {
    Column(
        modifier = modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(FieldWorkTheme.spacing.sibling)
    ) {
        repeat(count) {
            GroupedCard {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(FieldWorkTheme.spacing.cardPadding),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    SkeletonBlock(modifier = Modifier.size(36.dp), height = 36.dp, cornerRadius = 12.dp)
                    Spacer(Modifier.width(12.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        SkeletonBlock(modifier = Modifier.fillMaxWidth(0.65f), height = 16.dp)
                        Spacer(Modifier.height(6.dp))
                        SkeletonBlock(modifier = Modifier.fillMaxWidth(0.45f), height = 12.dp)
                    }
                    Spacer(Modifier.width(12.dp))
                    SkeletonBlock(modifier = Modifier.width(56.dp), height = 28.dp, cornerRadius = 999.dp)
                }
            }
        }
    }
}
