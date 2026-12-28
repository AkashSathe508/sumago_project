package com.sumago.fieldwork.ui.components

import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.displayCutout
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier

/**
 * Top inset for every screen: status bar union display cutout.
 *
 * Replaces statusBarsPadding(), which only knew about the status bar. The union also carries the
 * cutout's horizontal insets, so a waterfall/side cutout in landscape cannot clip a header. The
 * union is zero on the sides when the cutout is only a top notch.
 */
@Composable
fun Modifier.safeTopInset(): Modifier = windowInsetsPadding(
    WindowInsets.statusBars.union(WindowInsets.displayCutout)
)