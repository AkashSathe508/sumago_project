package com.sumago.fieldwork.ui.navigation

import androidx.activity.BackEventCompat
import androidx.activity.compose.BackHandler
import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import com.sumago.fieldwork.ui.components.SumagoHaptics
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.LifecycleOwner
import com.sumago.fieldwork.data.FieldRepository
import io.github.jan.supabase.auth.auth
import com.sumago.fieldwork.data.Session
import com.sumago.fieldwork.data.SessionUi
import com.sumago.fieldwork.ui.components.BottomTab
import com.sumago.fieldwork.ui.components.FieldWorkBottomBar
import com.sumago.fieldwork.ui.components.SumagoMotion
import com.sumago.fieldwork.ui.components.SumagoSnackbarHost
import com.sumago.fieldwork.ui.components.rememberAnimationsEnabled
import com.sumago.fieldwork.ui.screens.Screen01OtpLogin
import com.sumago.fieldwork.ui.screens.Screen02HomeToday
import com.sumago.fieldwork.ui.screens.Screen03CheckInSelfie
import com.sumago.fieldwork.ui.screens.Screen04CheckOutHours
import com.sumago.fieldwork.ui.screens.Screen05DailyPlan
import com.sumago.fieldwork.ui.screens.Screen06WorkLogList
import com.sumago.fieldwork.ui.screens.WorkLogEntryUi
import com.sumago.fieldwork.ui.screens.Screen07WorkLogEntry
import com.sumago.fieldwork.ui.screens.Screen08AttendanceCalendar
import com.sumago.fieldwork.ui.screens.Screen09LiveLocationMyDay
import com.sumago.fieldwork.ui.screens.Screen10TeamOnMap
import com.sumago.fieldwork.ui.screens.Screen11ManagerReview
import com.sumago.fieldwork.ui.screens.Screen12Reports
import com.sumago.fieldwork.ui.screens.Screen13LeaveRequest
import com.sumago.fieldwork.ui.screens.Screen14ProfileSettings
import com.sumago.fieldwork.ui.screens.Screen15CheckInOutsideReason
import com.sumago.fieldwork.ui.screens.Screen16CheckInConfirmed
import com.sumago.fieldwork.ui.screens.Screen17PhotoCapture
import com.sumago.fieldwork.ui.screens.Screen18LocationConsent
import com.sumago.fieldwork.ui.screens.Screen19SignInPassword
import com.sumago.fieldwork.ui.screens.PlaceRowUi
import com.sumago.fieldwork.ui.screens.Screen20AddPlanItem
import com.sumago.fieldwork.ui.screens.Screen21FieldMeeting
import com.sumago.fieldwork.ui.screens.Screen22Places
import com.sumago.fieldwork.ui.screens.Screen23TagPlace
import com.sumago.fieldwork.ui.screens.DayDetailRowUi
import com.sumago.fieldwork.ui.screens.Screen24AttendanceDayDetail
import com.sumago.fieldwork.ui.screens.Screen25LeaveList
import com.sumago.fieldwork.ui.screens.Screen26ReviewQueue
import com.sumago.fieldwork.ui.screens.Screen27PlanVsActual
import com.sumago.fieldwork.ui.screens.Screen28Notifications
import com.sumago.fieldwork.ui.screens.Screen30ChangePassword
import com.sumago.fieldwork.ui.screens.Screen29OfflineQueue
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.launch
import java.time.Duration
import java.time.LocalDate
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlin.math.roundToInt

sealed class Route(val key: String) {
    data object OtpLogin : Route("01_otp_login")
    data object SignInPassword : Route("19_sign_in_password")
    data object ChangePassword : Route("30_change_password")

    data object HomeToday : Route("02_home_today")
    data object CheckInSelfie : Route("03_check_in_selfie")
    data object CheckOutHours : Route("04_check_out_hours")
    data object DailyPlan : Route("05_daily_plan")
    data object WorkLogList : Route("06_work_log_list")
    data object WorkLogEntry : Route("07_work_log_entry")
    data object AttendanceCalendar : Route("08_attendance_calendar")
    data object LiveLocationMyDay : Route("09_live_location_my_day")
    data object TeamOnMap : Route("10_team_on_map")
    data object ManagerReview : Route("11_manager_review")
    data object Reports : Route("12_reports")
    data object LeaveRequest : Route("13_leave_request")
    data object ProfileSettings : Route("14_profile_settings")
    data object CheckInOutsideReason : Route("15_check_in_outside_reason")
    data object CheckInConfirmed : Route("16_check_in_confirmed")
    data object PhotoCapture : Route("17_photo_capture")
    data object LocationConsent : Route("18_location_consent")
    data object AddPlanItem : Route("20_add_plan_item")
    data object FieldMeeting : Route("21_field_meeting")
    data object Places : Route("22_places")
    data object TagPlace : Route("23_tag_place")
    data object AttendanceDayDetail : Route("24_attendance_day_detail")
    data object LeaveList : Route("25_leave_list")
    data object ReviewQueue : Route("26_review_queue")
    data object PlanVsActual : Route("27_plan_vs_actual")
    data object Notifications : Route("28_notifications")
    data object OfflineQueue : Route("29_offline_queue")
}

private fun Route.showsBottomBar(): Boolean = when (this) {
    Route.HomeToday,
    Route.DailyPlan,
    Route.WorkLogList,
    Route.TeamOnMap,
    Route.AttendanceCalendar,
    Route.Reports,
    Route.ProfileSettings,
    Route.Places,
    Route.LeaveList,
    Route.ReviewQueue,
    Route.ManagerReview,
    Route.PlanVsActual,
    Route.Notifications,
    Route.CheckOutHours,
    Route.WorkLogEntry,
    Route.LiveLocationMyDay,
    Route.LeaveRequest,
    Route.AddPlanItem,
    Route.FieldMeeting,
    Route.TagPlace,
    Route.AttendanceDayDetail,
    Route.OfflineQueue -> true
    else -> false
}

/** "1 Dec – 28 Dec" from the employee's real attendance rows; null when there are none. */
/** The day's total straight from field_attendance_days.hours. Never recomputed in the app. */
private fun formatHoursLabel(hours: Double?): String? {
    if (hours == null || hours.isNaN() || hours < 0) return null
    val totalMinutes = Math.round(hours * 60).toInt()
    return "${totalMinutes / 60}h " + (totalMinutes % 60).toString().padStart(2, '0') + "m"
}

private fun attendanceRangeLabel(dates: List<String>): String? {
    if (dates.isEmpty()) return null
    val parsed = dates.mapNotNull { runCatching { LocalDate.parse(it) }.getOrNull() }
    if (parsed.isEmpty()) return null
    val fmt = DateTimeFormatter.ofPattern("d MMM", Locale.ENGLISH)
    val first = parsed.min()
    val last = parsed.max()
    return if (first == last) first.format(fmt) else first.format(fmt) + " – " + last.format(fmt)
}

private fun formatWorkDate(date: String?): String? {
    if (date.isNullOrBlank()) return null
    return runCatching {
        LocalDate.parse(date).format(DateTimeFormatter.ofPattern("EEE d MMM", Locale.ENGLISH))
    }.getOrNull() ?: date
}

private fun formatClock(iso: String?): String? {
    if (iso.isNullOrBlank()) return null
    return runCatching {
        OffsetDateTime.parse(iso)
            .atZoneSameInstant(ZoneId.of("Asia/Kolkata"))
            .format(DateTimeFormatter.ofPattern("HH:mm", Locale.ENGLISH))
    }.getOrNull()
}

private fun formatDuration(checkInAt: String?, checkOutAt: String?): String? {
    if (checkInAt.isNullOrBlank()) return null
    return runCatching {
        val start = OffsetDateTime.parse(checkInAt)
        // Still on the clock: show the time worked so far rather than nothing.
        val end = if (checkOutAt.isNullOrBlank()) OffsetDateTime.now() else OffsetDateTime.parse(checkOutAt)
        val totalMinutes = Duration.between(start, end).toMinutes()
        if (totalMinutes < 0) return null
        val hours = totalMinutes / 60
        val mins = totalMinutes % 60
        "${hours}h ${mins.toString().padStart(2, '0')}m"
    }.getOrNull()
}

private fun formatDistance(metres: Double?): String? {
    if (metres == null || !metres.isFinite() || metres < 0.0) return null
    return if (metres >= 1000.0) {
        String.format(Locale.ENGLISH, "%.1f\u00A0km", metres / 1000.0)
    } else {
        "${metres.roundToInt()}\u00A0m"
    }
}

private fun formatSiteDistance(session: SessionUi?): String? {
    val dist = formatDistance(session?.checkInDistanceM)
    val limit = session?.siteRadiusM
    return when {
        dist != null && limit != null -> "$dist from site · limit\u00A0$limit\u00A0m"
        dist != null -> "$dist from site"
        limit != null -> "Limit\u00A0$limit\u00A0m"
        else -> null
    }
}

/** Distance only, for the outside-reason headline: "312 m from site", or null when unknown. */
private fun formatSiteMetres(session: SessionUi?): String? {
    val dist = formatDistance(session?.checkInDistanceM) ?: return null
    return "$dist from site"
}

private fun homeSubtitle(session: SessionUi?): String? {
    val day = formatWorkDate(session?.workDate)
        ?: java.time.LocalDate.now().format(
            java.time.format.DateTimeFormatter.ofPattern("EEE d MMM", java.util.Locale.US)
        )
    val site = session?.siteName
    val parts = listOfNotNull(day, site).filter { it.isNotBlank() }
    return if (parts.isEmpty()) null else parts.joinToString(" · ")
}

private fun checkInStatusLabel(session: SessionUi?): String = when {
    session == null -> "Not checked in"
    session.checkedIn -> "Checked in"
    session.checkOutAt != null -> "Checked out"
    else -> "Not checked in"
}

// TEMPORARY capture route, for screenshots only. Set to a Route to boot straight into that screen,
// capture, then set back to null and remove before the sweep report. It never ships as non-null.
private fun captureRoute(key: String?): Route? = when (key) {
    "01_otp_login" -> Route.OtpLogin
    "02_home_today" -> Route.HomeToday
    "08_attendance" -> Route.AttendanceCalendar
    "03_check_in" -> Route.CheckInSelfie
    "04_check_out" -> Route.CheckOutHours
    "05_daily_plan" -> Route.DailyPlan
    "06_work_log" -> Route.WorkLogList
    "09_live_location" -> Route.LiveLocationMyDay
    "07_work_log_entry" -> Route.WorkLogEntry
    "10_team_on_map" -> Route.TeamOnMap
    "11_manager_review" -> Route.ManagerReview
    "12_reports" -> Route.Reports
    "13_leave_request" -> Route.LeaveRequest
    "14_profile_settings" -> Route.ProfileSettings
    "15_outside_reason" -> Route.CheckInOutsideReason
    "15_check_in_outside_reason" -> Route.CheckInOutsideReason
    "16_check_in_confirmed" -> Route.CheckInConfirmed
    "17_photo_capture" -> Route.PhotoCapture
    "18_location_consent" -> Route.LocationConsent
    "19_sign_in" -> Route.SignInPassword
    "20_add_plan_item" -> Route.AddPlanItem
    "21_field_meeting" -> Route.FieldMeeting
    "22_places" -> Route.Places
    "23_tag_place" -> Route.TagPlace
    "24_attendance_day" -> Route.AttendanceDayDetail
    "25_leave_list" -> Route.LeaveList
    "26_review_queue" -> Route.ReviewQueue
    "27_plan_vs_actual" -> Route.PlanVsActual
    "28_notifications" -> Route.Notifications
    "29_offline_queue" -> Route.OfflineQueue
    else -> null
}

@Composable
fun FieldWorkNavGraph(captureRouteKey: String? = null) {
    val CAPTURE_ROUTE = captureRoute(captureRouteKey)
    // Auth gate: start undecided and let the stored Supabase session decide, so an activity
    // recreation (theme change, rotation) lands back on the app instead of the sign-in screen.
    var authRoute by remember { mutableStateOf<Route?>(null) }
    var restoringSession by remember { mutableStateOf(true) }
    var offlineBoot by remember { mutableStateOf(false) }
    var bootAttempt by remember { mutableIntStateOf(0) }
    var currentTab by remember { mutableStateOf(if (CAPTURE_ROUTE != null) BottomTab.More else BottomTab.Today) }
    var unsavedDirty by remember { mutableStateOf(false) }
    var showDiscardDialog by remember { mutableStateOf(false) }
    var backProgress by remember { mutableFloatStateOf(0f) }
    var backSwipeEdge by remember { mutableIntStateOf(BackEventCompat.EDGE_LEFT) }
    // 0 = tab switch (fade), 1 = forward push, 2 = back pop
    var lastNavKind by remember { mutableIntStateOf(0) }
    val rootView = androidx.compose.ui.platform.LocalView.current

    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val animationsOn = rememberAnimationsEnabled()
    val snackbarHostState = remember { SnackbarHostState() }

    val session = Session.current
    val cachedPlans by FieldRepository.cachedPlans.collectAsState()
    val queuedActions by FieldRepository.queue.collectAsState()
    val workLogRows by FieldRepository.workLogs.collectAsState()
    val attendanceDates by FieldRepository.attendanceDates.collectAsState()
    val attendanceHours by FieldRepository.attendanceHours.collectAsState()
    // A manager's Home tiles read the team, an employee's read their own rows.
    val isManagerRole = !session?.role.isNullOrBlank() && !session.role.equals("employee", ignoreCase = true)
    val teamHours by FieldRepository.teamAttendanceHours.collectAsState()
    val teamDates by FieldRepository.teamAttendanceDates.collectAsState()
    val homeTeamHoursToday = teamHours[java.time.LocalDate.now().toString()]
    LaunchedEffect(session?.email, isManagerRole) {
        if (isManagerRole) FieldRepository.refreshTeamAttendance()
    }
    val attendanceStatus by FieldRepository.attendanceStatus.collectAsState()
    val attendanceDetails by FieldRepository.attendanceDetails.collectAsState()
    val places by FieldRepository.places.collectAsState()
    val teamPoints by FieldRepository.teamPoints.collectAsState()
    // The device's own fix, used by the check-in and check-out calls. Null means no fix yet, and
    // then nothing is written: a check-in without a real position is not a check-in.
    val deviceFix = com.sumago.fieldwork.ui.rememberDeviceFix()
    val appContext = androidx.compose.ui.platform.LocalContext.current
    // The fix the check-in path can trust: present, recent, and with device location switched on.
    // A cached last-known position is not enough - with location off the platform still hands one
    // back, which is how a check-in used to walk the user to a selfie that could not succeed.
    val fixAgeMs = deviceFix?.let { System.currentTimeMillis() - it.atMillis } ?: Long.MAX_VALUE
    val deviceLocationOn = com.sumago.fieldwork.ui.rememberLocationEnabled()
    // A stale timestamp is not a reason to block: the emulator only emits a fix when told to, and a
    // phone indoors can hold an old one. What must block is location being switched off, which the
    // observable flag above reports immediately.
    val fixUsable = deviceFix != null && deviceLocationOn
    // One distance for both the label and the write: what the person sees is what gets sent.
    val liveDistanceM: Double? = if (fixUsable && session?.siteLat != null && session?.siteLon != null) {
        val out = FloatArray(1)
        android.location.Location.distanceBetween(
            deviceFix!!.latitude, deviceFix.longitude,
            session!!.siteLat!!, session.siteLon!!, out
        )
        out[0].toDouble()
    } else null
    fun liveDistanceLabel(): String? {
        val dist = formatDistance(liveDistanceM) ?: return formatSiteDistance(session)
        val limit = session?.siteRadiusM
        return if (limit != null) "$dist from site · limit\u00A0$limit\u00A0m"
        else "$dist from site"
    }

    // M1-06: a checked-in day always has the tracking service running, including after the process
    // was killed and the app reopened. It is stopped on check-out.
    androidx.compose.runtime.LaunchedEffect(session?.checkInAt, session?.checkOutAt) {
        val s = session ?: return@LaunchedEffect
        if (s.checkInAt != null && s.checkOutAt == null) {
            com.sumago.fieldwork.data.LocationTrackingService.start(appContext)
        }
    }

    /** Turns the RPC's raised error into the sentence the person should see. */
    fun writeError(t: Throwable?): String {
        val raw = t?.message ?: "unknown error"
        return when {
            raw.contains("selfie_required", true) -> "Take a selfie to check in."
            raw.contains("outside_site_radius", true) -> "You are outside the site. Add a reason to check in."
            raw.contains("already_checked_in", true) -> "You are already checked in today."
            raw.contains("no_check_in_today", true) -> "You have not checked in today."
            raw.contains("already_checked_out", true) -> "You have already checked out today."
            else -> "That did not save. Check your connection and try again."
        }
    }
    val isRefreshing by FieldRepository.isRefreshing.collectAsState()
    val plans = if (cachedPlans.isNotEmpty() || Session.plans.isEmpty()) cachedPlans else Session.plans

    // The leave list's rows. Loaded once per session and after a save, so the screen is never
    // showing an empty list the data does not support.
    var leaveRows by remember { mutableStateOf<List<com.sumago.fieldwork.data.LeaveRow>>(emptyList()) }
    LaunchedEffect(session?.email, session?.casualLeft) {
        if (session != null) leaveRows = com.sumago.fieldwork.data.Session.loadLeaveRequests()
    }
    val notificationRows by FieldRepository.notifications.collectAsState()
    // One source for the bell dot and for 28's header: the rows themselves.
    val unreadCount = if (notificationRows.isEmpty()) (com.sumago.fieldwork.data.Session.current?.unread ?: 0) else notificationRows.count { it.readAt == null }
    val reviewLogIdState = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf<String?>(null) }
    val reviewLogId = reviewLogIdState.value
    val reviewQueueRows by FieldRepository.reviewQueue.collectAsState()
    val reviewQueueError by FieldRepository.reviewQueueError.collectAsState()
    val selectedReview = reviewQueueRows.firstOrNull { it.workLogId == reviewLogId }
    val selectedReviewGroup = when (selectedReview?.status) {
        "submitted", "returned" -> reviewQueueRows.filter { it.status == "submitted" || it.status == "returned" }
        "approved" -> reviewQueueRows.filter { it.status == "approved" }
        else -> reviewQueueRows.filter {
            it.employeeId == selectedReview?.employeeId && it.workDate == selectedReview?.workDate
        }
    }
    val submissionIndex = (selectedReviewGroup.indexOfFirst { it.workLogId == selectedReview?.workLogId } + 1).coerceAtLeast(0)
    val submissionTotal = selectedReviewGroup.size
    val avatarInitials = session?.initials ?: ""

    // Restore the stored session once per activity instance. Without this a theme change
    // recreates the activity, Session.current is null again and the user is thrown out.
    // A stored Supabase session means the user is signed in; a slow bootstrap must never throw
    // them back to the auth screen. Only "no stored session at all" goes to sign-in.
    // The chosen language is restored from prefs before anything renders.
    val languageContext = androidx.compose.ui.platform.LocalContext.current
    LaunchedEffect(Unit) { com.sumago.fieldwork.data.Language.attach(languageContext) }

    LaunchedEffect(bootAttempt) {
        restoringSession = true
        offlineBoot = false
        // A stored session that has passed its access-token lifetime is not returned by
        // currentSessionOrNull(), so the app used to look signed out an hour after signing in.
        // Load the stored session and refresh it with the stored refresh token first.
        android.util.Log.i("SumagoBoot", "step1 load stored session")
        // Load the persisted session into memory before deciding anything. Without this the
        // client has nothing to refresh and an existing session reads as "signed out".
        val loadedStorage = runCatching {
            kotlinx.coroutines.withTimeoutOrNull(8_000L) {
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                    com.sumago.fieldwork.data.Supabase.client.auth.loadFromStorage()
                    true
                }
            } ?: false
        }.getOrDefault(false)
        if (!loadedStorage) {
            android.util.Log.i("SumagoBoot", "step1 loadFromStorage timed out -> offlineBoot")
            offlineBoot = true
            restoringSession = false
            return@LaunchedEffect
        }
        android.util.Log.i("SumagoBoot", "step1b session probe")
        val beforeRefresh = runCatching {
            com.sumago.fieldwork.data.Supabase.client.auth.currentSessionOrNull() != null
        }.getOrNull()
        var refreshError: Throwable? = null
        if (beforeRefresh != true) {
            // The stored session outlives its access token; refresh it with the stored refresh
            // token so an expired hour does not read as "signed out".
            runCatching {
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                    com.sumago.fieldwork.data.Supabase.client.auth.refreshCurrentSession()
                }
            }.onFailure { refreshError = it }
        }
        val authRejected = refreshError is io.github.jan.supabase.exceptions.RestException
        // Only a transport failure means the backend is unreachable. With no stored session at all
        // the refresh call fails with a plain IllegalStateException, and reading that as a network
        // failure left a signed-out user on the offline splash instead of the sign-in screen.
        fun transportFailure(t: Throwable?): Boolean {
            var e = t
            var depth = 0
            while (e != null && depth < 6) {
                if (e is java.io.IOException) return true
                if (e is io.ktor.client.plugins.HttpRequestTimeoutException) return true
                e = e.cause
                depth++
            }
            return false
        }
        val networkFailed = transportFailure(refreshError)
        android.util.Log.i(
            "SumagoBoot",
            "refresh err=" + refreshError?.javaClass?.simpleName +
                " msg=" + refreshError?.message?.take(120) +
                " rejected=$authRejected network=$networkFailed"
        )
        android.util.Log.i("SumagoBoot", "step3 refresh done")
        val probe = runCatching {
            com.sumago.fieldwork.data.Supabase.client.auth.currentSessionOrNull() != null
        }
        val hadStored = Session.current != null || probe.getOrDefault(false)
        android.util.Log.i(
            "SumagoBoot",
            "probe=${probe.getOrNull()} err=${probe.exceptionOrNull()?.javaClass?.simpleName} " +
                "session=${Session.current != null} hadStored=$hadStored"
        )

        if (Session.current == null) {
            // Bounded so the splash cannot hang forever; Session.restore blocks on first call so
            // it must stay off the main dispatcher.
            kotlinx.coroutines.withTimeoutOrNull(4_000L) {
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { Session.restore() }
            }
        }
        if (Session.current == null && hadStored) {
            // One background retry, still on the splash, before giving up on the network.
            kotlinx.coroutines.withTimeoutOrNull(4_000L) {
                kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { Session.restore() }
            }
        }
        android.util.Log.i(
            "SumagoBoot",
            "branch session=${Session.current != null} hadStored=$hadStored"
        )
        when {
            Session.current != null -> authRoute = null
            networkFailed || hadStored -> {
                // Session exists but the backend is unreachable: stay on the splash with a retry
                // instead of signing the user out.
                authRoute = null
                offlineBoot = true
            }
            else -> authRoute = Route.SignInPassword
        }
        restoringSession = false
    }

    // Seed SWR cache whenever session refreshes.
    LaunchedEffect(Session.plans) {
        FieldRepository.seedFromSession()
    }

    // First load. The ON_RESUME observer below only fires on a later resume, so a cold start used
    // to leave every list empty - work logs had no seed, so 06 read "0 entries" with two rows in
    // the database. Load once as soon as the session is known.
    LaunchedEffect(restoringSession, session?.email) {
        if (!restoringSession && Session.current != null) {
            FieldRepository.refreshPlans()
            FieldRepository.refreshWorkLogs()
            FieldRepository.refreshReviewQueue()
            FieldRepository.refreshAttendanceDates()
            FieldRepository.refreshPlaces()
            FieldRepository.refreshTeam()
            FieldRepository.refreshNotifications()
        }
    }

    // Stale-while-revalidate refresh on lifecycle RESUMED (Item 6).
    DisposableEffect(context) {
        val owner = context as? LifecycleOwner
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME && Session.current != null) {
                scope.launch {
                    // A session can expire while the app is backgrounded; refresh it before the
                    // plans call so coming back does not bounce to sign-in.
                    runCatching {
                        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                            com.sumago.fieldwork.data.Supabase.client.auth.refreshCurrentSession()
                        }
                    }
                    FieldRepository.refreshPlans()
                    FieldRepository.refreshWorkLogs()
                    FieldRepository.refreshReviewQueue()
                    FieldRepository.refreshAttendanceDates()
                    FieldRepository.refreshPlaces()
                    FieldRepository.refreshTeam()
                    FieldRepository.refreshNotifications()
                    if (isManagerRole) FieldRepository.refreshTeamAttendance()
                    leaveRows = com.sumago.fieldwork.data.Session.loadLeaveRequests()
                }
            }
        }
        owner?.lifecycle?.addObserver(observer)
        onDispose { owner?.lifecycle?.removeObserver(observer) }
    }

    val tabStacks = remember {
        mapOf(
            BottomTab.Today to mutableStateListOf<Route>(Route.HomeToday),
            BottomTab.Plan to mutableStateListOf<Route>(Route.DailyPlan),
            BottomTab.Log to mutableStateListOf<Route>(Route.WorkLogList),
            BottomTab.Map to mutableStateListOf<Route>(Route.TeamOnMap),
            BottomTab.More to mutableStateListOf<Route>(CAPTURE_ROUTE ?: Route.ProfileSettings)
        )
    }

    val stateHolder = rememberSaveableStateHolder()

    fun activeStack() = tabStacks.getValue(currentTab)

    fun push(route: Route) {
        unsavedDirty = false
        lastNavKind = 1
        activeStack().add(route)
    }

    fun popImmediate() {
        unsavedDirty = false
        val stack = activeStack()
        if (stack.size > 1) {
            lastNavKind = 2
            val popped = stack.removeAt(stack.lastIndex)
            stateHolder.removeState("${currentTab.name}_${popped.key}")
        }
    }

    fun pop() {
        val current = activeStack().last()
        if (unsavedDirty && (current == Route.WorkLogEntry || current == Route.AddPlanItem ||
                current == Route.LeaveRequest || current == Route.FieldMeeting)
        ) {
            showDiscardDialog = true
        } else {
            popImmediate()
        }
    }

    val tabHistory = remember { mutableStateListOf(BottomTab.Today) }

    fun switchTab(tab: BottomTab) {
        unsavedDirty = false
        lastNavKind = 0
        if (tab == currentTab) {
            val stack = activeStack()
            while (stack.size > 1) {
                val popped = stack.removeAt(stack.lastIndex)
                stateHolder.removeState("${currentTab.name}_${popped.key}")
            }
        } else {
            tabHistory.remove(tab)
            tabHistory.add(tab)
            currentTab = tab
        }
    }

    fun resetToHome() {
        unsavedDirty = false
        authRoute = null
        currentTab = BottomTab.Today
        tabHistory.clear()
        tabHistory.add(BottomTab.Today)
        tabStacks.forEach { (tab, stack) ->
            val root = when (tab) {
                BottomTab.Today -> Route.HomeToday
                BottomTab.Plan -> Route.DailyPlan
                BottomTab.Log -> Route.WorkLogList
                BottomTab.Map -> Route.TeamOnMap
                BottomTab.More -> Route.ProfileSettings
            }
            stack.forEach { stateHolder.removeState("${tab.name}_${it.key}") }
            stack.clear()
            stack.add(root)
        }
    }

    val slidePx = with(LocalDensity.current) { 28.dp.roundToPx() }
    val backTranslatePx = with(LocalDensity.current) { 36.dp.toPx() }
    val backShadowPx = with(LocalDensity.current) { 12.dp.toPx() }
    val appBg = FieldWorkTheme.colors.background
    val appScrim = FieldWorkTheme.colors.scrim

    val currentAuth = authRoute
    if (restoringSession || offlineBoot) {
        // Splash gate: the app's own mark while the stored session resolves. It is driven by
        // restoringSession, not a timer, so it hands off the instant restore returns.
        val rc = FieldWorkTheme.colors
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(androidx.compose.ui.graphics.Color(0xFFB8DDFA)),
            contentAlignment = androidx.compose.ui.Alignment.Center
        ) {
            Column(horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally) {
                // The logo sits straight on the splash background: no plate, no card. The
                // background is the splash blue in both themes so the white top of the sphere
                // stays visible.
                androidx.compose.foundation.Image(
                    painter = androidx.compose.ui.res.painterResource(id = com.sumago.fieldwork.R.drawable.sumago_logo),
                    contentDescription = null,
                    modifier = Modifier.size(120.dp)
                )
                androidx.compose.foundation.layout.Spacer(Modifier.height(20.dp))
                Text(
                    text = "Sumago",
                    style = androidx.compose.ui.text.TextStyle(
                        // The splash background is the light blue in both themes, so the wordmark
                        // is the light theme's ink in both. It must not follow the dark theme's ink.
                        color = androidx.compose.ui.graphics.Color(0xFF16233A),
                        fontSize = 30.sp,
                        fontWeight = androidx.compose.ui.text.font.FontWeight.Bold,
                        letterSpacing = (-1.05).sp
                    )
                )
                if (offlineBoot) {
                    Text(
                        text = "Can't reach Sumago right now",
                        // Splash background is always light blue #B8DDFA, so use dark ink in both themes.
                        style = FieldWorkTheme.type.support.copy(color = androidx.compose.ui.graphics.Color(0xFF3D4E68))
                    )
                    androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
                    androidx.compose.material3.TextButton(onClick = { bootAttempt++ }) {
                        Text(
                            text = "Try again",
                            style = FieldWorkTheme.type.rowTitle.copy(color = androidx.compose.ui.graphics.Color(0xFF1D6EA8))
                        )
                    }
                    androidx.compose.foundation.layout.Spacer(Modifier.height(12.dp))
                }
            }
        }
        return
    }

    if (currentAuth != null) {
        var authBackProgress by remember { mutableFloatStateOf(0f) }
        var authBackEdge by remember { mutableIntStateOf(BackEventCompat.EDGE_LEFT) }
        PredictiveBackHandler(enabled = currentAuth != Route.SignInPassword) { events ->
            var started = false
            try {
                events.collect { event: BackEventCompat ->
                    if (!started) {
                        started = true
                        com.sumago.fieldwork.ui.components.SumagoHaptics.gestureStart(rootView)
                    }
                    authBackEdge = event.swipeEdge
                    authBackProgress = if (animationsOn) event.progress else 0f
                }
                authBackProgress = 0f
                authRoute = Route.SignInPassword
            } catch (_: CancellationException) {
                authBackProgress = 0f
            }
        }
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(appBg)
        ) {
            if (authBackProgress > 0.001f) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(appScrim.copy(alpha = 0.2f * authBackProgress))
                )
            }
            AnimatedContent(
                targetState = currentAuth,
                modifier = Modifier
                    .fillMaxSize()
                    .background(appBg)
                    .graphicsLayer {
                        val p = authBackProgress
                        val s = 1f - (p * 0.08f)
                        scaleX = s
                        scaleY = s
                        val dir = if (authBackEdge == BackEventCompat.EDGE_RIGHT) -1f else 1f
                        translationX = dir * p * backTranslatePx
                        shadowElevation = p * backShadowPx
                        shape = RoundedCornerShape((p * 28f).dp)
                        clip = p > 0.001f
                    },
                transitionSpec = {
                    (fadeIn(SumagoMotion.standardSpec(animationsOn)) +
                        slideInHorizontally(SumagoMotion.standardSpec(animationsOn)) { slidePx }) togetherWith
                        (fadeOut(SumagoMotion.exitSpec(animationsOn)) +
                            slideOutHorizontally(SumagoMotion.exitSpec(animationsOn)) { -slidePx / 3 })
                },
                label = "auth"
            ) { route ->
            when (route) {
                Route.OtpLogin -> Screen01OtpLogin(
                    onVerify = { authRoute = Route.SignInPassword },
                    onUsePassword = { authRoute = Route.SignInPassword }
                )
                Route.SignInPassword -> Screen19SignInPassword(
                    onSignIn = {
                        android.util.Log.i(
                            "SumagoBoot",
                            "afterSignIn stored=" + runCatching {
                                com.sumago.fieldwork.data.Supabase.client.auth.currentSessionOrNull() != null
                            }.getOrNull()
                        )
                        FieldRepository.seedFromSession()
                        resetToHome()
                    },
                    onForgotPassword = { authRoute = Route.OtpLogin }
                )
                else -> {}
            }
        }
        }
        return
    }

    val stack = activeStack()
    val currentRoute = stack.last()

    // Predictive back: only enabled when there is somewhere to go and no discard dialog is open.
    PredictiveBackHandler(enabled = !showDiscardDialog && (stack.size > 1 || tabHistory.size > 1 || currentTab != BottomTab.Today)) { events ->
        var started = false
        try {
            events.collect { event: BackEventCompat ->
                if (!started) {
                    started = true
                    com.sumago.fieldwork.ui.components.SumagoHaptics.gestureStart(rootView)
                }
                backSwipeEdge = event.swipeEdge
                backProgress = if (animationsOn) event.progress else 0f
            }
            backProgress = 0f
            val active = activeStack()
            if (active.size > 1) {
                pop()
            } else if (tabHistory.size > 1) {
                lastNavKind = 2
                tabHistory.removeAt(tabHistory.lastIndex)
                currentTab = tabHistory.last()
            } else if (currentTab != BottomTab.Today) {
                lastNavKind = 2
                tabHistory.clear()
                tabHistory.add(BottomTab.Today)
                currentTab = BottomTab.Today
            }
        } catch (_: CancellationException) {
            backProgress = 0f
        }
    }

    if (showDiscardDialog) {
        AlertDialog(
            onDismissRequest = { showDiscardDialog = false },
            containerColor = FieldWorkTheme.colors.surface,
            title = { Text("Discard changes?", style = FieldWorkTheme.type.rowTitle) },
            text = { Text("Unsaved input will be lost.", style = FieldWorkTheme.type.support) },
            confirmButton = {
                TextButton(onClick = {
                    showDiscardDialog = false
                    popImmediate()
                }) {
                    Text("Discard", color = FieldWorkTheme.colors.error)
                }
            },
            dismissButton = {
                TextButton(onClick = { showDiscardDialog = false }) {
                    Text("Keep editing", color = FieldWorkTheme.colors.accent)
                }
            }
        )
    }

    var leaveSubmitting by remember { mutableStateOf(false) }
    var workLogSubmitting by remember { mutableStateOf(false) }
    var pendingOutsideSelfieFile by remember { mutableStateOf<java.io.File?>(null) }
    var selectedPlace by remember { mutableStateOf<FieldRepository.PlaceRow?>(null) }
    var pickingPlaceForForm by remember { mutableStateOf(false) }
    var photoTargetWorkLogId by remember { mutableStateOf<String?>(null) }
    var selectedPlanItemIdForLog by remember { mutableStateOf<String?>(null) }
    // The selected Plan day. One piece of state: the header, the list filter, the chip
    // highlight and the save target all read it.
    // One piece of state for the day: today, from one place.
    val todayIso = remember { java.time.LocalDate.now().toString() }
    var planDate by remember { mutableStateOf(todayIso) }
    var attendanceDayLabel by remember { mutableStateOf<String?>(null) }
    // The day the user tapped on the attendance calendar; null means today.
    var attendanceDayIso by remember { mutableStateOf<String?>(null) }
    var pwdSaving by remember { mutableStateOf(false) }
    var pwdError by remember { mutableStateOf<String?>(null) }

    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(appBg)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(appBg)
        ) {
            // Only the screen content shrinks/slides on predictive back; the bottom bar stays anchored.
            Box(
                modifier = Modifier
                    .weight(1f)
                    .background(appBg)
            ) {
                if (backProgress > 0.001f) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(appScrim.copy(alpha = 0.22f * backProgress))
                    )
                }
                AnimatedContent(
                    targetState = currentRoute,
                    modifier = Modifier
                        .fillMaxSize()
                        .graphicsLayer {
                            val p = backProgress
                            val s = 1f - (p * 0.08f)
                            scaleX = s
                            scaleY = s
                            val dir = if (backSwipeEdge == BackEventCompat.EDGE_RIGHT) -1f else 1f
                            translationX = dir * p * backTranslatePx
                            shadowElevation = p * backShadowPx
                            shape = RoundedCornerShape((p * 28f).dp)
                            clip = p > 0.001f
                        }
                        .background(appBg),
                    transitionSpec = {
                        when (lastNavKind) {
                            1 -> (slideInHorizontally(SumagoMotion.standardSpec(animationsOn)) { slidePx } +
                                fadeIn(SumagoMotion.standardSpec(animationsOn))) togetherWith
                                (slideOutHorizontally(SumagoMotion.exitSpec(animationsOn)) { -slidePx / 2 } +
                                    fadeOut(SumagoMotion.exitSpec(animationsOn)))
                            2 -> (slideInHorizontally(SumagoMotion.standardSpec(animationsOn)) { -slidePx / 2 } +
                                fadeIn(SumagoMotion.standardSpec(animationsOn))) togetherWith
                                (slideOutHorizontally(SumagoMotion.exitSpec(animationsOn)) { slidePx } +
                                    fadeOut(SumagoMotion.exitSpec(animationsOn)))
                            else -> fadeIn(SumagoMotion.microSpec(animationsOn)) togetherWith
                                fadeOut(SumagoMotion.microSpec(animationsOn))
                        }
                    },
                    label = "route"
                ) { route ->
                    stateHolder.SaveableStateProvider(key = "${currentTab.name}_${route.key}") {
                        when (route) {
                            Route.HomeToday -> Screen02HomeToday(
                                // A manager's Home reads the team's attendance; an employee's
                                // reads only their own rows.
                                teamScope = isManagerRole,
                                // TODAY'S PLAN reads the same day state as the Plan tab.
                                planItems = plans.filter { it.workDate == todayIso },
                                weekHoursLabel = formatHoursLabel(
                                    (if (isManagerRole) teamHours else attendanceHours).filterKeys {
                                        runCatching { LocalDate.parse(it) }.getOrNull()?.let { d ->
                                            !d.isBefore(LocalDate.now().minusDays(6))
                                        } ?: false
                                    }.values.filterNotNull().sum()
                                ),
                                weekDaysLabel = (if (isManagerRole) teamHours else attendanceHours).keys.count {
                                    runCatching { LocalDate.parse(it) }.getOrNull()?.let { d ->
                                        !d.isBefore(LocalDate.now().minusDays(6))
                                    } ?: false
                                }.toString() + "/7 days",
                                isLoading = isRefreshing,
                                hasUnreadNotifications = unreadCount > 0,
                                headerSubtitle = homeSubtitle(session),
                                checkInLabel = checkInStatusLabel(session),
                                siteLabel = session?.siteName ?: "No place assigned",
                                siteSubtitle = liveDistanceLabel(),
                                siteRadiusM = session?.siteRadiusM,
                                checkInTime = formatClock(session?.checkInAt),
                                checkOutTime = formatClock(session?.checkOutAt),
                                hoursLabel = if (isManagerRole) {
                                    formatHoursLabel(homeTeamHoursToday) ?: "0h 00m"
                                } else formatDuration(session?.checkInAt, session?.checkOutAt),
                                hoursBars = weekHoursBars(if (isManagerRole) teamHours else attendanceHours),
                                weekBars = weekPresentBars(if (isManagerRole) teamDates else attendanceDates),
                                presentFraction = monthPresentFraction(if (isManagerRole) teamDates else attendanceDates),
                                presentPercentLabel = monthPresentFraction(if (isManagerRole) teamDates else attendanceDates)
                                    ?.let { "${(it * 100).toInt()}%" },
                                casualLeaveLeft = session?.casualLeft,
                                casualLeaveTotal = session?.casualTotal,
                                avatarInitials = avatarInitials,
                                // No fix, no check-in: the button says why instead of failing later.
                                locationAvailable = fixUsable,
                                deviceLocationOff = !deviceLocationOn,
                                onOpenLocationSettings = {
                                    runCatching {
                                        appContext.startActivity(
                                            android.content.Intent(android.provider.Settings.ACTION_LOCATION_SOURCE_SETTINGS)
                                                .addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
                                        )
                                    }
                                },
                                onLocationUnavailable = {
                                    scope.launch {
                                        snackbarHostState.showSnackbar(
                                            "Location is off or not ready. Turn it on to check in."
                                        )
                                    }
                                },
                                onCheckInClick = { push(Route.LocationConsent) },
                                onCheckOutClick = { push(Route.CheckOutHours) },
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) },
                                onPlanClick = { switchTab(BottomTab.Plan) },
                                onPlacesClick = { push(Route.Places) },
                                onAttendanceClick = { push(Route.AttendanceCalendar) },
                                onLeaveClick = { push(Route.LeaveList) },
                                onPlanItemClick = { push(Route.WorkLogEntry) }
                            )

                            Route.CheckInSelfie -> Screen03CheckInSelfie(
                                siteName = session?.siteName,
                                siteDistance = liveDistanceLabel(),
                                distanceMetres = liveDistanceM ?: session?.checkInDistanceM,
                                radiusMetres = session?.siteRadiusM,
                                accuracyMetres = deviceFix?.accuracyM?.toDouble(),
                                onClose = { pop() },
                                onSelfieReady = { file ->
                                    scope.launch {
                                        val f = if (fixUsable) deviceFix else null
                                        if (f == null) {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar("No location fix yet. Move into the open and try again.")
                                        } else {
                                            val upload = com.sumago.fieldwork.data.FieldWrites.uploadSelfie(file)
                                            val path = upload.getOrNull()
                                            if (path == null) {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Could not upload the photo: " + (upload.exceptionOrNull()?.message ?: "unknown error")
                                                )
                                            } else {
                                                val res = com.sumago.fieldwork.data.FieldWrites.checkIn(
                                                    latitude = f.latitude,
                                                    longitude = f.longitude,
                                                    accuracyM = f.accuracyM.toDouble(),
                                                    photoPath = path,
                                                    outsideReason = null
                                                )
                                                if (res.isSuccess) {
                                                    SumagoHaptics.confirm(rootView)
                                                    Session.refresh()
                                                    com.sumago.fieldwork.data.LocationTrackingService
                                                        .start(appContext)
                                                    push(Route.CheckInConfirmed)
                                                } else {
                                                    SumagoHaptics.reject(rootView)
                                                    val rawMsg = res.exceptionOrNull()?.message ?: ""
                                                    // One check-in per day: when the server says the day already has one,
                                                    // show the finished day instead of putting a sentence in a slot.
                                                    if (rawMsg.contains("already_checked_in", true)) {
                                                        Session.refresh()
                                                        pop()
                                                    } else {
                                                        snackbarHostState.showSnackbar(writeError(res.exceptionOrNull()))
                                                    }
                                                }
                                            }
                                        }
                                    }
                                },
                                onOutsideAction = { file ->
                                    pendingOutsideSelfieFile = file
                                    push(Route.CheckInOutsideReason)
                                }
                            )

                            Route.CheckOutHours -> Screen04CheckOutHours(
                                workDate = formatWorkDate(session?.workDate) ?: LocalDate.now()
                                    .format(DateTimeFormatter.ofPattern("EEE d MMM", Locale.US)),
                                siteName = session?.siteName,
                                checkInTime = formatClock(session?.checkInAt),
                                checkOutTime = formatClock(session?.checkOutAt),
                                hoursLabel = formatHoursLabel(
                                    attendanceHours[session?.workDate ?: LocalDate.now().toString()]
                                ) ?: formatDuration(session?.checkInAt, session?.checkOutAt),
                                planDoneCount = plans.count { it.status == "Done" },
                                planTotalCount = plans.size,
                                logsSubmitted = workLogRows.count { it.startedAt?.take(10) == LocalDate.now().toString() },
                                onBack = { pop() },
                                onCheckOut = {
                                    scope.launch {
                                        val f = if (fixUsable) deviceFix else null
                                        if (f == null) {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar("Location is off or no fix yet. Turn it on and try again.")
                                        } else {
                                            val res = com.sumago.fieldwork.data.FieldWrites.checkOut(
                                                latitude = f.latitude,
                                                longitude = f.longitude,
                                                accuracyM = f.accuracyM.toDouble()
                                            )
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                com.sumago.fieldwork.data.LocationTrackingService
                                                    .stop(appContext)
                                                Session.refresh()
                                                pop()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(writeError(res.exceptionOrNull()))
                                            }
                                        }
                                    }
                                }
                            )

                            Route.DailyPlan -> Screen05DailyPlan(
                                selectedDateIso = planDate,
                                canAddForSelectedDay = planDate >= todayIso,
                                onSelectDay = { iso -> planDate = iso },
                                planItems = plans.filter { it.workDate == planDate },
                                isLoading = isRefreshing,
                                workDate = formatIsoDay(planDate) ?: formatWorkDate(session?.workDate),
                                hasUnreadNotifications = unreadCount > 0,
                                avatarInitials = avatarInitials,
                                onAddPlanItem = { push(Route.AddPlanItem) },
                                onPlanItemClick = { push(Route.WorkLogEntry) },
                                onDeletePlanItem = { row ->
                                    // Soft-delete with 6s Undo snackbar (Item 5).
                                    FieldRepository.softDeletePlan(row.id)
                                    scope.launch {
                                        val res = snackbarHostState.showSnackbar(
                                            message = "Removed ${row.title}",
                                            actionLabel = "Undo",
                                            duration = SnackbarDuration.Short
                                        )
                                        if (res == SnackbarResult.ActionPerformed) {
                                            FieldRepository.undoDeletePlan(row.id)
                                        }
                                    }
                                },
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) }
                            )

                            Route.WorkLogList -> Screen06WorkLogList(
                                entries = workLogRows.map { row ->
                                    WorkLogEntryUi(
                                        id = row.id,
                                        title = row.title,
                                        status = row.status.replaceFirstChar { it.uppercaseChar() },
                                        timeRange = listOfNotNull(
                                            formatClock(row.startedAt),
                                            formatClock(row.endedAt)
                                        ).distinct().joinToString(" – "),
                                        place = null,
                                        body = row.body,
                                        photoCount = 0,
                                        footerLeft = if (row.planItemId != null) "Linked to plan" else null,
                                        reviewerNote = row.reviewNote,
                                        workDate = row.startedAt?.take(10)
                                    )
                                },
                                workDate = formatWorkDate(session?.workDate),
                                isLoading = isRefreshing,
                                hasUnreadNotifications = unreadCount > 0,
                                avatarInitials = avatarInitials,
                                onNewWorkLog = { push(Route.WorkLogEntry) },
                                onReviewQueueClick = { push(Route.ReviewQueue) },
                                showReviewQueue = !session?.role.isNullOrBlank() && !session.role.equals("employee", ignoreCase = true),
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) }
                            )

                            Route.WorkLogEntry -> Screen07WorkLogEntry(
                                planItems = plans,
                                managerName = session?.managerName,
                                initialPlanItemId = selectedPlanItemIdForLog,
                                submitting = workLogSubmitting,
                                onDirtyChange = { unsavedDirty = it },
                                onBack = {
                                    selectedPlanItemIdForLog = null
                                    pop()
                                },
                                onAddPhoto = {
                                    photoTargetWorkLogId = workLogRows.firstOrNull {
                                        it.status.equals("draft", ignoreCase = true) ||
                                            it.status.equals("submitted", ignoreCase = true)
                                    }?.id
                                    push(Route.PhotoCapture)
                                },
                                onMeetingClick = { push(Route.FieldMeeting) },
                                onSubmit = { planItemId, title, bodyText, hoursMinutes, result ->
                                    scope.launch {
                                        workLogSubmitting = true
                                        try {
                                            val end = java.time.OffsetDateTime.now()
                                            val start = end.minusMinutes(hoursMinutes.toLong())
                                            val fullBody = "$bodyText\nResult: $result"
                                            val res = com.sumago.fieldwork.data.FieldWrites.saveWorkLog(
                                                title = title,
                                                body = fullBody,
                                                planItemId = planItemId,
                                                startedAt = start.toString(),
                                                endedAt = end.toString()
                                            )
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                FieldRepository.refreshWorkLogs()
                                                selectedPlanItemIdForLog = null
                                                unsavedDirty = false
                                                popImmediate()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                val err = res.exceptionOrNull()
                                                val isNetwork = err is java.io.IOException ||
                                                    err?.cause is java.io.IOException
                                                if (isNetwork) {
                                                    FieldRepository.enqueue("work_log", title)
                                                    snackbarHostState.showSnackbar("Saved offline. Will upload when online.")
                                                    selectedPlanItemIdForLog = null
                                                    unsavedDirty = false
                                                    popImmediate()
                                                } else {
                                                    snackbarHostState.showSnackbar(writeError(err))
                                                }
                                            }
                                        } finally {
                                            workLogSubmitting = false
                                        }
                                    }
                                }
                            )

                            Route.AttendanceCalendar -> Screen08AttendanceCalendar(
                                workDate = formatWorkDate(session?.workDate),
                                checkInTime = formatClock(session?.checkInAt),
                                checkOutTime = formatClock(session?.checkOutAt),
                                hoursLabel = formatHoursLabel(
                                    attendanceHours[session?.workDate ?: LocalDate.now().toString()]
                                ) ?: formatDuration(session?.checkInAt, session?.checkOutAt),
                                presentDays = attendanceDates.count {
                                    it.startsWith(LocalDate.now().toString().take(7))
                                },
                                dayStatus = attendanceStatus,
                                isLoading = isRefreshing,
                                hasUnreadNotifications = unreadCount > 0,
                                avatarInitials = avatarInitials,
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) },
                                onLeaveClick = { push(Route.LeaveList) },
                                onReportClick = { push(Route.Reports) },
                                onDayDetailClick = { push(Route.AttendanceDayDetail) },
                                onDayClick = { iso ->
                                    attendanceDayIso = iso
                                    attendanceDayLabel = formatIsoDay(iso) ?: iso
                                    push(Route.AttendanceDayDetail)
                                }
                            )

                            Route.LiveLocationMyDay -> Screen09LiveLocationMyDay(
                                checkInTime = formatClock(session?.checkInAt),
                                checkOutTime = formatClock(session?.checkOutAt),
                                siteName = session?.siteName,
                                siteLat = session?.siteLat,
                                siteLon = session?.siteLon,
                                onBack = { pop() }
                            )

                            Route.TeamOnMap -> Screen10TeamOnMap(
                                onTeammateClick = { push(Route.LiveLocationMyDay) },
                                points = teamPoints.filter { it.lat != null && it.lon != null }.map {
                                    com.sumago.fieldwork.ui.components.MapPoint(
                                        id = it.id,
                                        latitude = it.lat!!,
                                        longitude = it.lon!!,
                                        label = it.name
                                    )
                                },
                                updatedLabel = teamPoints.mapNotNull { it.lastSeen }.maxOrNull()
                            )

                            Route.ManagerReview -> Screen11ManagerReview(
                                personName = selectedReview?.employeeName,
                                workDateLabel = selectedReview?.workDate?.let { d ->
                                    runCatching {
                                        java.time.LocalDate.parse(d).format(java.time.format.DateTimeFormatter.ofPattern("d MMM yyyy"))
                                    }.getOrNull()
                                },
                                reviewNote = selectedReview?.reviewNote,
                                reviewedAtLabel = selectedReview?.reviewedAt?.let { iso ->
                                    runCatching {
                                        java.time.OffsetDateTime.parse(iso)
                                            .atZoneSameInstant(java.time.ZoneId.systemDefault())
                                            .format(java.time.format.DateTimeFormatter.ofPattern("d MMM, HH:mm"))
                                    }.getOrNull()
                                }?.let { "Reviewed " + it },
                                workLogCount = if (selectedReview != null) 1 else 0,
                                submissionIndex = submissionIndex,
                                submissionTotal = submissionTotal,
                                hoursLabel = hoursBetween(selectedReview?.startedAt, selectedReview?.endedAt),
                                status = selectedReview?.status?.replaceFirstChar { it.uppercaseChar() } ?: "Submitted",
                                timeRange = selectedReview?.let { r ->
                                    listOfNotNull(formatClock(r.startedAt), formatClock(r.endedAt)).distinct().joinToString(" – ")
                                },
                                logs = selectedReview?.let { r ->
                                    listOf(
                                        com.sumago.fieldwork.ui.screens.ReviewLogUi(
                                            id = r.workLogId,
                                            title = r.title ?: "",
                                            timeRange = listOfNotNull(formatClock(r.startedAt), formatClock(r.endedAt)).joinToString(" - "),
                                            body = r.body,
                                            photoCount = 0
                                        )
                                    )
                                } ?: emptyList(),
                                onBack = { pop() },
                                onReturn = { note ->
                                    val logId = selectedReview?.workLogId
                                    if (logId == null) {
                                        scope.launch {
                                            snackbarHostState.showSnackbar("There is no work log to review yet.")
                                        }
                                    } else {
                                        scope.launch {
                                            val res = com.sumago.fieldwork.data.FieldWrites.reviewWorkLog(logId, "returned", note)
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                FieldRepository.refreshWorkLogs()
                                                FieldRepository.refreshReviewQueue()
                                                pop()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Could not return: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                                )
                                            }
                                        }
                                    }
                                },
                                onApprove = { note ->
                                    val logId = selectedReview?.workLogId
                                    if (logId == null) {
                                        scope.launch {
                                            snackbarHostState.showSnackbar("There is no work log to review yet.")
                                        }
                                    } else {
                                        scope.launch {
                                            val res = com.sumago.fieldwork.data.FieldWrites.reviewWorkLog(logId, "approved", note)
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                FieldRepository.refreshWorkLogs()
                                                FieldRepository.refreshReviewQueue()
                                                pop()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Could not approve: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                                )
                                            }
                                        }
                                    }
                                }
                            )

                            Route.Reports -> Screen12Reports(
                                isLoading = isRefreshing,
                                avatarInitials = avatarInitials,
                                rows = attendanceDetails.values
                                    .sortedByDescending { it.workDate }
                                    .take(30)
                                    .map { d ->
                                        val st = (d.status ?: "unknown").replace('_', ' ')
                                            .replaceFirstChar { it.uppercase() }
                                        val hrs = formatHoursLabel(d.hours) ?: "—"
                                        val pct = if (d.hours != null) ((d.hours / 9.0) * 100.0).roundToInt().coerceIn(0, 100) else 0
                                        com.sumago.fieldwork.ui.screens.ReportRowUi(
                                            id = d.workDate,
                                            name = formatIsoDay(d.workDate) ?: d.workDate,
                                            metaLine = "$st · $hrs",
                                            percent = pct
                                        )
                                    },
                                workRows = workLogRows.take(30).map { w ->
                                    val st = w.status.replaceFirstChar { it.uppercase() }
                                    val dt = w.startedAt?.take(10)?.let { formatIsoDay(it) ?: it } ?: ""
                                    com.sumago.fieldwork.ui.screens.ReportRowUi(
                                        id = w.id,
                                        name = w.title.ifBlank { "Work log" },
                                        metaLine = listOf(dt, st).filter { it.isNotBlank() }.joinToString(" · "),
                                        percent = 0
                                    )
                                },
                                hoursRows = attendanceHours.entries
                                    .sortedByDescending { it.key }
                                    .take(30)
                                    .map { (date, h) ->
                                        val pct = if (h != null) ((h / 9.0) * 100.0).roundToInt().coerceIn(0, 100) else 0
                                        com.sumago.fieldwork.ui.screens.ReportRowUi(
                                            id = date,
                                            name = formatIsoDay(date) ?: date,
                                            metaLine = formatHoursLabel(h) ?: "Open day",
                                            percent = pct
                                        )
                                    },
                                onAvatarClick = { switchTab(BottomTab.More) },
                                onExportClick = {
                                    scope.launch {
                                        val res = com.sumago.fieldwork.data.ReportExport
                                            .writeXlsx(appContext)
                                        val out = res.getOrNull()
                                        if (out == null) {
                                            snackbarHostState.showSnackbar(
                                                "Could not build the report: " +
                                                    (res.exceptionOrNull()?.message ?: "unknown error")
                                            )
                                        } else {
                                            val attLabel = if (out.attendanceRows == 1) "1 attendance row" else "${out.attendanceRows} attendance rows"
                                            val logLabel = if (out.workLogRows == 1) "1 work log" else "${out.workLogRows} work logs"
                                            SumagoHaptics.confirm(rootView)
                                            snackbarHostState.showSnackbar(
                                                "Report ready: ${out.file.name} ($attLabel, $logLabel)"
                                            )
                                            // Hand the file out of the app: the document says
                                            // download as Excel, so the sheet has to be able to
                                            // leave the phone.
                                            runCatching {
                                                val uri = androidx.core.content.FileProvider.getUriForFile(
                                                    appContext,
                                                    appContext.packageName + ".fileprovider",
                                                    out.file
                                                )
                                                val send = android.content.Intent(
                                                    android.content.Intent.ACTION_SEND
                                                ).apply {
                                                    type = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                                                    putExtra(android.content.Intent.EXTRA_STREAM, uri)
                                                    putExtra(
                                                        android.content.Intent.EXTRA_SUBJECT,
                                                        "Sumago Field Work report"
                                                    )
                                                    addFlags(
                                                        android.content.Intent
                                                            .FLAG_GRANT_READ_URI_PERMISSION
                                                    )
                                                }
                                                appContext.startActivity(
                                                    android.content.Intent.createChooser(
                                                        send,
                                                        "Send the report"
                                                    ).addFlags(
                                                        android.content.Intent
                                                            .FLAG_ACTIVITY_NEW_TASK
                                                    )
                                                )
                                            }.onFailure {
                                                snackbarHostState.showSnackbar(
                                                    "Could not open the share sheet: " +
                                                        (it.message ?: "unknown error")
                                                )
                                            }
                                        }
                                    }
                                },
                                rangeLabel = attendanceRangeLabel(attendanceDates)
                            )

                            Route.LeaveRequest -> Screen13LeaveRequest(
                                casualLeft = session?.casualLeft,
                                casualTotal = session?.casualTotal,
                                submitting = leaveSubmitting,
                                onDirtyChange = { unsavedDirty = it },
                                onBack = { pop() },
                                onSubmit = { from, to, type, reason ->
                                    scope.launch {
                                        leaveSubmitting = true
                                        try {
                                            val res = com.sumago.fieldwork.data.FieldWrites.saveLeave(
                                                fromDate = from,
                                                toDate = to,
                                                leaveType = type,
                                                reason = reason
                                            )
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                leaveRows = com.sumago.fieldwork.data.Session.loadLeaveRequests()
                                                unsavedDirty = false
                                                snackbarHostState.showSnackbar("Leave request sent to your manager")
                                                popImmediate()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Could not send: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                                )
                                            }
                                        } finally {
                                            leaveSubmitting = false
                                        }
                                    }
                                }
                            )

                            Route.ProfileSettings -> Screen14ProfileSettings(
                                session = session,
                                hasUnreadNotifications = unreadCount > 0,
                                isManager = !session?.role.isNullOrBlank() &&
                                    !session.role.equals("employee", ignoreCase = true),
                                onTeamMapClick = { switchTab(BottomTab.Map) },
                                onReviewQueueClick = { push(Route.ReviewQueue) },
                                onPlanVsActualClick = { push(Route.PlanVsActual) },
                                onReportsClick = { push(Route.Reports) },
                                lastSync = Session.lastSync,
                                pendingCount = queuedActions.size,
                                onBellClick = { push(Route.Notifications) },
                                onTrackingPrivacyClick = { push(Route.LocationConsent) },
                                onPendingUploadsClick = { push(Route.OfflineQueue) },
                                onNotificationsClick = { push(Route.Notifications) },
                                onChangePasswordClick = { push(Route.ChangePassword) },
                                onHelpClick = {
                                    scope.launch {
                                        val mgr = session?.managerName
                                        snackbarHostState.showSnackbar(
                                            if (!mgr.isNullOrBlank()) "Contact your manager ($mgr) or admin for support."
                                            else "Contact your manager or Sumago admin for support."
                                        )
                                    }
                                },
                                onSignOutClick = {
                                    scope.launch {
                                        Session.signOut(appContext)
                                        authRoute = Route.SignInPassword
                                    }
                                }
                            )

                            Route.ChangePassword -> Screen30ChangePassword(
                                onBack = { pop() },
                                saving = pwdSaving,
                                error = pwdError,
                                onSave = { pw ->
                                    scope.launch {
                                        pwdSaving = true
                                        pwdError = null
                                        try {
                                            val res = Session.changePassword(pw)
                                            if (res.isSuccess) {
                                                SumagoHaptics.confirm(rootView)
                                                snackbarHostState.showSnackbar("Password changed")
                                                pop()
                                            } else {
                                                SumagoHaptics.reject(rootView)
                                                pwdError = res.exceptionOrNull()?.message ?: "Could not change the password"
                                            }
                                        } finally {
                                            pwdSaving = false
                                        }
                                    }
                                }
                            )

                            Route.CheckInOutsideReason -> Screen15CheckInOutsideReason(
                                distanceLabel = liveDistanceLabel() ?: formatSiteMetres(session),
                                onConfirmOutside = { reason ->
                                    scope.launch {
                                        val f = if (fixUsable) deviceFix else null
                                        val selfie = pendingOutsideSelfieFile
                                        when {
                                            f == null -> {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "No location fix yet. Move into the open and try again."
                                                )
                                            }
                                            selfie == null -> {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Take a selfie first before checking in outside."
                                                )
                                            }
                                            else -> {
                                                val upload = com.sumago.fieldwork.data.FieldWrites.uploadSelfie(selfie)
                                                val path = upload.getOrNull()
                                                if (path == null) {
                                                    SumagoHaptics.reject(rootView)
                                                    snackbarHostState.showSnackbar(
                                                        "Could not upload the photo: " +
                                                            (upload.exceptionOrNull()?.message ?: "unknown error")
                                                    )
                                                } else {
                                                    val res = com.sumago.fieldwork.data.FieldWrites.checkIn(
                                                        latitude = f.latitude,
                                                        longitude = f.longitude,
                                                        accuracyM = f.accuracyM.toDouble(),
                                                        photoPath = path,
                                                        outsideReason = reason
                                                    )
                                                    if (res.isSuccess) {
                                                        SumagoHaptics.confirm(rootView)
                                                        pendingOutsideSelfieFile = null
                                                        Session.refresh()
                                                        com.sumago.fieldwork.data.LocationTrackingService
                                                            .start(appContext)
                                                        push(Route.CheckInConfirmed)
                                                    } else {
                                                        SumagoHaptics.reject(rootView)
                                                        snackbarHostState.showSnackbar(writeError(res.exceptionOrNull()))
                                                    }
                                                }
                                            }
                                        }
                                    }
                                },
                                onCancel = {
                                    pendingOutsideSelfieFile = null
                                    pop()
                                }
                            )

                            Route.CheckInConfirmed -> Screen16CheckInConfirmed(
                                workDate = formatWorkDate(session?.workDate),
                                siteName = session?.siteName,
                                checkInTime = formatClock(session?.checkInAt),
                                distanceLabel = formatSiteDistance(session),
                                nextPlanItem = plans.firstOrNull(),
                                onStartDay = { resetToHome() },
                                onReviewPlan = {
                                    // Clear Today stack back to HomeToday before jumping to Plan.
                                    tabStacks.getValue(BottomTab.Today).apply {
                                        clear()
                                        add(Route.HomeToday)
                                    }
                                    switchTab(BottomTab.Plan)
                                }
                            )

                            Route.PhotoCapture -> Screen17PhotoCapture(
                                siteName = session?.siteName,
                                accuracyM = if (fixUsable) deviceFix?.accuracyM?.toDouble() else null,
                                onClose = { pop() },
                                onPhotoReady = { file ->
                                    scope.launch {
                                        val logId = photoTargetWorkLogId ?: workLogRows.firstOrNull {
                                            it.status.equals("draft", ignoreCase = true) ||
                                                it.status.equals("submitted", ignoreCase = true)
                                        }?.id
                                        if (logId == null) {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar(
                                                "Save a work log first: a photo has to belong to one."
                                            )
                                        } else {
                                            val up = com.sumago.fieldwork.data.FieldWrites
                                                .uploadSelfie(file)
                                            val path = up.getOrNull()
                                            if (path == null) {
                                                SumagoHaptics.reject(rootView)
                                                snackbarHostState.showSnackbar(
                                                    "Photo upload failed: " +
                                                        (up.exceptionOrNull()?.message ?: "unknown error")
                                                )
                                            } else {
                                                val usable = if (fixUsable) deviceFix else null
                                                val lat = usable?.latitude
                                                val lon = usable?.longitude
                                                val res = com.sumago.fieldwork.data.FieldWrites
                                                    .saveWorkLogPhoto(
                                                        workLogId = logId,
                                                        storagePath = path,
                                                        lat = lat,
                                                        lon = lon,
                                                        takenAt = java.time.OffsetDateTime.now().toString()
                                                    )
                                                if (res.isSuccess) {
                                                    SumagoHaptics.confirm(rootView)
                                                    pop()
                                                } else {
                                                    SumagoHaptics.reject(rootView)
                                                    snackbarHostState.showSnackbar(
                                                        "Photo saved to storage but the record failed: " +
                                                            (res.exceptionOrNull()?.message ?: "unknown error")
                                                    )
                                                }
                                            }
                                        }
                                    }
                                },
                                onCaptureFailed = { msg ->
                                    scope.launch {
                                        snackbarHostState.showSnackbar("Camera: " + msg)
                                    }
                                }
                            )

                            Route.LocationConsent -> Screen18LocationConsent(
                                // A denial keeps the consent screen up: the screen itself says what
                                // is wrong and what to do, instead of dropping the user on Home with
                                // a message that fades.
                                onDenied = {},
                                onAllow = { push(Route.CheckInSelfie) },
                                onNotNow = { pop() }
                            )

                            Route.AddPlanItem -> Screen20AddPlanItem(
                                saveLabel = if (planDate == todayIso)
                                    "Save to today's plan"
                                else "Save to " + (formatIsoDay(planDate) ?: "the plan"),
                                selectedPlaceName = selectedPlace?.name ?: session?.siteName,
                                siteDistanceLabel = formatSiteMetres(session)?.replace(" from site", " away"),
                                siteLat = selectedPlace?.lat ?: session?.siteLat,
                                siteLon = selectedPlace?.lon ?: session?.siteLon,
                                onDirtyChange = { unsavedDirty = it },
                                onBack = {
                                    selectedPlace = null
                                    pop()
                                },
                                onChangePlace = {
                                    pickingPlaceForForm = true
                                    push(Route.Places)
                                },
                                onSave = { title, note, plannedTime ->
                                    scope.launch {
                                        val plannedAtIso = if (plannedTime.isNotBlank()) {
                                            runCatching {
                                                val ld = java.time.LocalDate.parse(planDate)
                                                val lt = java.time.LocalTime.parse(plannedTime)
                                                ld.atTime(lt).atZone(java.time.ZoneId.of("Asia/Kolkata"))
                                                    .toOffsetDateTime().toString()
                                            }.getOrNull()
                                        } else null
                                        val res = com.sumago.fieldwork.data.FieldWrites.savePlanItem(
                                            title = if (note.isBlank()) title else title + " — " + note,
                                            workDate = planDate,
                                            plannedAt = plannedAtIso
                                        )
                                        if (res.isSuccess) {
                                            SumagoHaptics.confirm(rootView)
                                            FieldRepository.refreshPlans()
                                            selectedPlace = null
                                            unsavedDirty = false
                                            popImmediate()
                                        } else {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar(
                                                "Could not save: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                            )
                                        }
                                    }
                                }
                            )

                            Route.FieldMeeting -> Screen21FieldMeeting(
                                onDirtyChange = { unsavedDirty = it },
                                onBack = { pop() },
                                onChangePlace = {
                                    pickingPlaceForForm = true
                                    push(Route.Places)
                                },
                                onSave = { peopleMet, placeText, topicsText, decisionsText, followUpText ->
                                    val resolvedPlace = placeText.ifBlank { selectedPlace?.name ?: session?.siteName ?: "" }
                                    val meetingNotes = buildString {
                                        appendLine(
                                            "People met: " +
                                                if (peopleMet.isEmpty()) "none recorded"
                                                else peopleMet.joinToString(", ")
                                        )
                                        appendLine("Place: " + resolvedPlace.ifBlank { "not recorded" })
                                        appendLine("Topics: " + topicsText.ifBlank { "not recorded" })
                                        appendLine("Decisions: " + decisionsText.ifBlank { "not recorded" })
                                        append("Next follow-up: " + followUpText.ifBlank { "not recorded" })
                                    }
                                    scope.launch {
                                        val res = com.sumago.fieldwork.data.FieldWrites.saveWorkLog(
                                            title = topicsText.ifBlank { "Field meeting" },
                                            body = decisionsText,
                                            meetingNotes = meetingNotes
                                        )
                                        if (res.isSuccess) {
                                            SumagoHaptics.confirm(rootView)
                                            FieldRepository.refreshWorkLogs()
                                            if (followUpText.isNotBlank()) {
                                                val followDate = followUpText.substringBefore(' ')
                                                val followTime = followUpText.substringAfter(' ', "")
                                                val followIso = if (followTime.isNotBlank()) {
                                                    runCatching {
                                                        java.time.LocalDate.parse(followDate)
                                                            .atTime(java.time.LocalTime.parse(followTime))
                                                            .atZone(java.time.ZoneId.of("Asia/Kolkata"))
                                                            .toOffsetDateTime().toString()
                                                    }.getOrNull()
                                                } else null
                                                com.sumago.fieldwork.data.FieldWrites.savePlanItem(
                                                    title = "Follow-up: " + topicsText.ifBlank { "Field meeting" },
                                                    workDate = followDate,
                                                    plannedAt = followIso
                                                )
                                                FieldRepository.refreshPlans()
                                            }
                                            selectedPlace = null
                                            unsavedDirty = false
                                            popImmediate()
                                        } else {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar(
                                                "Could not save: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                            )
                                        }
                                    }
                                },
                                selectedPlaceName = selectedPlace?.name ?: session?.siteName,
                                siteDistanceLabel = formatSiteMetres(session)?.replace(" from site", " away"),
                                siteLat = selectedPlace?.lat ?: session?.siteLat,
                                siteLon = selectedPlace?.lon ?: session?.siteLon
                            )

                            Route.Places -> Screen22Places(
                                onBack = {
                                    pickingPlaceForForm = false
                                    pop()
                                },
                                assignedCount = places.count { it.type == "client" },
                                taggedCount = places.count { it.type != "client" },
                                places = places.filter { it.type == "client" }.map {
                                    PlaceRowUi(
                                        id = it.id,
                                        name = it.name,
                                        meta = it.createdAt?.take(10) ?: "",
                                        tone = 0
                                    )
                                },
                                recent = places.filter { it.type != "client" }.map {
                                    PlaceRowUi(
                                        id = it.id,
                                        name = it.name,
                                        meta = it.createdAt?.take(10) ?: "",
                                        tone = 2,
                                        recent = true
                                    )
                                },
                                hasUnreadNotifications = unreadCount > 0,
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) },
                                avatarInitials = avatarInitials,
                                onPlaceClick = { id ->
                                    if (pickingPlaceForForm) {
                                        selectedPlace = places.firstOrNull { it.id == id }
                                        pickingPlaceForForm = false
                                    }
                                    pop()
                                },
                                onTagPlace = { push(Route.TagPlace) }
                            )

                            Route.TagPlace -> Screen23TagPlace(
                                onSave = { placeName, lat, lon, kind ->
                                    scope.launch {
                                        val res = com.sumago.fieldwork.data.FieldWrites.savePlace(
                                            name = placeName,
                                            latitude = lat,
                                            longitude = lon,
                                            type = kind.lowercase()
                                        )
                                        if (res.isSuccess) {
                                            SumagoHaptics.confirm(rootView)
                                            FieldRepository.refreshPlaces()
                                            pop()
                                        } else {
                                            SumagoHaptics.reject(rootView)
                                            snackbarHostState.showSnackbar(
                                                "Could not save place: " + (res.exceptionOrNull()?.message ?: "unknown error")
                                            )
                                        }
                                    }
                                },
                                onCancel = { pop() },
                                siteLat = session?.siteLat,
                                siteLon = session?.siteLon,
                                siteName = session?.siteName
                            )

                            Route.AttendanceDayDetail -> {
                                val targetIso = attendanceDayIso ?: session?.workDate ?: todayIso
                                val isToday = targetIso == todayIso
                                val detail = attendanceDetails[targetIso]
                                val detailCheckIn = detail?.checkInAt ?: if (isToday) session?.checkInAt else null
                                val detailCheckOut = detail?.checkOutAt ?: if (isToday) session?.checkOutAt else null
                                val detailHours = detail?.hours?.let { formatHoursLabel(it) }
                                    ?: formatDuration(detailCheckIn, detailCheckOut)
                                val detailDist = detail?.distanceM?.let { "${it.roundToInt()} m from site" }
                                Screen24AttendanceDayDetail(
                                    onBack = { pop(); attendanceDayLabel = null; attendanceDayIso = null },
                                    dateLabel = attendanceDayLabel ?: formatIsoDay(targetIso) ?: formatWorkDate(session?.workDate),
                                    status = if (isToday) {
                                        checkInStatusLabel(session)
                                    } else {
                                        (detail?.status ?: attendanceStatus[targetIso] ?: "no_attendance")
                                            .replace('_', ' ')
                                            .replaceFirstChar { it.uppercase() }
                                    },
                                    rows = listOfNotNull(
                                        formatClock(detailCheckIn)?.let {
                                            DayDetailRowUi("Check-in", session?.siteName ?: "", it)
                                        },
                                        formatClock(detailCheckOut)?.let {
                                            DayDetailRowUi("Check-out", session?.siteName ?: "", it)
                                        },
                                        detailHours?.let {
                                            DayDetailRowUi("Hours worked", "", it)
                                        },
                                        detailDist?.let {
                                            DayDetailRowUi("Distance at check-in", detail?.outsideReason ?: "Recorded GPS", it)
                                        }
                                    )
                                )
                            }

                            Route.LeaveList -> Screen25LeaveList(
                                onBack = { pop() },
                                casualLeft = session?.casualLeft,
                                casualTotal = session?.casualTotal,
                                requests = leaveRows.map { row ->
                                    com.sumago.fieldwork.ui.screens.LeaveRequestRowUi(
                                        id = row.id,
                                        dateLabel = if (row.fromDate == row.toDate) {
                                            formatIsoDay(row.fromDate) ?: row.fromDate
                                        } else {
                                            (formatIsoDay(row.fromDate) ?: row.fromDate) + " - " +
                                                (formatIsoDay(row.toDate) ?: row.toDate)
                                        },
                                        meta = row.days.toString() +
                                            (if (row.days == 1) " day" else " days") +
                                            (if (row.type.isBlank()) "" else " - " + row.type.replace('_', ' ')),
                                        status = row.status.replaceFirstChar { it.uppercase() }
                                    )
                                },
                                avatarInitials = avatarInitials,
                                onApplyLeave = { push(Route.LeaveRequest) }
                            )

                            Route.ReviewQueue -> Screen26ReviewQueue(
                                isLoading = isRefreshing,
                                avatarInitials = avatarInitials,
                                onAvatarClick = { switchTab(BottomTab.More) },
                                onItemClick = { id -> reviewLogIdState.value = id; push(Route.ManagerReview) },
                                // A role that cannot see the queue gets told so, instead of an error that reads
                                // like the app is broken.
                                emptySubtitle = when {
                                    session?.role?.equals("employee", ignoreCase = true) == true ->
                                        "Only managers and admins see the review queue."
                                    reviewQueueError != null -> "Could not load the review queue"
                                    else -> null
                                },
                                queue = reviewQueueRows
                                    .filter { it.status == "submitted" || it.status == "returned" }
                                    .map { r ->
                                        reviewQueueRowUi(
                                            r,
                                            if (r.status == "returned") "Returned" else "Submitted"
                                        )
                                    },
                                reviewed = reviewQueueRows
                                    .filter { r ->
                                        r.status == "approved" && r.reviewedAt?.let { iso ->
                                            runCatching {
                                                java.time.OffsetDateTime.parse(iso)
                                                    .atZoneSameInstant(java.time.ZoneId.systemDefault())
                                                    .toLocalDate() == java.time.LocalDate.now()
                                            }.getOrDefault(false)
                                        } == true
                                    }
                                    .map { r -> reviewQueueRowUi(r, "Approved") }
                            )


                            Route.PlanVsActual -> Screen27PlanVsActual(
                                planItems = plans,
                                workDate = formatWorkDate(session?.workDate),
                                isLoading = isRefreshing,
                                hasUnreadNotifications = unreadCount > 0,
                                avatarInitials = avatarInitials,
                                onBellClick = { push(Route.Notifications) },
                                onAvatarClick = { switchTab(BottomTab.More) },
                                onReportClick = { push(Route.Reports) }
                            )

                            Route.Notifications -> {
                                val todayLocal = java.time.LocalDate.now()
                                fun rowDate(iso: String?): java.time.LocalDate? = runCatching {
                                    java.time.OffsetDateTime.parse(iso)
                                        .atZoneSameInstant(java.time.ZoneId.systemDefault())
                                        .toLocalDate()
                                }.getOrNull()
                                fun toUi(row: com.sumago.fieldwork.data.NotificationRow) =
                                    com.sumago.fieldwork.ui.screens.NotificationRowUi(
                                        id = row.id,
                                        title = row.title,
                                        body = row.body,
                                        time = formatClock(row.createdAt) ?: "",
                                        tone = if (row.kind == "work_log_reviewed") 0 else 3,
                                        unread = row.readAt == null
                                    )
                                val todayRows = notificationRows.filter { rowDate(it.createdAt) == todayLocal }
                                val earlierRows = notificationRows.filter { rowDate(it.createdAt) != todayLocal }
                                Screen28Notifications(
                                    unreadCount = unreadCount,
                                    onBack = { pop() },
                                    avatarInitials = avatarInitials,
                                    today = todayRows.map { toUi(it) },
                                    earlier = earlierRows.map { toUi(it) },
                                    onMarkAllRead = {
                                        val unreadIds = notificationRows.filter { it.readAt == null }.map { it.id }
                                        if (unreadIds.isNotEmpty()) {
                                            scope.launch {
                                                val res = com.sumago.fieldwork.data.FieldWrites.markNotificationsRead(unreadIds)
                                                if (res.isSuccess) {
                                                    SumagoHaptics.tick(rootView)
                                                    FieldRepository.refreshNotifications()
                                                } else {
                                                    SumagoHaptics.reject(rootView)
                                                    snackbarHostState.showSnackbar(
                                                        "Could not mark notifications read: " + writeError(res.exceptionOrNull())
                                                    )
                                                }
                                            }
                                        }
                                    }
                                )
                            }

                            Route.OfflineQueue -> {
                                val cm = appContext.getSystemService(android.content.Context.CONNECTIVITY_SERVICE)
                                    as? android.net.ConnectivityManager
                                var online by remember {
                                    mutableStateOf(
                                        cm?.getNetworkCapabilities(cm.activeNetwork)?.let { c ->
                                            c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                                                c.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                                        } ?: false
                                    )
                                }
                                DisposableEffect(cm) {
                                    if (cm == null) return@DisposableEffect onDispose { }
                                    val cb = object : android.net.ConnectivityManager.NetworkCallback() {
                                        override fun onAvailable(network: android.net.Network) { online = true }
                                        override fun onLost(network: android.net.Network) { online = false }
                                        override fun onCapabilitiesChanged(
                                            network: android.net.Network,
                                            caps: android.net.NetworkCapabilities
                                        ) {
                                            online = caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
                                                caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                                        }
                                    }
                                    runCatching { cm.registerDefaultNetworkCallback(cb) }
                                    onDispose { runCatching { cm.unregisterNetworkCallback(cb) } }
                                }
                                Screen29OfflineQueue(
                                    lastSync = Session.lastSync,
                                    queuedActions = queuedActions,
                                    isOffline = !online,
                                    onBack = { pop() },
                                    onRetryUpload = {
                                        scope.launch {
                                            val flushed = FieldRepository.flushQueue()
                                            val remaining = FieldRepository.queue.value.size
                                            FieldRepository.refreshPlans()
                                            val msg = when {
                                                flushed > 0 && remaining == 0 -> {
                                                    SumagoHaptics.confirm(rootView)
                                                    if (flushed == 1) "1 item uploaded" else "$flushed items uploaded"
                                                }
                                                flushed > 0 -> {
                                                    SumagoHaptics.tick(rootView)
                                                    "$flushed uploaded, $remaining still waiting"
                                                }
                                                remaining > 0 -> {
                                                    SumagoHaptics.reject(rootView)
                                                    if (remaining == 1) "1 item could not upload" else "$remaining items could not upload"
                                                }
                                                else -> "Nothing waiting to upload"
                                            }
                                            snackbarHostState.showSnackbar(msg)
                                        }
                                    }
                                )
                            }

                            Route.OtpLogin, Route.SignInPassword -> {}
                        }
                    }
                }
            }

            // With the keyboard open the bottom bar would sit under it and squeeze the form
            // between the bar and the IME. It steps aside; the screen's own imePadding then puts
            // its primary button directly above the keyboard.
            if (currentRoute.showsBottomBar() && !imeVisible) {
                FieldWorkBottomBar(
                    selectedTab = currentTab,
                    onTabSelected = ::switchTab
                )
            }
        }

        SumagoSnackbarHost(
            hostState = snackbarHostState,
            modifier = Modifier.align(Alignment.BottomCenter)
        )
    }
}

// Sparkline inputs for 02. Every value comes from the attendance rows; nothing is assumed.
private fun weekHoursBars(hours: Map<String, Double?>): List<Float> {
    val today = java.time.LocalDate.now()
    val series = (6 downTo 0).map { back ->
        hours[today.minusDays(back.toLong()).toString()] ?: 0.0
    }
    val max = series.maxOrNull() ?: 0.0
    // A sparkline needs a shape. With one day of data the other six bars are zero-width and the
    // mark reads as a stray tick, so it is not drawn at all until there are two days with hours.
    val nonZero = series.count { it > 0.0 }
    return if (max <= 0.0 || nonZero < 2) emptyList() else series.map { (it / max).toFloat() }
}

private fun weekPresentBars(dates: List<String>): List<Float> {
    val today = java.time.LocalDate.now()
    val present = dates.mapNotNull { runCatching { java.time.LocalDate.parse(it) }.getOrNull() }.toSet()
    return (6 downTo 0).map { back -> if (today.minusDays(back.toLong()) in present) 1f else 0f }
}

private fun monthPresentFraction(dates: List<String>): Float? {
    if (dates.isEmpty()) return null
    val today = java.time.LocalDate.now()
    val start = today.withDayOfMonth(1)
    val parsed = dates.mapNotNull { runCatching { java.time.LocalDate.parse(it) }.getOrNull() }
    val inMonth = parsed.count { !it.isBefore(start) && !it.isAfter(today) }
    val elapsed = today.dayOfMonth
    return if (elapsed <= 0) null else (inMonth.toFloat() / elapsed).coerceIn(0f, 1f)
}

/** "1h 00m" from a log's own timestamps; null when either end is missing. */
private fun hoursBetween(startIso: String?, endIso: String?): String? {
    if (startIso == null || endIso == null) return null
    return runCatching {
        val mins = java.time.Duration.between(
            java.time.OffsetDateTime.parse(startIso),
            java.time.OffsetDateTime.parse(endIso)
        ).toMinutes()
        if (mins <= 0) null else "%dh %02dm".format(mins / 60, mins % 60)
    }.getOrNull()
}

/** One queue row as 26 draws it: name and initials from field_review_queue(), never invented. */
private fun reviewQueueRowUi(r: com.sumago.fieldwork.data.FieldRepository.ReviewQueueEntry, statusLabel: String): com.sumago.fieldwork.ui.screens.ReviewQueueRowUi {
    val name = r.employeeName ?: "Employee"
    val initials = name.trim().split(" ").filter { it.isNotBlank() }.take(2).map { it.first().uppercaseChar() }.joinToString("")
    return com.sumago.fieldwork.ui.screens.ReviewQueueRowUi(
        id = r.workLogId,
        initials = if (initials.isBlank()) "?" else initials,
        name = name,
        metaLine = formatClock(r.startedAt) ?: "",
        title = r.title ?: "",
        status = statusLabel,
        avatarTone = if (statusLabel == "Approved") 1 else 0
    )
}

/** "2 Jan" from an ISO date, for the Plan header and the save label. */
private fun formatIsoDay(iso: String?): String? {
    if (iso.isNullOrBlank()) return null
    return runCatching {
        java.time.LocalDate.parse(iso).format(
            java.time.format.DateTimeFormatter.ofPattern("d MMM", java.util.Locale.ENGLISH)
        )
    }.getOrNull()
}
