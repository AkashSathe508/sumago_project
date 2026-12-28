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
        // TEMPORARY: capture-only route override, used by the screenshot sweep. Remove before ship.
        val captureRoute = if (BuildConfig.DEBUG) intent?.getStringExtra("capture_route") else null
        // TEMPORARY: capture-only zoom, so a sweep can reach POI zoom levels.
        com.sumago.fieldwork.ui.components.CaptureZoom.zoom =
            intent?.getStringExtra("capture_zoom")?.toDoubleOrNull()
        setContent {
            FieldWorkTheme {
                FieldWorkNavGraph(captureRouteKey = captureRoute)
            }
        }
    }
}
