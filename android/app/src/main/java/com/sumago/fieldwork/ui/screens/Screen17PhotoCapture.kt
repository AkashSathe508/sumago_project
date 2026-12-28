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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 17 Photo capture. The viewfinder is the camera surface, which is not drawn here; the chrome is:
 * close circle and site pill on top, GPS lock pill, gallery and shutter row, and the caption.
 */
@Composable
fun Screen17PhotoCapture(
    siteName: String?,
    accuracyM: Double? = null,
    onClose: () -> Unit,
    onPhotoReady: (java.io.File) -> Unit,
    onCaptureFailed: (String) -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val backdrop = Color(0xFF1B2634)
    val triggerState = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
    val captureTrigger = triggerState.value

    Box(modifier = Modifier.fillMaxSize().background(backdrop)) {
        // The real camera fills the screen; the chrome below sits on top of it. A capture that
        // produces nothing is reported, never swallowed.
        com.sumago.fieldwork.ui.SelfieCamera(
            modifier = Modifier.fillMaxSize(),
            captureTrigger = captureTrigger,
            onCaptured = { f -> onPhotoReady(f) },
            onError = { e -> onCaptureFailed(e) }
        )
        Column(
            modifier = Modifier
                .fillMaxSize()
                .safeTopInset()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(Color(0x33FFFFFF))
                        .clickable(onClick = onClose),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.Close, "Close", tint = Color.White, modifier = Modifier.size(18.dp))
                }
                Spacer(Modifier.width(12.dp))
                Row(
                    modifier = Modifier
                        .height(30.dp)
                        .clip(RoundedCornerShape(15.dp))
                        .background(Color(0x33FFFFFF))
                        .padding(horizontal = 12.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(AppIcons.MapPin, null, tint = Color.White, modifier = Modifier.size(13.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(
                        text = siteName ?: "Site",
                        style = t.meta.copy(fontSize = 11.sp, color = Color.White)
                    )
                }
                Spacer(Modifier.weight(1f))
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(Color(0x33FFFFFF)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(AppIcons.Grid, null, tint = Color.White, modifier = Modifier.size(18.dp))
                }
            }

            Spacer(Modifier.weight(1f))

            // The bottom chrome sits on a themed sheet: white in light, the app surface in dark,
            // exactly as the mockup has it. The viewfinder behind stays dark because it is the photo.
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
                    .background(c.surface)
                    .navigationBarsPadding()
                    .padding(top = 20.dp, bottom = 16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(9.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF3ECF8E))
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        // No fix is plumbed into this screen, so no accuracy is invented here.
                        text = if (accuracyM != null) {
                            "GPS locked · ±" + accuracyM.toInt() + " m"
                        } else {
                            "No GPS fix yet"
                        },
                        style = t.meta.copy(fontSize = 11.sp, color = c.textSecondary)
                    )
                }
                Spacer(Modifier.height(14.dp))
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 24.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(c.border)
                    )
                    Box(
                        modifier = Modifier
                            .size(74.dp)
                            .clip(CircleShape)
                            .border(3.dp, c.ink, CircleShape)
                            .padding(6.dp)
                            .clip(CircleShape)
                            .background(c.surface)
                            .clickable { triggerState.value = triggerState.value + 1 }
                    )
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(c.border),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(AppIcons.Image, null, tint = c.textMuted, modifier = Modifier.size(18.dp))
                    }
                }
                Spacer(Modifier.height(14.dp))
                Text(
                    text = "Saved with location, time and the work log it belongs to",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 28.dp, end = 28.dp),
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
            }
        }
    }
}
