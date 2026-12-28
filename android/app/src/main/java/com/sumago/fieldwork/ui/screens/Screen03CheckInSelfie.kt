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
    onClose: () -> Unit,
    onSelfieReady: (java.io.File) -> Unit,
    onOutsideAction: () -> Unit
) {
    var captureTrigger by remember { mutableIntStateOf(0) }
    var cameraError by remember { mutableStateOf<String?>(null) }
    var capturing by remember { mutableStateOf(false) }
    val ctx = androidx.compose.ui.platform.LocalContext.current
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
    val t = FieldWorkTheme.type
    val ink = Color(0xFFEDF2F8)
    val navy = Color(0xFF16233A)
    val navyDeep = Color(0xFF121C2E)
    val muted = Color(0xFF9BABC0)
    val sheet = Color(0xFFFFFFFF)
    val sheetInk = Color(0xFF16233A)
    val sheetMuted = Color(0xFF5B6B84)

    val radius = radiusMetres ?: 200
    val metres = distanceMetres ?: 0.0
    val inside = metres <= radius
    val ratio = if (radius > 0) (metres / radius).coerceIn(0.0, 1.0).toFloat() else 0f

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
                    text = "GPS ±${metres.toInt()} m",
                    style = t.meta.copy(fontSize = 11.5.sp, color = ink)
                )
            }
            Spacer(Modifier.weight(1f))
            Box(
                modifier = Modifier
                    .size(42.dp)
                    .clip(CircleShape)
                    .background(Color(0x1AFFFFFF)),
                contentAlignment = Alignment.Center
            ) {
                Icon(AppIcons.Refresh, null, tint = ink, modifier = Modifier.size(18.dp))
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

        Spacer(Modifier.height(39.dp))          // date line -> face oval
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(290.dp),
            contentAlignment = Alignment.Center
        ) {
            Box(modifier = Modifier.size(width = 214.dp, height = 290.dp)) {
                if (cameraGranted) {
                com.sumago.fieldwork.ui.SelfieCamera(
                    modifier = Modifier
                        .matchParentSize()
                        .clip(RoundedCornerShape(percent = 50)),
                    captureTrigger = captureTrigger,
                    onCaptured = { f ->
                        capturing = false
                        cameraError = null
                        onSelfieReady(f)
                    },
                    onError = {
                        capturing = false
                        cameraError = it
                    }
                )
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
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Text(
                    text = "Face the camera",
                    style = t.rowTitle.copy(fontSize = 17.sp, color = ink)
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    text = cameraError ?: if (capturing) "Hold still…" else "Bright light helps the match",
                    style = t.body.copy(fontSize = 14.sp, color = if (cameraError != null) Color(0xFFFFB4A9) else muted),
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
                                captureTrigger += 1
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
                            .background(Color(0xFFDCE5EF))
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
                        text = "${metres.toInt()} / $radius m",
                        style = t.meta.copy(fontSize = 11.sp, color = sheetMuted)
                    )
                }
                Spacer(Modifier.height(10.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(RoundedCornerShape(3.dp))
                        .background(Color(0xFFDCE5EF))
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(ratio)
                            .height(6.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(if (inside) Color(0xFF1D6EA8) else Color(0xFFC0392B))
                    )
                }
                Spacer(Modifier.height(16.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Box(
                        modifier = Modifier
                            .size(40.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xFFDCEBFA)),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(AppIcons.MapPin, null, tint = Color(0xFF1D6EA8), modifier = Modifier.size(18.dp))
                    }
                    Spacer(Modifier.width(13.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = siteName ?: "Site",
                            style = t.rowTitle.copy(fontSize = 16.sp, fontWeight = FontWeight(700), color = sheetInk)
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = siteDistance ?: "${metres.toInt()} m from site",
                            style = t.meta.copy(fontSize = 11.5.sp, color = sheetMuted)
                        )
                    }
                    StatusChip(
                        text = if (inside) "Inside" else "Outside",
                        tone = if (inside) ChipTone.Mint else ChipTone.Warning,
                        leadingIcon = if (inside) AppIcons.Check else null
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
                            .background(Color(0xFFB9CBDE))
                    )
                    Box(
                        modifier = Modifier
                            .size(76.dp)
                            .clip(CircleShape)
                            .border(3.dp, sheetInk, CircleShape)
                            .padding(6.dp)
                            .clip(CircleShape)
                            .background(navyDeep)
                            .clickable { captureTrigger += 1 }
                    )
                    Box(
                        modifier = Modifier
                            .size(52.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xFFF2F6FB))
                            .border(1.dp, Color(0xFFDCE5EF), RoundedCornerShape(12.dp)),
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
