package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.ChipTone
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 18 Location consent, rebuilt against the light mockup at 1170x2532 / 3x.
 * Bands: shield tile and title 356..523, three rows 607..770 and 830..993, footnote under them,
 * Allow location 2136..2291 (56 dp) with Not now below it.
 */
@Composable
fun Screen18LocationConsent(
    onAllow: () -> Unit,
    onNotNow: () -> Unit,
    onDenied: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type

    // Two-step permission flow for Android 10+/13+/14+:
    // Step 1: Foreground location (+ POST_NOTIFICATIONS on API 33+).
    // Step 2: Background location on API 29+ only after foreground is granted.
    val context = androidx.compose.ui.platform.LocalContext.current
    val denied = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(false) }
    val bgLauncher = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.RequestPermission()
    ) { _ ->
        // Proceed even if user chose "While using the app" so foreground check-in still works.
        onAllow()
    }
    val permission = androidx.activity.compose.rememberLauncherForActivityResult(
        androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions()
    ) { result ->
        val fineOk = result[android.Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            result[android.Manifest.permission.ACCESS_COARSE_LOCATION] == true
        denied.value = !fineOk
        if (fineOk) {
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                val bgGranted = androidx.core.content.ContextCompat.checkSelfPermission(
                    context, android.Manifest.permission.ACCESS_BACKGROUND_LOCATION
                ) == android.content.pm.PackageManager.PERMISSION_GRANTED
                if (bgGranted) onAllow() else bgLauncher.launch(android.Manifest.permission.ACCESS_BACKGROUND_LOCATION)
            } else {
                onAllow()
            }
        } else {
            onDenied()
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
    ) {
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Spacer(Modifier.height(24.dp))
            Box(
                modifier = Modifier
                    .padding(horizontal = 20.dp)
                    .size(48.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(c.tileSky),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = AppIcons.ShieldCheck,
                    contentDescription = null,
                    tint = c.onTileSky,
                    modifier = Modifier.size(24.dp)
                )
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = "Location while you are on duty",
                style = t.screenTitle.copy(fontSize = 23.sp, lineHeight = 28.sp, color = c.ink),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = "Field work records where you check in and keeps your location up to date while you are checked in, so your manager knows who is on site.",
                style = t.body.copy(fontSize = 14.sp, lineHeight = 20.sp, color = c.textSecondary),
                modifier = Modifier.padding(horizontal = 20.dp)
            )

            Spacer(Modifier.height(18.dp))
            ConsentRow(
                icon = AppIcons.Clock,
                tone = ChipTone.Sky,
                title = "Only between check-in and check-out",
                subtitle = "Sharing stops the moment you check out."
            )
            Spacer(Modifier.height(10.dp))
            ConsentRow(
                icon = AppIcons.Users,
                tone = ChipTone.Lilac,
                title = "Only your manager and admin",
                subtitle = "Other employees never see your location."
            )
            Spacer(Modifier.height(10.dp))
            ConsentRow(
                icon = AppIcons.Crosshair,
                tone = ChipTone.Mint,
                title = "Every 5 minutes, even in background",
                subtitle = "So the route of your day is complete."
            )

            Spacer(Modifier.height(14.dp))
            Text(
                text = "You can turn tracking off any time from Settings. Check-in will then ask for permission again.",
                style = t.meta.copy(fontSize = 11.5.sp, color = c.textMuted),
                modifier = Modifier.padding(horizontal = 20.dp)
            )
            Spacer(Modifier.height(24.dp))
        }

        Column(
            modifier = Modifier
                .navigationBarsPadding()
                .padding(horizontal = 20.dp, vertical = 16.dp)
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable {
                        val fine = android.Manifest.permission.ACCESS_FINE_LOCATION
                        val coarse = android.Manifest.permission.ACCESS_COARSE_LOCATION
                        val anyOk = androidx.core.content.ContextCompat.checkSelfPermission(
                            context, fine
                        ) == android.content.pm.PackageManager.PERMISSION_GRANTED ||
                            androidx.core.content.ContextCompat.checkSelfPermission(
                                context, coarse
                            ) == android.content.pm.PackageManager.PERMISSION_GRANTED
                        if (anyOk) {
                            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                                val bgGranted = androidx.core.content.ContextCompat.checkSelfPermission(
                                    context, android.Manifest.permission.ACCESS_BACKGROUND_LOCATION
                                ) == android.content.pm.PackageManager.PERMISSION_GRANTED
                                if (bgGranted) onAllow() else bgLauncher.launch(android.Manifest.permission.ACCESS_BACKGROUND_LOCATION)
                            } else {
                                onAllow()
                            }
                        } else {
                            val req = mutableListOf(fine, coarse)
                            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.TIRAMISU) {
                                req.add(android.Manifest.permission.POST_NOTIFICATIONS)
                            }
                            permission.launch(req.toTypedArray())
                        }
                    },
                shape = RoundedCornerShape(16.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Allow location",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.onAccent)
                    )
                }
            }
            if (denied.value) {
                androidx.compose.foundation.layout.Spacer(Modifier.height(10.dp))
                androidx.compose.material3.Text(
                    text = "Location permission was denied. Check-in needs it, so it is off until you allow it in system settings.",
                    style = t.support,
                    color = c.warningText
                )
            }
            Spacer(Modifier.height(12.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(onClick = onNotNow),
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Not now",
                        style = t.rowTitle.copy(fontWeight = FontWeight(600), color = c.ink)
                    )
                }
            }
        }
    }
}

@Composable
private fun ConsentRow(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    tone: ChipTone,
    title: String,
    subtitle: String
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val (bg, fg) = when (tone) {
        ChipTone.Sky -> c.tileSky to c.onTileSky
        ChipTone.Lilac -> c.tileLilac to c.onTileLilac
        ChipTone.Mint -> c.tileMint to c.onTileMint
        else -> c.surfaceVariant to c.textMuted
    }
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 20.dp),
        shape = RoundedCornerShape(14.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.border)
    ) {
        Row(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(34.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(bg),
                contentAlignment = Alignment.Center
            ) {
                Icon(icon, null, tint = fg, modifier = Modifier.size(17.dp))
            }
            Spacer(Modifier.width(13.dp))
            Column {
                Text(
                    text = title,
                    style = t.rowTitle.copy(color = c.ink)
                )
                Spacer(Modifier.height(2.dp))
                Text(
                    text = subtitle,
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
        }
    }
}
