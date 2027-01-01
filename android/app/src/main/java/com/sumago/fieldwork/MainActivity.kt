package com.sumago.fieldwork

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.sumago.fieldwork.ui.navigation.FieldWorkNavGraph
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        // Read the saved language before the first frame, so a restart opens in the chosen
        // language instead of flashing English and settling later.
        com.sumago.fieldwork.data.Language.attach(applicationContext)
        // TEMPORARY: capture-only route override, used by the screenshot sweep. Remove before ship.
        val captureRoute = if (BuildConfig.DEBUG) intent?.getStringExtra("capture_route") else null
        // TEMPORARY: capture-only zoom, so a sweep can reach POI zoom levels.
        com.sumago.fieldwork.ui.components.CaptureZoom.zoom =
            if (BuildConfig.DEBUG) intent?.getStringExtra("capture_zoom")?.toDoubleOrNull() else null
        setContent {
            FieldWorkTheme {
                FieldWorkNavGraph(captureRouteKey = captureRoute)
            }
        }
    }
}
