package com.sumago.fieldwork.ui.navigation

import androidx.activity.compose.BackHandler
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BottomTab
import com.sumago.fieldwork.ui.components.FieldWorkBottomBar
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.screens.PlaceItemUi
import com.sumago.fieldwork.ui.screens.PlanItemUi
import com.sumago.fieldwork.ui.screens.Screen01OtpLogin
import com.sumago.fieldwork.ui.screens.Screen02HomeToday
import com.sumago.fieldwork.ui.screens.Screen03CheckInSelfie
import com.sumago.fieldwork.ui.screens.Screen04CheckOutHours
import com.sumago.fieldwork.ui.screens.Screen05DailyPlan
import com.sumago.fieldwork.ui.screens.Screen06WorkLogList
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
import com.sumago.fieldwork.ui.screens.Screen20AddPlanItem
import com.sumago.fieldwork.ui.screens.Screen21FieldMeeting
import com.sumago.fieldwork.ui.screens.Screen22Places
import com.sumago.fieldwork.ui.screens.Screen23TagPlace
import com.sumago.fieldwork.ui.screens.Screen24AttendanceDayDetail
import com.sumago.fieldwork.ui.screens.Screen25LeaveList
import com.sumago.fieldwork.ui.screens.Screen26ReviewQueue
import com.sumago.fieldwork.ui.screens.Screen27PlanVsActual
import com.sumago.fieldwork.ui.screens.Screen28Notifications
import com.sumago.fieldwork.ui.screens.Screen29OfflineQueue

sealed class Route(val key: String) {
    // Auth flow (no bottom bar)
    data object OtpLogin : Route("01_otp_login")
    data object SignInPassword : Route("19_sign_in_password")

    // Main app routes (each tab preserves its own back stack)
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
    Route.PlanVsActual,
    Route.Notifications -> true
    else -> false
}

@Composable
fun FieldWorkNavGraph() {
    var authRoute by remember { mutableStateOf<Route?>(Route.OtpLogin) }
    var currentTab by remember { mutableStateOf(BottomTab.Today) }

    // Shared in-memory UI state lifted above tabs/screens.
    var unreadNotificationsCount by remember { mutableIntStateOf(2) }

    val planItems = remember {
        mutableStateListOf(
            PlanItemUi(
                title = "Site measurement, Block B",
                subtitle = "09:30 · Satpur MIDC · 42 min",
                homeSubtitle = "09:30 · Satpur MIDC",
                status = "Done",
                isMorning = true
            ),
            PlanItemUi(
                title = "Material check at godown",
                subtitle = "12:00 · Ambad Link Rd · 1.8 km",
                homeSubtitle = "12:00 · Ambad Link Rd",
                status = "Next",
                isMorning = true
            ),
            PlanItemUi(
                title = "Client walkthrough",
                subtitle = "16:00 · Gangapur Rd",
                homeSubtitle = "16:00 · Gangapur Rd",
                status = "Planned",
                isMorning = false
            )
        )
    }

    val assignedPlaces = remember {
        mutableStateListOf(
            PlaceItemUi("Satpur MIDC, Plot 14", "Site", "Site · 38 m away · visited today", AppIcons.MapPin, PillTone.Blue),
            PlaceItemUi("Ambad godown", "Store", "Store · 1.8 km away · visited today", AppIcons.Clipboard, PillTone.Purple),
            PlaceItemUi("Gangapur Rd office", "Office", "Office · 4.6 km away · visited today", AppIcons.Flag, PillTone.Green),
            PlaceItemUi("Panchavati site", "Site", "Site · 7.1 km away · last Tue", AppIcons.MapPin, PillTone.Neutral),
            PlaceItemUi("Deolali yard", "Store", "Store · 18.4 km away · last week", AppIcons.Clipboard, PillTone.Neutral)
        )
    }

    val taggedPlaces = remember {
        mutableStateListOf(
            PlaceItemUi("Rane bungalow gate", "Site", "Site · tagged Tue · 3.2 km", AppIcons.Plus, PillTone.Amber),
            PlaceItemUi("Pathardi phata supplier", "Store", "Store · tagged 19 Dec", AppIcons.Plus, PillTone.Amber)
        )
    }

    var selectedPlanPlaceName by remember { mutableStateOf("Ambad godown") }
    var selectedPlanPlaceSubtitle by remember { mutableStateOf("Ambad Link Rd · 1.8 km away") }

    // Server sync hooks (no backend wired in this UI foundation pass).
    fun syncMarkAllNotificationsRead() {
        // TODO(server): PUT /api/notifications/read-all
        unreadNotificationsCount = 0
    }

    fun syncCreatePlanItem(item: PlanItemUi) {
        // TODO(server): POST /api/field/plans
        planItems.add(item)
    }

    fun syncCreatePlace(place: PlaceItemUi) {
        // TODO(server): POST /api/field/places
        taggedPlaces.add(place)
    }

    val tabStacks = remember {
        mapOf(
            BottomTab.Today to mutableStateListOf<Route>(Route.HomeToday),
            BottomTab.Plan to mutableStateListOf<Route>(Route.DailyPlan),
            BottomTab.Log to mutableStateListOf<Route>(Route.WorkLogList),
            BottomTab.Map to mutableStateListOf<Route>(Route.TeamOnMap),
            BottomTab.More to mutableStateListOf<Route>(Route.ProfileSettings)
        )
    }

    val stateHolder = rememberSaveableStateHolder()

    fun activeStack() = tabStacks.getValue(currentTab)

    fun push(route: Route) {
        activeStack().add(route)
    }

    fun pop() {
        val stack = activeStack()
        if (stack.size > 1) {
            val popped = stack.removeAt(stack.lastIndex)
            stateHolder.removeState("${currentTab.name}_${popped.key}")
        }
    }

    fun switchTab(tab: BottomTab) {
        if (tab == currentTab) {
            val stack = activeStack()
            while (stack.size > 1) {
                stack.removeAt(stack.lastIndex)
            }
        } else {
            currentTab = tab
        }
    }

    fun resetToHome() {
        authRoute = null
        currentTab = BottomTab.Today
        tabStacks.forEach { (tab, stack) ->
            val root = when (tab) {
                BottomTab.Today -> Route.HomeToday
                BottomTab.Plan -> Route.DailyPlan
                BottomTab.Log -> Route.WorkLogList
                BottomTab.Map -> Route.TeamOnMap
                BottomTab.More -> Route.ProfileSettings
            }
            stack.clear()
            stack.add(root)
        }
    }

    val currentAuth = authRoute
    if (currentAuth != null) {
        BackHandler(enabled = currentAuth != Route.OtpLogin) {
            authRoute = Route.OtpLogin
        }
        Crossfade(targetState = currentAuth, label = "auth") { route ->
            when (route) {
                Route.OtpLogin -> Screen01OtpLogin(
                    onVerify = { resetToHome() },
                    onUsePassword = { authRoute = Route.SignInPassword }
                )
                Route.SignInPassword -> Screen19SignInPassword(
                    onSignIn = { resetToHome() },
                    onForgotPassword = { authRoute = Route.OtpLogin }
                )
                else -> {}
            }
        }
        return
    }

    val stack = activeStack()
    val currentRoute = stack.last()

    BackHandler(enabled = stack.size > 1 || currentTab != BottomTab.Today) {
        if (stack.size > 1) {
            pop()
        } else {
            currentTab = BottomTab.Today
        }
    }

    Column(modifier = Modifier.fillMaxSize()) {
        Box(modifier = Modifier.weight(1f)) {
            stateHolder.SaveableStateProvider(key = "${currentTab.name}_${currentRoute.key}") {
                when (currentRoute) {
                    Route.HomeToday -> Screen02HomeToday(
                        planItems = planItems.map { Triple(it.title, it.homeSubtitle, "Planned") },
                        hasUnreadNotifications = unreadNotificationsCount > 0,
                        onCheckInClick = { push(Route.LocationConsent) },
                        onCheckOutClick = { push(Route.CheckOutHours) },
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onPlanClick = { switchTab(BottomTab.Plan) },
                        onPlacesClick = { push(Route.Places) },
                        onAttendanceClick = { push(Route.AttendanceCalendar) },
                        onWeekClick = { push(Route.PlanVsActual) },
                        onPlanItemClick = { push(Route.WorkLogEntry) }
                    )

                    Route.CheckInSelfie -> Screen03CheckInSelfie(
                        onClose = { pop() },
                        onShutterClick = { push(Route.CheckInConfirmed) }
                    )

                    Route.CheckOutHours -> Screen04CheckOutHours(
                        onBack = { pop() },
                        onCheckOut = { pop() },
                        onOutsideClick = { push(Route.CheckInOutsideReason) }
                    )

                    Route.DailyPlan -> Screen05DailyPlan(
                        planItems = planItems,
                        hasUnreadNotifications = unreadNotificationsCount > 0,
                        onAddPlanItem = { push(Route.AddPlanItem) },
                        onPlanItemClick = { push(Route.WorkLogEntry) },
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) }
                    )

                    Route.WorkLogList -> Screen06WorkLogList(
                        hasUnreadNotifications = unreadNotificationsCount > 0,
                        onNewWorkLog = { push(Route.WorkLogEntry) },
                        onReviewQueueClick = { push(Route.ReviewQueue) },
                        onMeetingClick = { push(Route.FieldMeeting) },
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) }
                    )

                    Route.WorkLogEntry -> Screen07WorkLogEntry(
                        onBack = { pop() },
                        onCameraClick = { push(Route.PhotoCapture) },
                        onSubmit = { pop() },
                        onPlanItemClick = { switchTab(BottomTab.Plan) },
                        onResultClick = { push(Route.FieldMeeting) }
                    )

                    Route.AttendanceCalendar -> Screen08AttendanceCalendar(
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onLeaveClick = { push(Route.LeaveList) },
                        onReportClick = { push(Route.Reports) },
                        onDayDetailClick = { push(Route.AttendanceDayDetail) }
                    )

                    Route.LiveLocationMyDay -> Screen09LiveLocationMyDay(
                        onBack = { pop() }
                    )

                    Route.TeamOnMap -> Screen10TeamOnMap(
                        onTeammateClick = { push(Route.LiveLocationMyDay) }
                    )

                    Route.ManagerReview -> Screen11ManagerReview(
                        onBack = { pop() },
                        onReturn = { pop() },
                        onApprove = { pop() }
                    )

                    Route.Reports -> Screen12Reports(
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onExportClick = {}
                    )

                    Route.LeaveRequest -> Screen13LeaveRequest(
                        onBack = { pop() },
                        onSendRequest = { pop() }
                    )

                    Route.ProfileSettings -> Screen14ProfileSettings(
                        onBellClick = { push(Route.Notifications) },
                        onTrackingPrivacyClick = { push(Route.LocationConsent) },
                        onPendingUploadsClick = { push(Route.OfflineQueue) },
                        onNotificationsClick = { push(Route.Notifications) },
                        onChangePasswordClick = { authRoute = Route.SignInPassword },
                        onSignOutClick = { authRoute = Route.OtpLogin }
                    )

                    Route.CheckInOutsideReason -> Screen15CheckInOutsideReason(
                        onConfirmOutside = { push(Route.CheckInConfirmed) },
                        onCancel = { pop() }
                    )

                    Route.CheckInConfirmed -> Screen16CheckInConfirmed(
                        onStartDay = {
                            resetToHome()
                        },
                        onReviewPlan = {
                            pop()
                            switchTab(BottomTab.Plan)
                        }
                    )

                    Route.PhotoCapture -> Screen17PhotoCapture(
                        onClose = { pop() },
                        onShutterClick = { pop() }
                    )

                    Route.LocationConsent -> Screen18LocationConsent(
                        onAllow = { push(Route.CheckInSelfie) },
                        onNotNow = { pop() }
                    )

                    Route.AddPlanItem -> Screen20AddPlanItem(
                        selectedPlaceName = selectedPlanPlaceName,
                        selectedPlaceSubtitle = selectedPlanPlaceSubtitle,
                        onBack = { pop() },
                        onChangePlace = { push(Route.Places) },
                        onSave = { title, placeName, plannedTime, estimate, note ->
                            val hour = plannedTime.substringBefore(":").toIntOrNull()
                            val isMorning = hour != null && hour < 12
                            val homeSubtitle = listOf(plannedTime, placeName)
                                .filter { it.isNotBlank() }
                                .joinToString(" · ")
                            val planSubtitle = listOf(plannedTime, placeName, estimate)
                                .filter { it.isNotBlank() }
                                .joinToString(" · ")
                            syncCreatePlanItem(
                                PlanItemUi(
                                    title = title,
                                    subtitle = planSubtitle,
                                    homeSubtitle = homeSubtitle,
                                    status = "Planned",
                                    isMorning = isMorning,
                                    note = note
                                )
                            )
                            pop()
                        }
                    )

                    Route.FieldMeeting -> Screen21FieldMeeting(
                        onBack = { pop() },
                        onSave = { pop() }
                    )

                    Route.Places -> Screen22Places(
                        assignedPlaces = assignedPlaces,
                        taggedPlaces = taggedPlaces,
                        hasUnreadNotifications = unreadNotificationsCount > 0,
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onPlaceClick = { place ->
                            if (stack.size >= 2 && stack[stack.lastIndex - 1] == Route.AddPlanItem) {
                                selectedPlanPlaceName = place.name
                                selectedPlanPlaceSubtitle = place.subtitle
                            }
                            pop()
                        },
                        onTagPlaceClick = { push(Route.TagPlace) }
                    )

                    Route.TagPlace -> Screen23TagPlace(
                        onSave = { name, type ->
                            syncCreatePlace(
                                PlaceItemUi(
                                    name = name,
                                    type = type,
                                    subtitle = "$type · tagged today",
                                    icon = AppIcons.Plus,
                                    tone = PillTone.Amber
                                )
                            )
                            pop()
                        },
                        onCancel = { pop() }
                    )

                    Route.AttendanceDayDetail -> Screen24AttendanceDayDetail(
                        onBack = { pop() },
                        onPhotosClick = { push(Route.PhotoCapture) }
                    )

                    Route.LeaveList -> Screen25LeaveList(
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onApplyLeave = { push(Route.LeaveRequest) }
                    )

                    Route.ReviewQueue -> Screen26ReviewQueue(
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onItemClick = { push(Route.ManagerReview) }
                    )

                    Route.PlanVsActual -> Screen27PlanVsActual(
                        onBellClick = { push(Route.Notifications) },
                        onAvatarClick = { switchTab(BottomTab.More) },
                        onReportClick = { push(Route.Reports) }
                    )

                    Route.Notifications -> Screen28Notifications(
                        unreadCount = unreadNotificationsCount,
                        onMarkAllRead = { syncMarkAllNotificationsRead() }
                    )

                    Route.OfflineQueue -> Screen29OfflineQueue(
                        onBack = { pop() },
                        onRetryUpload = {}
                    )

                    Route.OtpLogin, Route.SignInPassword -> {}
                }
            }
        }

        if (currentRoute.showsBottomBar()) {
            FieldWorkBottomBar(
                selectedTab = currentTab,
                onTabSelected = ::switchTab
            )
        }
    }
}
