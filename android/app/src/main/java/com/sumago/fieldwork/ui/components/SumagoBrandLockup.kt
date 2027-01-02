package com.sumago.fieldwork.ui.components

import android.os.Build
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.R
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * Unified horizontal Sumago brand lockup matching the sign-in mockups 1:1:
 * 3D chrome/red sphere + cropped official "Sumago" wordmark (red in light mode, white in dark).
 *
 * Designed to animate together as a single rigid unit during the splash-to-sign-in glide.
 */
@Composable
fun SumagoBrandLockup(
    modifier: Modifier = Modifier,
    sphereSize: Dp = 52.dp,
    wordmarkHeight: Dp = 24.dp,
    gap: Dp = 14.dp,
    sphereAlpha: Float = 1f,
    sphereScale: Float = 1f,
    sphereBlurDp: Dp = 0.dp,
    redReveal: Float = 1f,
    wordmarkReveal: Float = 1f
) {
    val c = FieldWorkTheme.colors
    // Aspect ratio of cropped res/drawable-nodpi/sumago_wordmark.png (1018 x 192).
    val wordmarkWidth = wordmarkHeight * (1018f / 192f)
    val grayscaleFilter = ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(0f) })
    val wordmarkTint = if (c.isDark) ColorFilter.tint(Color.White, BlendMode.SrcIn) else null
    val clampedRed = redReveal.coerceIn(0f, 1f)
    val clampedWordmark = wordmarkReveal.coerceIn(0f, 1f)

    val blurModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && sphereBlurDp > 0.dp) {
        Modifier.blur(sphereBlurDp)
    } else {
        Modifier
    }

    Row(
        modifier = modifier.graphicsLayer {
            // While the wordmark wipes in (0 -> 1), keep the sphere visually centered; once
            // revealed (1.0), the full horizontal lockup is dead-center and glides upward together.
            val shiftPx = ((wordmarkWidth + gap) / 2f).toPx()
            translationX = shiftPx * (1f - clampedWordmark)
        },
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(sphereSize)
                .graphicsLayer {
                    alpha = sphereAlpha.coerceIn(0f, 1f)
                    scaleX = sphereScale
                    scaleY = sphereScale
                }
                .then(blurModifier),
            contentAlignment = Alignment.Center
        ) {
            if (clampedRed < 0.999f) {
                Image(
                    painter = painterResource(id = R.drawable.sumago_logo),
                    contentDescription = null,
                    contentScale = ContentScale.Fit,
                    colorFilter = grayscaleFilter,
                    modifier = Modifier.matchParentSize()
                )
            }
            if (clampedRed > 0.001f) {
                Image(
                    painter = painterResource(id = R.drawable.sumago_logo),
                    contentDescription = "Sumago",
                    contentScale = ContentScale.Fit,
                    modifier = Modifier
                        .matchParentSize()
                        .drawWithContent {
                            clipRect(bottom = size.height * clampedRed) {
                                this@drawWithContent.drawContent()
                            }
                        }
                )
            }
        }

        Spacer(Modifier.width(gap))

        Box(
            modifier = Modifier
                .width(wordmarkWidth)
                .height(wordmarkHeight)
                .graphicsLayer {
                    compositingStrategy = CompositingStrategy.Offscreen
                }
                .drawWithContent {
                    if (clampedWordmark <= 0.001f) return@drawWithContent
                    drawContent()
                    if (clampedWordmark < 0.999f) {
                        val edge = (clampedWordmark * 1.12f).coerceIn(0f, 1.12f)
                        val softStart = (edge - 0.14f).coerceAtLeast(0f)
                        val softEnd = edge.coerceAtMost(1f)
                        drawRect(
                            brush = Brush.horizontalGradient(
                                colorStops = arrayOf(
                                    0f to Color.White,
                                    softStart to Color.White,
                                    softEnd to Color.Transparent,
                                    1f to Color.Transparent
                                )
                            ),
                            blendMode = BlendMode.DstIn
                        )
                    }
                },
            contentAlignment = Alignment.CenterStart
        ) {
            Image(
                painter = painterResource(id = R.drawable.sumago_wordmark),
                contentDescription = "Sumago",
                contentScale = ContentScale.Fit,
                colorFilter = wordmarkTint,
                modifier = Modifier
                    .width(wordmarkWidth)
                    .height(wordmarkHeight)
            )
        }
    }
}
