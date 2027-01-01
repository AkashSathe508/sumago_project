package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.Canvas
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
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.components.StatusChip
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 03 Check-in selfie, rebuilt against 03-check-in-light.png at 1170x2532 / 3x.
 * The mockup is dark in both modes, so the surface colours below are fixed, not theme-derived.
 *
 * Measured spacer table (mock px, /3 for dp):
 *   top row            168..293   h 126 = 42 dp (close circle, GPS pill, refresh circle)
 *   title              355..398
 *   date line          445..471
 *   face oval          588..1457  h 870 = 290 dp
 *   white sheet        1548..2531 starts at 516 dp
 */
@Composable
fun Screen03CheckInSelfie(
    siteName: String?,
    siteDistance: String?,
    distanceMetres: Double?,
    radiusMetres: Int?,
    accuracyMetres: Double? = null,
    onClose: () -> Unit,
    onSelfieReady: (java.io.File) -> Unit,
    onOutsideAction: (java.io.File) -> Unit,
    onRefreshCamera: () -> Unit = {}
) {
    var captureTrigger by remember { mutableIntStateOf(0) }
    var cameraError by remember { mutableStateOf<String?>(null) }
    var cameraReady by remember { mutableStateOf(false) }
    var capturing by remember { mutableStateOf(false) }
    var cameraSessionKey by remember { mutableIntStateOf(0) }
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val view = androidx.compose.ui.platform.LocalView.current
    var cameraGranted by remember {
        mutableStateOf(
            androidx.core.content.ContextCompat.checkSelfPermission(ctx, android.Manifest.permission.CAMERA) ==
                android.content.pm.PackageManager.PERMISSION_GRANTED
        )
    }
    val cameraPermission = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.RequestPermission()
    ) { ok ->
        cameraGranted = ok
        if (!ok) cameraError = "Camera permission is needed for the check-in selfie."
    }
    androidx.compose.runtime.LaunchedEffect(Unit) {
        if (!cameraGranted) cameraPermission.launch(android.Manifest.permission.CAMERA)
    }
    // A shutter that silently does nothing is worse than a visible failure: if no photo comes
    // back, the screen says so and offers a retry.
    androidx.compose.runtime.LaunchedEffect(captureTrigger) {
        if (captureTrigger > 0) {
            capturing = true
            kotlinx.coroutines.delay(12_000)
            if (capturing) {
                capturing = false
                cameraError = "The camera did not return a photo. Tap Retry."
            }
        }
    }
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val ink = Color(0xFFEDF2F8)
    val navy = Color(0xFF16233A)
    val navyDeep = Color(0xFF121C2E)
    val muted = Color(0xFF9BABC0)
    val sheet = c.surface
    val sheetInk = c.ink
    val sheetMuted = c.textMuted

    val radius = radiusMetres ?: 200
    val metres = distanceMetres
    val inside: Boolean? = metres?.let { it <= radius }
    val ratio = if (radius > 0 && metres != null) (metres / radius).coerceIn(0.0, 1.0).toFloat() else 0f

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(navy)
            .safeTopInset()
    ) {
        // top row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(Color(0x1AFFFFFF))
                    .clickable(onClick = onClose),
                contentAlignment = Alignment.Center
            ) {
                Icon(AppIcons.Close, "Close", tint = ink, modifier = Modifier.size(18.dp))
            }
            Spacer(Modifier.weight(1f))
            Row(
                modifier = Modifier
                    .height(34.dp)
                    .clip(RoundedCornerShape(17.dp))
                    .background(Color(0x1AFFFFFF))
                    .padding(horizontal = 14.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(AppIcons.MapPin, null, tint = ink, modifier = Modifier.size(14.dp))
                Spacer(Modifier.width(6.dp))
                Text(
                    text = if (accuracyMetres != null) "GPS ±${accuracyMetres.toInt()} m" else "GPS pending",
                    style = t.meta.copy(fontSize = 11.5.sp, color = ink)
                )
            }
            Spacer(Modifier.weight(1f))
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(Color(0x1AFFFFFF))
                    .clickable {
                        cameraError = null
                        capturing = false
                        cameraSessionKey += 1
                        onRefreshCamera()
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(AppIcons.Refresh, "Refresh camera", tint = ink, modifier = Modifier.size(18.dp))
            }
        }

        Spacer(Modifier.height(14.dp))
        Text(
            text = "Check-in selfie",
            style = t.screenTitle.copy(fontSize = 22.sp, lineHeight = 26.sp, color = ink),
            modifier = Modifier.fillMaxWidth(),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )
        Spacer(Modifier.height(6.dp))
        Text(
            text = siteName ?: "",
            style = t.meta.copy(fontSize = 11.5.sp, color = muted),
            modifier = Modifier.fillMaxWidth(),
            textAlign = androidx.compose.ui.text.style.TextAlign.Center
        )

        Spacer(Modifier.height(22.dp))          // date line -> face oval
        Column(
            modifier = Modifier.fillMaxWidth(),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(modifier = Modifier.size(width = 200.dp, height = 266.dp)) {
                if (cameraGranted) {
                    androidx.compose.runtime.key(cameraSessionKey) {
                        com.sumago.fieldwork.ui.SelfieCamera(
                            modifier = Modifier
                                .matchParentSize()
                                .clip(RoundedCornerShape(percent = 50)),
                            captureTrigger = captureTrigger,
                            onReadyChanged = { ready -> cameraReady = ready },
                            onCaptured = { f ->
                                capturing = false
                                cameraError = null
                                // Outside the allowed site radius: carry the real selfie to the reason screen.
                                if (inside == true) onSelfieReady(f) else onOutsideAction(f)
                            },
                            onError = {
                                capturing = false
                                cameraError = it
                                com.sumago.fieldwork.ui.components.SumagoHaptics.reject(view)
                            }
                        )
                    }
                } else {
                    Box(modifier = Modifier.matchParentSize(), contentAlignment = Alignment.Center) {
                        Text(
                            text = "Camera permission is needed for the check-in selfie.",
                            color = Color(0xCCFFFFFF),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center,
                            modifier = Modifier.padding(horizontal = 24.dp)
                        )
                    }
                }
                Canvas(modifier = Modifier.matchParentSize()) {
                    val outer = Stroke(width = 2f)
                    drawOval(
                        color = Color(0x66FFFFFF),
                        topLeft = Offset(1f, 1f),
                        size = Size(size.width - 2f, size.height - 2f),
                        style = outer
                    )
                    drawOval(
                        color = Color(0x40FFFFFF),
                        topLeft = Offset(size.width * 0.055f, size.height * 0.045f),
                        size = Size(size.width * 0.89f, size.height * 0.91f),
                        style = Stroke(
                            width = 2f,
                            pathEffect = PathEffect.dashPathEffect(floatArrayOf(10f, 8f), 0f)
                        )
                    )
                }
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = "Face the camera",
                style = t.rowTitle.copy(fontSize = 16.sp, color = ink)
            )
            Spacer(Modifier.height(4.dp))
            Text(
                text = cameraError ?: when {
                    capturing -> "Hold still…"
                    cameraGranted && !cameraReady -> "Starting camera…"
                    else -> "Bright light helps the match"
                },
                style = t.body.copy(fontSize = 13.sp, color = if (cameraError != null) Color(0xFFFFB4A9) else muted),
                modifier = Modifier.padding(horizontal = 24.dp),
                textAlign = androidx.compose.ui.text.style.TextAlign.Center
            )
            if (cameraError != null) {
                Spacer(Modifier.height(8.dp))
                Box(
                    modifier = Modifier
                        .height(34.dp)
                        .clip(RoundedCornerShape(17.dp))
                        .background(Color(0x33FFFFFF))
                        .clickable {
                            cameraError = null
                            if (cameraReady) {
                                captureTrigger += 1
                            } else {
                                cameraSessionKey += 1
                            }
                        }
                        .padding(horizontal = 16.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = "Retry",
                        style = t.rowTitle.copy(fontSize = 14.sp, color = ink)
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // white sheet
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp),
            color = sheet
        ) {
            Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 14.dp)) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth(),
                    contentAlignment = Alignment.Center
                ) {
                    Box(
                        modifier = Modifier
                            .width(38.dp)
                            .height(4.dp)
                            .clip(RoundedCornerShape(2.dp))
                            .background(c.sheetHandle)
                    )
                }
                Spacer(Modifier.height(16.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        text = "DISTANCE TO SITE",
                        style = t.meta.copy(
                            fontSize = 10.sp,
                            letterSpacing = 0.08.em,
                            fontWeight = FontWeight(600),
                            color = sheetMuted
                        ),
                        modifier = Modifier.weight(1f)
                    )
                    Text(
                        text = if (metres != null) "${metres.toInt()} / $radius m" else "— / $radius m",
                        style = t.meta.copy(fontSize = 11.sp, color = sheetMuted)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(RoundedCornerShape(3.dp))
                        .background(c.border)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(ratio)
                            .height(6.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(when (inside) { true -> c.accent; false -> c.error; null -> c.textFaint })
                    )
                }
                Spacer(Modifier.height(16.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(c.tileSky),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(AppIcons.MapPin, null, tint = c.onTileSky, modifier = Modifier.size(18.dp))
                    }
                    Spacer(Modifier.width(13.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = siteName ?: "Site",
                            style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = sheetInk),
                            maxLines = 1,
                            overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = siteDistance ?: (if (metres != null) "${metres.toInt()}\u00A0m from site" else "Waiting for GPS fix"),
                            style = t.meta.copy(fontSize = 11.sp, color = sheetMuted),
                            maxLines = 2
                        )
                    }
                    Spacer(Modifier.width(8.dp))
                    StatusChip(
                        text = when (inside) { true -> "Inside"; false -> "Outside"; null -> "GPS pending" },
                        tone = when (inside) { true -> ChipTone.Mint; false -> ChipTone.Warning; null -> ChipTone.Neutral },
                        leadingIcon = if (inside == true) AppIcons.Check else null
                    )
                }
                Spacer(Modifier.height(22.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceEvenly,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(c.surfaceVariant)
                            .border(1.dp, c.border, RoundedCornerShape(12.dp))
                    )
                    val canShoot = cameraGranted && cameraReady && !capturing
                    Box(
                        modifier = Modifier
                            .size(76.dp)
                            .clip(CircleShape)
                            .border(3.dp, if (canShoot) sheetInk else sheetMuted.copy(alpha = 0.4f), CircleShape)
                            .padding(6.dp)
                            .clip(CircleShape)
                            .background(if (canShoot) (if (c.isDark) c.ink else navyDeep) else sheetMuted.copy(alpha = 0.35f))
                            .clickable(enabled = canShoot) {
                                com.sumago.fieldwork.ui.components.SumagoHaptics.click(view)
                                cameraError = null
                                captureTrigger += 1
                            }
                    )
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(c.surfaceVariant)
                            .border(1.dp, c.border, RoundedCornerShape(12.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(AppIcons.Image, null, tint = sheetMuted, modifier = Modifier.size(18.dp))
                    }
                }
                Spacer(Modifier.height(14.dp))
                Text(
                    text = "Tap the shutter to take your check-in selfie",
                    style = t.meta.copy(fontSize = 11.sp, color = sheetMuted),
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding(),
                    textAlign = androidx.compose.ui.text.style.TextAlign.Center
                )
                Spacer(Modifier.height(8.dp))
            }
        }
    }
}
