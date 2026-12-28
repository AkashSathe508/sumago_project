package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * Plain single-line input for the add-plan-item and field-meeting forms. Screens in this package
 * call it unqualified, so it lives here as well as in ui.components.
 */
@Composable
fun SimpleInputField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String = "",
    modifier: Modifier = Modifier
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Box(
        modifier = modifier
            .fillMaxWidth()
            .height(52.dp)
            .clip(RoundedCornerShape(12.dp))
            .background(c.surface)
            .border(1.dp, c.border, RoundedCornerShape(12.dp))
            .padding(horizontal = 14.dp),
        contentAlignment = Alignment.CenterStart
    ) {
        androidx.compose.foundation.text.BasicTextField(
            value = value,
            onValueChange = onValueChange,
            singleLine = true,
            textStyle = t.rowTitle.copy(color = c.ink),
            cursorBrush = androidx.compose.ui.graphics.SolidColor(c.navActive),
            modifier = Modifier.fillMaxWidth(),
            decorationBox = { inner ->
                if (value.isEmpty() && hint.isNotEmpty()) {
                    Text(hint, style = t.rowTitle.copy(color = c.textFaint))
                }
                inner()
            }
        )
    }
}

/** Small caps field label used by the form screens. */
@Composable
fun FieldLabel(text: String, padded: Boolean = false) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    // Mockup spec: labels are Inter SemiBold 12 sp in textSecondary, aligned to the field's
    // left edge. Callers that sit inside an already padded column pass padded = false.
    androidx.compose.material3.Text(
        text = text,
        style = t.chip.copy(
            fontWeight = FontWeight(680),
            letterSpacing = 0.sp,
            color = c.textSecondary
        ),
        modifier = if (padded) Modifier.padding(horizontal = 20.dp) else Modifier
    )
}
