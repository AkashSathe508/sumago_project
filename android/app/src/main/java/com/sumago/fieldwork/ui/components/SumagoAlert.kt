package com.sumago.fieldwork.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.ui.semantics.Role
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

enum class SumagoAlertVariant { Info, Warning, Danger, Success }

/**
 * Single alert component (Section 6.3).
 * Uses only custom AppIcons and the exact contrast-verified alert colors.
 */
@Composable
fun SumagoAlert(
    variant: SumagoAlertVariant,
    title: String,
    modifier: Modifier = Modifier,
    body: String? = null,
    actionLabel: String? = null,
    onActionClick: (() -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    val bg: Color
    val border: Color
    val text: Color
    val iconTint: Color
    val icon: ImageVector
    val liveRegionMode: LiveRegionMode

    when (variant) {
        SumagoAlertVariant.Info -> {
            bg = c.infoBg
            border = c.alertInfoBorder
            text = c.infoText
            iconTint = c.alertInfoIcon
            icon = AppIcons.InfoCircle
            liveRegionMode = LiveRegionMode.Polite
        }
        SumagoAlertVariant.Warning -> {
            bg = c.warningBg
            border = c.alertWarningBorder
            text = c.alertWarningText
            iconTint = c.alertWarningIcon
            icon = AppIcons.AlertTriangle
            liveRegionMode = LiveRegionMode.Assertive
        }
        SumagoAlertVariant.Danger -> {
            bg = c.dangerBg
            border = c.alertDangerBorder
            text = c.alertDangerText
            iconTint = c.alertDangerIcon
            icon = AppIcons.AlertCircle
            liveRegionMode = LiveRegionMode.Assertive
        }
        SumagoAlertVariant.Success -> {
            bg = c.successBg
            border = c.alertSuccessBorder
            text = c.alertSuccessText
            iconTint = c.alertSuccessIcon
            icon = AppIcons.CheckCircle
            liveRegionMode = LiveRegionMode.Polite
        }
    }

    Surface(
        modifier = modifier
            .fillMaxWidth()
            .semantics { liveRegion = liveRegionMode },
        shape = RoundedCornerShape(16.dp),
        color = bg,
        border = BorderStroke(1.dp, border)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 14.dp),
            verticalAlignment = Alignment.Top
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = iconTint,
                modifier = Modifier
                    .padding(top = 1.dp)
                    .size(20.dp)
            )
            Spacer(Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = title,
                    style = t.rowTitle.copy(color = text)
                )
                if (!body.isNullOrBlank()) {
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = body,
                        style = t.support.copy(color = text)
                    )
                }
                if (!actionLabel.isNullOrBlank() && onActionClick != null) {
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = actionLabel,
                        style = t.chip.copy(color = iconTint),
                        modifier = Modifier
                            .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .clickable(role = Role.Button, onClick = onActionClick)
                            .padding(horizontal = 4.dp, vertical = 12.dp)
                    )
                }
            }
        }
    }
}
