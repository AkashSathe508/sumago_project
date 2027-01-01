package com.sumago.fieldwork.data

import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import java.util.UUID

/**
 * Offline action record carrying a stable client-generated UUID idempotency key (Item 19).
 * Reuse the same [idempotencyKey] across every retry so the server can deduplicate.
 */
data class QueuedAction(
    val idempotencyKey: String = UUID.randomUUID().toString(),
    val kind: String,
    val summary: String,
    val createdAtMs: Long = System.currentTimeMillis()
)

/**
 * One work-log entry, read-only projection of public.field_work_logs.
 * Columns confirmed against the hosted project: id, employee_id, title, body, status,
 * started_at, ended_at, created_at, updated_at, review_note, plan_item_id.
 * There is no site/place column and no stored hours on this table.
 */
data class WorkLogRow(
    val id: String,
    val title: String,
    val body: String,
    val status: String,
    val startedAt: String?,
    val endedAt: String?,
    val reviewNote: String?,
    val planItemId: String?,
    val employeeId: String? = null,
    val employeeName: String? = null,
    val reviewedAt: String? = null
)

/**
 * One notification row from public.field_notifications. `read_at` null is unread.
 * kind is the database's own value (for example work_log_reviewed); nothing is derived from it.
 */
data class NotificationRow(
    val id: String,
    val kind: String,
    val title: String,
    val body: String,
    val createdAt: String?,
    val readAt: String?
)

/**
 * Thin repository wrapper beside Session.kt and Supabase.kt (does not rewrite either file).
 * - Stale-while-revalidate cache for non-payroll data such as today's plan items (Item 6).
 * - Payroll-critical values (hours, attendance counts) are NEVER served from this cache.
 * - Client-side idempotency queue (Item 19).
 * - Soft-delete buffer for Undo snackbars (Item 5).
 */
object FieldRepository {

    private val _cachedPlans = MutableStateFlow<List<PlanRow>>(emptyList())
    val cachedPlans: StateFlow<List<PlanRow>> = _cachedPlans.asStateFlow()

    private val _pendingDeletes = MutableStateFlow<Set<String>>(emptySet())
    val pendingDeletes: StateFlow<Set<String>> = _pendingDeletes.asStateFlow()

    private val _queue = MutableStateFlow<List<QueuedAction>>(emptyList())
    val queue: StateFlow<List<QueuedAction>> = _queue.asStateFlow()

    private val _workLogs = MutableStateFlow<List<WorkLogRow>>(emptyList())
    val workLogs: StateFlow<List<WorkLogRow>> = _workLogs.asStateFlow()

    private val _attendanceDates = MutableStateFlow<List<String>>(emptyList())
    val attendanceDates: StateFlow<List<String>> = _attendanceDates.asStateFlow()

    /**
     * work_date -> field_attendance_days.hours, the generated column the database computes as
     * check-out minus check-in. Null while the day is still open. Hours are never recomputed here.
     */
    private val _attendanceHours = MutableStateFlow<Map<String, Double?>>(emptyMap())
    val attendanceHours: StateFlow<Map<String, Double?>> = _attendanceHours.asStateFlow()

    /** Per-day attendance record for Screen 24 day detail so past days show their own timestamps. */
    data class AttendanceDayDetail(
        val workDate: String,
        val status: String?,
        val checkInAt: String?,
        val checkOutAt: String?,
        val hours: Double?,
        val distanceM: Double?,
        val outsideReason: String?
    )

    /** work_date -> field_attendance_days.status, for the calendar colours on 08. */
    private val _attendanceStatus = MutableStateFlow<Map<String, String?>>(emptyMap())
    val attendanceStatus: StateFlow<Map<String, String?>> = _attendanceStatus.asStateFlow()

    private val _attendanceDetails = MutableStateFlow<Map<String, AttendanceDayDetail>>(emptyMap())
    val attendanceDetails: StateFlow<Map<String, AttendanceDayDetail>> = _attendanceDetails.asStateFlow()

    /** field_places, newest first. 22's list is built from these rows, never from a fixture. */
    private val _places = MutableStateFlow<List<PlaceRow>>(emptyList())
    val places: StateFlow<List<PlaceRow>> = _places.asStateFlow()

    /**
     * field_notifications for the signed-in employee, newest first. Columns confirmed against the
     * hosted project: id, user_id, kind, title, body, data, read_at, created_at.
     * 28 renders these rows and nothing else; read_at drives the unread styling.
     */
    private val _notifications = MutableStateFlow<List<NotificationRow>>(emptyList())
    val notifications: StateFlow<List<NotificationRow>> = _notifications.asStateFlow()

    /** field_team_snapshot() rows with a location, for 10. Empty when the caller has no reports. */
    private val _teamPoints = MutableStateFlow<List<TeamPoint>>(emptyList())
    val teamPoints: StateFlow<List<TeamPoint>> = _teamPoints.asStateFlow()

    data class PlaceRow(
        val id: String,
        val name: String,
        val lat: Double?,
        val lon: Double?,
        val type: String?,
        val createdAt: String?
    )

    data class TeamPoint(
        val id: String,
        val name: String,
        val lat: Double?,
        val lon: Double?,
        val lastSeen: String?
    )

    private val _isRefreshing = MutableStateFlow(false)
    val isRefreshing: StateFlow<Boolean> = _isRefreshing.asStateFlow()

    fun seedFromSession() {
        _cachedPlans.value = Session.plans
    }

    /** Re-reads Supabase in the background while keeping cached plan rows visible. */
    suspend fun refreshPlans(): Boolean {
        if (Session.current == null) return false
        _isRefreshing.value = true
        return try {
            val ok = Session.refresh()
            if (ok) {
                val hidden = _pendingDeletes.value
                _cachedPlans.value = Session.plans.filterNot { it.id in hidden }
            }
            ok
        } finally {
            _isRefreshing.value = false
        }
    }

    /** Optimistically toggles a plan item locally; reverts automatically if the callback fails. */
    fun applyLocalPlanOrderOrStatus(transform: (List<PlanRow>) -> List<PlanRow>): List<PlanRow> {
        val previous = _cachedPlans.value
        _cachedPlans.value = transform(previous)
        return previous
    }

    fun restorePlans(previous: List<PlanRow>) {
        _cachedPlans.value = previous
    }

    fun softDeletePlan(planId: String) {
        _pendingDeletes.value = _pendingDeletes.value + planId
        _cachedPlans.value = _cachedPlans.value.filterNot { it.id == planId }
    }

    fun undoDeletePlan(planId: String) {
        _pendingDeletes.value = _pendingDeletes.value - planId
        _cachedPlans.value = Session.plans.filterNot { it.id in _pendingDeletes.value }
    }

    private val flushMutex = kotlinx.coroutines.sync.Mutex()

    /** Clears all cached user state on sign-out so switching accounts never leaks data. */
    fun clear() {
        _cachedPlans.value = emptyList()
        _pendingDeletes.value = emptySet()
        _workLogs.value = emptyList()
        _reviewQueue.value = emptyList()
        _reviewQueueError.value = null
        _attendanceDates.value = emptyList()
        _attendanceHours.value = emptyMap()
        _attendanceStatus.value = emptyMap()
        _attendanceDetails.value = emptyMap()
        _teamAttendanceDates.value = emptyList()
        _teamAttendanceHours.value = emptyMap()
        _places.value = emptyList()
        _notifications.value = emptyList()
        _teamPoints.value = emptyList()
        _queue.value = emptyList()
    }

    /**
     * SELECT-only read of the signed-in employee's work logs, newest first. Approved read scope:
     * one list query per screen, no writes, no schema changes.
     */
    suspend fun refreshWorkLogs(): Boolean {
        if (Session.current == null) return false
        return try {
            val uid = Supabase.client.auth.currentUserOrNull()?.id ?: return false
            val raw = Supabase.client.postgrest["field_work_logs"].select {
                filter { eq("employee_id", uid) }
                order("started_at", Order.DESCENDING)
                limit(50)
            }.data
            val rows = JSONArray(raw)
            val out = ArrayList<WorkLogRow>(rows.length())
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                out.add(
                    WorkLogRow(
                        id = o.optString("id"),
                        title = o.optString("title"),
                        body = o.optString("body"),
                        status = o.optString("status"),
                        startedAt = if (o.isNull("started_at")) null else o.optString("started_at"),
                        endedAt = if (o.isNull("ended_at")) null else o.optString("ended_at"),
                        reviewNote = if (o.isNull("review_note")) null else o.optString("review_note"),
                        planItemId = if (o.isNull("plan_item_id")) null else o.optString("plan_item_id"),
                        employeeId = if (o.isNull("employee_id")) null else o.optString("employee_id"),
                        reviewedAt = if (o.isNull("reviewed_at")) null else o.optString("reviewed_at")
                    )
                )
            }
            val ids = out.mapNotNull { it.employeeId }.distinct()
            val names = HashMap<String, String>()
            if (ids.isNotEmpty()) {
                try {
                    val pRaw = Supabase.client.postgrest["profiles"].select {
                        filter { isIn("id", ids) }
                        limit(50)
                    }.data
                    val pArr = JSONArray(pRaw)
                    for (p in 0 until pArr.length()) {
                        val po = pArr.optJSONObject(p) ?: continue
                        val pid = po.optString("id")
                        val pnm = if (po.isNull("full_name")) null else po.optString("full_name")
                        if (pid.isNotEmpty() && !pnm.isNullOrBlank()) names[pid] = pnm
                    }
                } catch (_: Throwable) { }
            }
            _workLogs.value = out.map { row ->
                val nm = row.employeeId?.let { names[it] }
                if (nm == null) row else row.copy(employeeName = nm)
            }
            true
        } catch (_: Throwable) {
            false
        }
    }

    /**
     * The employee's attendance days, newest first. 12's range chip is built from these real rows
     * rather than showing a placeholder label.
     */
    /**
     * One row of public.field_review_queue(). The queue is read through the security-definer
     * function so the employee's name and the log's work_date come from the database.
     */
    data class ReviewQueueEntry(
        val workLogId: String,
        val employeeId: String,
        val employeeName: String?,
    val title: String?,
        val workDate: String?,
        val startedAt: String?,
        val endedAt: String?,
        val status: String,
        val body: String,
        val reviewNote: String?,
        val reviewedAt: String?
    )

    private val _reviewQueue = MutableStateFlow<List<ReviewQueueEntry>>(emptyList())
    val reviewQueue: StateFlow<List<ReviewQueueEntry>> = _reviewQueue.asStateFlow()
    private val _reviewQueueError = MutableStateFlow<String?>(null)
    val reviewQueueError: StateFlow<String?> = _reviewQueueError.asStateFlow()

    /**
     * field_review_queue() raises 42501 for an employee: that is an empty queue, not an error.
     * Any other failure is reported so the screen can say so.
     */
    suspend fun refreshReviewQueue(): Boolean {
        if (Session.current == null) return false
        return try {
            val raw = Supabase.client.postgrest.rpc("field_review_queue").data
            val rows = JSONArray(raw)
            val out = ArrayList<ReviewQueueEntry>(rows.length())
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                out.add(
                    ReviewQueueEntry(
                        workLogId = o.optString("work_log_id"),
                        employeeId = o.optString("employee_id"),
                        employeeName = if (o.isNull("employee_name")) null else o.optString("employee_name"),
                        title = if (o.isNull("title")) null else o.optString("title"),
                        workDate = if (o.isNull("work_date")) null else o.optString("work_date"),
                        startedAt = if (o.isNull("started_at")) null else o.optString("started_at"),
                        endedAt = if (o.isNull("ended_at")) null else o.optString("ended_at"),
                        status = o.optString("status"),
                        body = if (o.isNull("body")) "" else o.optString("body"),
                        reviewNote = if (o.isNull("review_note")) null else o.optString("review_note"),
                        reviewedAt = if (o.isNull("reviewed_at")) null else o.optString("reviewed_at")
                    )
                )
            }
            _reviewQueue.value = out
            _reviewQueueError.value = null
            true
        } catch (t: Throwable) {
            val msg = t.message ?: ""
            if (msg.contains("42501")) {
                _reviewQueue.value = emptyList()
                _reviewQueueError.value = null
                true
            } else {
                _reviewQueue.value = emptyList()
                _reviewQueueError.value = msg.ifBlank { "Could not load the review queue" }
                false
            }
        }
    }

    suspend fun refreshAttendanceDates(): Boolean {
        if (Session.current == null) return false
        return try {
            // Scoped to the signed-in user. Without this filter every user's Home tiles were
            // built from the whole table, so a manager saw the team's hours as their own week.
            val uid = Supabase.client.auth.currentUserOrNull()?.id ?: return false
            val raw = Supabase.client.postgrest["field_attendance_days"].select {
                filter { eq("employee_id", uid) }
                order("work_date", Order.DESCENDING)
                limit(120)
            }.data
            val rows = JSONArray(raw)
            val out = ArrayList<String>(rows.length())
            val hours = HashMap<String, Double?>()
            val statuses = HashMap<String, String?>()
            val details = HashMap<String, AttendanceDayDetail>()
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                val d = o.optString("work_date", "")
                if (d.isBlank() || d == "null") continue
                out.add(d)
                val h = if (o.isNull("hours")) null else o.optDouble("hours")
                val st = if (o.isNull("status")) null else o.optString("status")
                hours[d] = h
                statuses[d] = st
                details[d] = AttendanceDayDetail(
                    workDate = d,
                    status = st,
                    checkInAt = if (o.isNull("check_in_at")) null else o.optString("check_in_at"),
                    checkOutAt = if (o.isNull("check_out_at")) null else o.optString("check_out_at"),
                    hours = h,
                    distanceM = if (o.isNull("check_in_distance_m")) null else o.optDouble("check_in_distance_m"),
                    outsideReason = if (o.isNull("outside_reason")) null else o.optString("outside_reason")
                )
            }
            _attendanceDates.value = out
            _attendanceHours.value = hours
            _attendanceStatus.value = statuses
            _attendanceDetails.value = details
            true
        } catch (_: Throwable) {
            false
        }
    }

    /**
     * Team-wide attendance for a manager's Home tiles: every employee's rows for the last 120
     * days, in the same shape as the personal maps. The employee Home keeps reading the
     * scoped maps, so a manager sees team figures and an employee sees their own.
     */
    private val _teamAttendanceHours = MutableStateFlow<Map<String, Double?>>(emptyMap())
    val teamAttendanceHours: StateFlow<Map<String, Double?>> = _teamAttendanceHours.asStateFlow()
    private val _teamAttendanceDates = MutableStateFlow<List<String>>(emptyList())
    val teamAttendanceDates: StateFlow<List<String>> = _teamAttendanceDates.asStateFlow()

    suspend fun refreshTeamAttendance(): Boolean {
        if (Session.current == null) return false
        return try {
            val raw = Supabase.client.postgrest["field_attendance_days"].select {
                order("work_date", Order.DESCENDING)
                limit(500)
            }.data
            val rows = JSONArray(raw)
            val dates = ArrayList<String>(rows.length())
            val hours = HashMap<String, Double?>()
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                val d = o.optString("work_date", "")
                if (d.isBlank() || d == "null") continue
                dates.add(d)
                val h = if (o.isNull("hours")) 0.0 else o.optDouble("hours", 0.0).takeIf { it.isFinite() } ?: 0.0
                hours[d] = (hours[d] ?: 0.0) + h
            }
            _teamAttendanceDates.value = dates.distinct()
            _teamAttendanceHours.value = hours
            true
        } catch (_: Throwable) {
            false
        }
    }

    /** SELECT-only read of field_places. The app can select it; field_sites it cannot. */
    suspend fun refreshPlaces(): Boolean {
        if (Session.current == null) return false
        return try {
            val raw = Supabase.client.postgrest["field_places"].select {
                order("created_at", Order.DESCENDING)
                limit(60)
            }.data
            val rows = JSONArray(raw)
            val out = ArrayList<PlaceRow>(rows.length())
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                out.add(
                    PlaceRow(
                        id = o.optString("id"),
                        name = o.optString("name"),
                        lat = if (o.isNull("lat")) null else o.optDouble("lat"),
                        lon = if (o.isNull("lon")) null else o.optDouble("lon"),
                        type = if (o.isNull("type")) null else o.optString("type"),
                        createdAt = if (o.isNull("created_at")) null else o.optString("created_at")
                    )
                )
            }
            _places.value = out
            true
        } catch (_: Throwable) {
            false
        }
    }

    /** SELECT-only read of field_notifications, newest first. read_at null means unread. */
    suspend fun refreshNotifications(): Boolean {
        if (Session.current == null) return false
        return try {
            val raw = Supabase.client.postgrest["field_notifications"].select {
                order("created_at", Order.DESCENDING)
                limit(50)
            }.data
            val rows = JSONArray(raw)
            val out = ArrayList<NotificationRow>(rows.length())
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                out.add(
                    NotificationRow(
                        id = o.optString("id"),
                        kind = o.optString("kind"),
                        title = o.optString("title"),
                        body = if (o.isNull("body")) "" else o.optString("body"),
                        createdAt = if (o.isNull("created_at")) null else o.optString("created_at"),
                        readAt = if (o.isNull("read_at")) null else o.optString("read_at")
                    )
                )
            }
            _notifications.value = out
            true
        } catch (_: Throwable) {
            false
        }
    }

    /**
     * field_team_snapshot() for 10. Its column names are not documented to the client, so each
     * field is read defensively: a row without a location simply does not become a map point.
     */
    suspend fun refreshTeam(): Boolean {
        if (Session.current == null) return false
        return try {
            val raw = Supabase.client.postgrest.rpc("field_team_snapshot").data
            val rows = JSONArray(raw)
            val out = ArrayList<TeamPoint>(rows.length())
            for (i in 0 until rows.length()) {
                val o = rows.optJSONObject(i) ?: continue
                val lat = firstDouble(o, "lat", "latitude", "last_lat", "last_latitude")
                val lon = firstDouble(o, "lon", "lng", "longitude", "last_lon", "last_longitude")
                out.add(
                    TeamPoint(
                        id = optStr(o, "employee_id").ifBlank { optStr(o, "id") },
                        name = optStr(o, "full_name").ifBlank { optStr(o, "name") },
                        lat = lat,
                        lon = lon,
                        lastSeen = optStr(o, "last_seen").ifBlank {
                            optStr(o, "last_seen_at").ifBlank { optStr(o, "updated_at") }
                        }.ifBlank { null }
                    )
                )
            }
            _teamPoints.value = out
            true
        } catch (_: Throwable) {
            false
        }
    }

    private fun optStr(o: org.json.JSONObject, key: String): String =
        if (o.isNull(key)) "" else o.optString(key, "").let { if (it == "null") "" else it }

    private fun firstDouble(o: org.json.JSONObject, vararg keys: String): Double? {
        for (k in keys) {
            if (!o.isNull(k) && o.has(k)) {
                val v = o.optDouble(k, Double.NaN)
                if (v.isFinite()) return v
            }
        }
        return null
    }

    fun enqueue(kind: String, summary: String): QueuedAction {
        val action = QueuedAction(kind = kind, summary = summary)
        _queue.value = _queue.value + action
        return action
    }

    fun clearQueueItem(idempotencyKey: String) {
        _queue.value = _queue.value.filterNot { it.idempotencyKey == idempotencyKey }
    }

    /**
     * Sends every queued action and removes the ones the server accepted. Returns how many went.
     * Guarded by a Mutex so rapid taps cannot double-send the same queue.
     */
    suspend fun flushQueue(): Int {
        if (!flushMutex.tryLock()) return 0
        try {
            var sent = 0
            for (action in _queue.value.toList()) {
                val result = when (action.kind) {
                    "plan_item" -> FieldWrites.savePlanItem(action.summary, Session.current?.workDate)
                    "work_log" -> FieldWrites.saveWorkLog(
                        title = action.summary,
                        body = action.summary,
                        clientId = action.idempotencyKey
                    )
                    else -> Result.failure(IllegalStateException("Unknown action " + action.kind))
                }
                if (result.isSuccess) {
                    clearQueueItem(action.idempotencyKey)
                    sent++
                }
            }
            return sent
        } finally {
            flushMutex.unlock()
        }
    }
}
