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
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.text.input.VisualTransformation

@Composable
fun SimpleInputField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String = "",
    modifier: Modifier = Modifier,
    visualTransformation: VisualTransformation = VisualTransformation.None,
    keyboardOptions: KeyboardOptions = KeyboardOptions.Default,
    keyboardActions: KeyboardActions = KeyboardActions.Default,
    enabled: Boolean = true,
    isError: Boolean = false,
    trailing: (@Composable () -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    var focused by remember { mutableStateOf(false) }
    val borderColor = when {
        isError -> c.error
        focused -> c.accent
        else -> c.controlBorder
    }
    Row(
        modifier = modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp)
            .clip(RoundedCornerShape(FieldWorkTheme.radii.iconButton))
            .background(if (enabled) c.surface else c.surfaceVariant)
            .border(if (focused || isError) 1.5.dp else 1.dp, borderColor, RoundedCornerShape(FieldWorkTheme.radii.iconButton))
            .padding(start = 14.dp, end = if (trailing != null) 2.dp else 14.dp, top = 8.dp, bottom = 8.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier.weight(1f),
            contentAlignment = Alignment.CenterStart
        ) {
            androidx.compose.foundation.text.BasicTextField(
                value = value,
                onValueChange = onValueChange,
                enabled = enabled,
                singleLine = true,
                textStyle = t.rowTitle.copy(color = if (enabled) c.ink else c.textMuted),
                cursorBrush = androidx.compose.ui.graphics.SolidColor(c.accent),
                visualTransformation = visualTransformation,
                keyboardOptions = keyboardOptions,
                keyboardActions = keyboardActions,
                modifier = Modifier
                    .fillMaxWidth()
                    .onFocusChanged { focused = it.isFocused },
                decorationBox = { inner ->
                    Box(contentAlignment = Alignment.CenterStart) {
                        if (value.isEmpty() && hint.isNotEmpty()) {
                            Text(hint, style = t.rowTitle.copy(color = c.textFaint))
                        }
                        inner()
                    }
                }
            )
        }
        if (trailing != null) {
            trailing()
        }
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
