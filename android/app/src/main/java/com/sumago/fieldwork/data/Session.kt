package com.sumago.fieldwork.data

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import io.github.jan.supabase.postgrest.postgrest
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.time.OffsetDateTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Date
import java.util.Locale

/** One row of field_leave_requests as the leave list needs it. */
data class LeaveRow(
    val id: String,
    val fromDate: String,
    val toDate: String,
    val days: Int,
    val type: String,
    val status: String,
    val createdAt: String
)

/** One row of field_plan_items as the screens need it. */
data class PlanRow(
    val id: String,
    val title: String,
    val timeLabel: String,
    val status: String,
    val sortKey: String,
    /** The day this item belongs to. The selected day is what filters the list, not this row. */
    val workDate: String? = null
)

/** What field_bootstrap() gives the app about the signed-in employee. */
data class SessionUi(
    val fullName: String,
    val email: String,
    val role: String,
    val employeeCode: String?,
    val siteName: String?,
    val siteLat: Double?,
    val siteLon: Double?,
    val managerName: String?,
    val workDate: String?,
    val checkInAt: String?,
    val checkOutAt: String?,
    val checkInDistanceM: Double?,
    val siteRadiusM: Int?,
    val unread: Int,
    val casualLeft: Int?,
    val casualTotal: Int?,
    val serverTime: String?
) {
    val checkedIn: Boolean get() = checkInAt != null && checkOutAt == null

    val initials: String
        get() = fullName.trim()
            .split(" ")
            .filter { it.isNotBlank() }
            .take(2)
            .map { it.first().uppercaseChar() }
            .joinToString("")
}

/**
 * Live session state. Sign-in goes to the hosted Supabase project (auth), then field_bootstrap()
 * and today's plan items come from Postgres. Everything here is real data; when it is empty the
 * screens say so rather than showing fixtures.
 */
object Session {

    var current by mutableStateOf<SessionUi?>(null)
        private set

    var plans by mutableStateOf<List<PlanRow>>(emptyList())
        private set

    var error by mutableStateOf<String?>(null)
    var busy by mutableStateOf(false)
        private set

    var lastSync by mutableStateOf<String?>(null)
        private set

    suspend fun signIn(emailText: String, password: String): Boolean {
        if (!Supabase.configured) {
            error = "No Supabase credentials in android/local.properties"
            return false
        }
        if (emailText.isBlank() || password.isBlank()) {
            error = "Enter your e-mail and password"
            return false
        }
        busy = true
        error = null
        return try {
            Supabase.client.auth.signInWith(Email) {
                email = emailText.trim()
                this.password = password
            }
            refresh()
        } catch (t: Throwable) {
            error = readable(t)
            current = null
            plans = emptyList()
            false
        } finally {
            busy = false
        }
    }

    /**
     * Restores a stored Supabase session on launch, then re-reads the bootstrap payload.
     * Called once from the nav graph so a reinstall or an activity recreation (dark mode) lands
     * on the home screen instead of the sign-in screen. Returns false when nobody is signed in.
     */
    suspend fun restore(): Boolean {
        if (!Supabase.configured) return false
        var ok = try {
            refresh()
        } catch (_: Throwable) {
            false
        }
        if (!ok) {
            current = null
            plans = emptyList()
            error = null
        }
        return ok
    }

    /** Re-reads the bootstrap payload and today's plan. Safe to call any time a session exists. */
    suspend fun refresh(): Boolean {
        return try {
            val root = JSONObject(Supabase.client.postgrest.rpc("field_bootstrap").data)
            val profile = root.optJSONObject("profile")
            val fieldProfile = root.optJSONObject("field_profile")
            val site = root.optJSONObject("site")
            val manager = root.optJSONObject("manager")
            val balance = root.optJSONObject("leave_balance")
            val today = root.optJSONObject("today")

            val casualTotal = balance?.let { int(it, "casual_total") }
            val casualUsed = balance?.let { int(it, "casual_used") }

            current = SessionUi(
                fullName = str(profile, "full_name") ?: "Employee",
                email = str(profile, "email") ?: "",
                role = str(root, "role") ?: str(profile, "role") ?: "",
                employeeCode = str(fieldProfile, "employee_code"),
                siteName = str(site, "name"),
                siteLat = dbl(site, "lat"),
                siteLon = dbl(site, "lon"),
                managerName = str(manager, "full_name"),
                workDate = str(today, "work_date"),
                checkInAt = str(today, "check_in_at"),
                checkOutAt = str(today, "check_out_at"),
                checkInDistanceM = dbl(today, "check_in_distance_m"),
                siteRadiusM = int(site, "radius_m"),
                unread = int(root, "unread_notifications") ?: 0,
                casualLeft = if (casualTotal != null && casualUsed != null) casualTotal - casualUsed else null,
                casualTotal = casualTotal,
                serverTime = str(root, "server_time")
            )
            plans = loadPlans(current?.workDate)
            lastSync = SimpleDateFormat("HH:mm:ss", Locale.ENGLISH).format(Date())
            error = null
            true
        } catch (t: Throwable) {
            error = readable(t)
            false
        }
    }

    /**
     * Sets a new password for the signed-in user. The session is kept: changing a password must
     * not sign anyone out, which is what happened when the More row jumped to the sign-in screen.
     */
    suspend fun changePassword(newPassword: String): Result<Unit> {
        if (newPassword.length < 8) {
            return Result.failure(IllegalArgumentException("Use at least 8 characters"))
        }
        return runCatching {
            Supabase.client.auth.updateUser {
                password = newPassword
            }
            Unit
        }
    }

    suspend fun signOut(context: android.content.Context? = null) {
        if (context != null) LocationTrackingService.stop(context)
        try {
            Supabase.client.auth.signOut()
        } catch (_: Throwable) {
            // clearing local state matters more than the server round trip
        }
        FieldRepository.clear()
        current = null
        plans = emptyList()
        error = null
        lastSync = null
    }

    /**
     * The signed-in user's own leave requests, newest first. The list screen had no loader
     * behind it, so it always showed "No leave requests yet" even when rows existed.
     */
    suspend fun loadLeaveRequests(): List<LeaveRow> {
        val uid = Supabase.client.auth.currentUserOrNull()?.id ?: return emptyList()
        val raw = runCatching {
            Supabase.client.postgrest["field_leave_requests"].select {
                filter { eq("employee_id", uid) }
            }.data
        }.getOrNull() ?: return emptyList()
        val rows = JSONArray(raw)
        val out = ArrayList<LeaveRow>(rows.length())
        for (i in 0 until rows.length()) {
            val o = rows.optJSONObject(i) ?: continue
            out.add(
                LeaveRow(
                    id = str(o, "id") ?: "",
                    fromDate = str(o, "from_date") ?: "",
                    toDate = str(o, "to_date") ?: "",
                    days = o.optInt("days", 0),
                    type = str(o, "leave_type") ?: "",
                    status = str(o, "status") ?: "",
                    createdAt = str(o, "created_at") ?: ""
                )
            )
        }
        return out.sortedByDescending { it.createdAt }
    }

    private suspend fun loadPlans(workDate: String?): List<PlanRow> {
        val uid = Supabase.client.auth.currentUserOrNull()?.id ?: return emptyList()
        val raw = if (workDate == null) {
            Supabase.client.postgrest["field_plan_items"].select {
                filter { eq("employee_id", uid) }
                limit(200)
            }.data
        } else {
            Supabase.client.postgrest["field_plan_items"].select {
                filter {
                    eq("employee_id", uid)
                    eq("work_date", workDate)
                }
            }.data
        }
        val rows = JSONArray(raw)
        val out = ArrayList<PlanRow>(rows.length())
        for (i in 0 until rows.length()) {
            val o = rows.optJSONObject(i) ?: continue
            val date = str(o, "work_date")
            val plannedAt = str(o, "planned_at")
            out.add(
                PlanRow(
                    id = str(o, "id") ?: "",
                    title = str(o, "title") ?: "(untitled)",
                    timeLabel = clock(plannedAt),
                    status = statusLabel(str(o, "status")),
                    sortKey = plannedAt ?: "",
                    workDate = date
                )
            )
        }
        return out.sortedBy { it.sortKey }
    }

    private fun statusLabel(status: String?): String = when (status) {
        "planned" -> "Planned"
        "in_progress" -> "In progress"
        "done" -> "Done"
        "skipped" -> "Skipped"
        "cancelled" -> "Cancelled"
        else -> status ?: ""
    }

    private fun clock(iso: String?): String {
        if (iso == null) return "No time"
        return try {
            OffsetDateTime.parse(iso)
                .atZoneSameInstant(ZoneId.of("Asia/Kolkata"))
                .format(DateTimeFormatter.ofPattern("HH:mm", Locale.ENGLISH))
        } catch (_: Throwable) {
            "No time"
        }
    }

    private fun str(o: JSONObject?, key: String): String? {
        if (o == null || !o.has(key) || o.isNull(key)) return null
        val v = o.optString(key, "")
        return if (v.isBlank() || v == "null") null else v
    }

    private fun dbl(o: JSONObject?, key: String): Double? {
        if (o == null || !o.has(key) || o.isNull(key)) return null
        return o.optDouble(key).takeIf { !it.isNaN() }
    }

    private fun int(o: JSONObject?, key: String): Int? {
        if (o == null || !o.has(key) || o.isNull(key)) return null
        return o.optInt(key)
    }

    private fun readable(t: Throwable): String {
        val msg = t.message?.takeIf { it.isNotBlank() }
        return msg ?: (t::class.simpleName ?: "request failed")
    }
}
