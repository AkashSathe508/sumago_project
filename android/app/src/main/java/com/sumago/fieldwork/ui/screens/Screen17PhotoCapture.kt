package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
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
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.R
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen17PhotoCapture(
    onClose: () -> Unit,
    onShutterClick: () -> Unit
) {
    val c = FieldWorkTheme.colors

    Box(modifier = Modifier.fillMaxSize()) {
        // Full-bleed site photo background
        Image(
            painter = painterResource(id = R.drawable.photo_capture_bg),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )

        Column(modifier = Modifier.fillMaxSize()) {
            // Floating Top Bar
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Surface(
                    modifier = Modifier
                        .size(40.dp)
                        .clickable(onClick = onClose),
                    shape = RoundedCornerShape(12.dp),
                    color = c.cameraControlBg,
                    border = BorderStroke(1.dp, c.cameraControlBorder)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = AppIcons.Close,
                            contentDescription = "Close",
                            tint = c.cameraText,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }

                Surface(
                    shape = RoundedCornerShape(FieldWorkTheme.radii.pill),
                    color = c.white.copy(alpha = 0.92f)
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 14.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = AppIcons.MapPin,
                            contentDescription = null,
                            tint = c.cameraTop,
                            modifier = Modifier.size(14.dp)
                        )
                        Spacer(Modifier.width(5.dp))
                        Text(
                            text = "Block B, floor 2",
                            style = MaterialTheme.typography.labelMedium.copy(
                                color = c.cameraTop,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                }

                Surface(
                    modifier = Modifier.size(40.dp),
                    shape = RoundedCornerShape(12.dp),
                    color = c.cameraControlBg,
                    border = BorderStroke(1.dp, c.cameraControlBorder)
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Icon(
                            imageVector = AppIcons.Grid,
                            contentDescription = "Grid",
                            tint = c.cameraText,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }

            Spacer(Modifier.weight(1f))

            // Bottom Sheet
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
                color = c.surface
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 22.dp, vertical = 12.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Box(
                        modifier = Modifier
                            .width(38.dp)
                            .height(4.dp)
                            .clip(RoundedCornerShape(2.dp))
                            .background(c.sheetHandle)
                    )
                    Spacer(Modifier.height(16.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        StatusPill(
                            text = "GPS locked",
                            tone = PillTone.Green,
                            leadingIcon = AppIcons.Crosshair
                        )
                        Text(
                            text = "18.5089, 73.9260 · ±3 m",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }

                    Spacer(Modifier.height(20.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.photo_site_2),
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(50.dp)
                                .clip(RoundedCornerShape(12.dp))
                        )

                        Box(
                            modifier = Modifier
                                .size(76.dp)
                                .clip(CircleShape)
                                .border(
                                    width = 4.dp,
                                    color = if (c.isDark) c.primary else c.ink,
                                    shape = CircleShape
                                )
                                .clickable(onClick = onShutterClick)
                                .padding(6.dp)
                                .clip(CircleShape)
                                .background(c.surface)
                        )

                        Image(
                            painter = painterResource(id = R.drawable.photo_site_1),
                            contentDescription = null,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(50.dp)
                                .clip(RoundedCornerShape(12.dp))
                        )
                    }

                    Spacer(Modifier.height(14.dp))

                    Text(
                        text = "Saved with location, time and the work log it belongs to",
                        style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                        textAlign = TextAlign.Center
                    )

                    Spacer(Modifier.height(6.dp))
                }
            }
        }
    }
}
