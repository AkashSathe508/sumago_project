package com.sumago.fieldwork

import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.sumago.fieldwork.ui.navigation.FieldWorkNavGraph
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Debug-only route walker. Not referenced from production code and declared only in the debug
 * manifest, so it cannot reach a release build.
 *
 * Walks every capture route in one process, in both themes, and for each screen writes a
 * ready_<screen> marker, then waits for the host to write ack_<screen> after it has taken the
 * screenshot and the uiautomator bounds dump. One cold start per sweep.
 *
 *   adb shell am start -n com.sumago.fieldwork/.CaptureHarnessActivity
 * Markers: /sdcard/Android/data/com.sumago.fieldwork/files/capture/
 */
class CaptureHarnessActivity : ComponentActivity() {

    private var routeKey by mutableStateOf<String?>(null)
    private var dark by mutableStateOf(false)
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    private val outDir: File by lazy {
        File(getExternalFilesDir(null), "capture").apply { mkdirs() }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            FieldWorkTheme(darkTheme = dark) {
                key(routeKey) {
                    FieldWorkNavGraph(captureRouteKey = routeKey)
                }
            }
        }
        outDir.listFiles()?.forEach { it.delete() }
        scope.launch { runSweep() }
    }

    private val mapScreens = setOf("09", "10", "17", "23")

    private suspend fun runSweep() {
        val only = intent?.getStringExtra("only")?.split(",")?.map { it.trim() }?.filter { it.isNotEmpty() }
        val routes = if (only.isNullOrEmpty()) ROUTES else ROUTES.filter { only.contains(it.second) }
        val apkStamp = runCatching {
            val info = packageManager.getPackageInfo(packageName, 0)
            java.text.SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Date(info.lastUpdateTime))
        }.getOrDefault("unknown")
        Log.i(TAG, "apk_last_update=$apkStamp")
        File(outDir, "harness_started")
            .writeText(SimpleDateFormat("HH:mm:ss", Locale.US).format(Date()))
        File(outDir, "routes.json").writeText(
            "{\n" + ROUTES.joinToString(",\n") { "  \"${it.second}\": \"${it.first}\"" } + "\n}"
        )
        Log.i(TAG, "routes=" + ROUTES.joinToString(",") { it.second + ":" + it.first })
        Log.i(TAG, "started")
        var first = true
        for (themeDark in listOf(false, true)) {
            dark = themeDark
            val tag = if (themeDark) "G" else "F"
            for (r in routes) {
                routeKey = r.first
                // The first screen after a cold start needs longer than a warm route change, and map
                // screens need MapLibre to fetch a style and tiles before the shot is meaningful.
                val settle = when {
                    first -> 7000L
                    mapScreens.contains(r.second) -> 7000L
                    else -> 2500L
                }
                delay(settle)
                first = false
                File(outDir, "ready_$tag${r.second}").writeText(r.first + "|" + apkStamp)
                var waited = 0
                while (waited < 30_000 && !File(outDir, "ack_$tag${r.second}").exists()) {
                    delay(150); waited += 150
                }
                File(outDir, "ack_$tag${r.second}").delete()
                File(outDir, "ready_$tag${r.second}").delete()
                Log.i(TAG, "step $tag${r.second} waited=${waited}ms nav=${navigationBarInsetPx()}")
            }
        }
        File(outDir, "SWEEP_DONE").writeText("ok")
        Log.i(TAG, "SWEEP COMPLETE")
    }

    private fun navigationBarInsetPx(): Int {
        val insets = ViewCompat.getRootWindowInsets(window.decorView)
        return insets?.getInsets(WindowInsetsCompat.Type.navigationBars())?.bottom ?: 0
    }

    companion object {
        private const val TAG = "CaptureHarness"
        val ROUTES = listOf(
            "02_home_today" to "02",
            "03_check_in" to "03",
            "04_check_out" to "04",
            "05_daily_plan" to "05",
            "06_work_log" to "06",
            "07_work_log_entry" to "07",
            "08_attendance" to "08",
            "09_live_location" to "09",
            "10_team_on_map" to "10",
            "11_manager_review" to "11",
            "12_reports" to "12",
            "13_leave_request" to "13",
            "14_profile_settings" to "14",
            "15_check_in_outside_reason" to "15",
            "16_check_in_confirmed" to "16",
            "17_photo_capture" to "17",
            "18_location_consent" to "18",
            "20_add_plan_item" to "20",
            "21_field_meeting" to "21",
            "22_places" to "22",
            "23_tag_place" to "23",
            "24_attendance_day" to "24",
            "25_leave_list" to "25",
            "26_review_queue" to "26",
            "27_plan_vs_actual" to "27",
            "28_notifications" to "28",
            "29_offline_queue" to "29"
        )
    }
}
