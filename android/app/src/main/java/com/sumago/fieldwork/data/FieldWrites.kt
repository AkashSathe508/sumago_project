package com.sumago.fieldwork.data

import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put
import org.json.JSONArray

/**
 * The app's write path. Every save goes through here so the exact column shape lives in one place.
 *
 * Shapes come from the Module 1 policies as they exist on the project:
 *  - field_plan_items insert: employee_id = auth.uid() AND created_by = auth.uid().
 *  - field_work_logs insert: employee_id = auth.uid(), status in ('draft','submitted'),
 *    reviewed_by and reviewed_at both null. The work log is written before its photo row.
 *  - field_work_log_photos insert: needs a field_work_logs row owned by the user in status
 *    draft or submitted, so a photo can only follow a saved log.
 *  - field_places: the employee's own places. field_sites is admin-only by design and is never
 *    written from the app.
 *  - field_attendance_days: no employee insert/update policy; check-in and check-out go through
 *    the field_check_in / field_check_out functions, which create the day row and compute the
 *    distance to the site server-side.
 *
 * Nothing here invents a column. If the server rejects a payload, the error is returned to the
 * caller and surfaced to the user; a failed save never reports success.
 */
object FieldWrites {

    private fun myId(): String? = Supabase.client.auth.currentUserOrNull()?.id

    private fun nowIso(): String =
        java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssXXX", java.util.Locale.US)
            .format(java.util.Date())

    private suspend fun insert(table: String, body: JsonObject): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            Supabase.client.postgrest[table].insert(body)
            Result.success(Unit)
        } catch (t: Throwable) {
            Result.failure(t)
        }
    }

    /**
     * Marks the given notifications read by setting read_at on exactly those ids.
     * The ids come from rows this client just read with read_at null, so an already-read row is
     * never touched. The caller re-reads the table afterwards; a false Result means the write did
     * not happen and the screen must not pretend it did.
     */
    suspend fun markNotificationsRead(ids: List<String>): Result<Unit> = withContext(Dispatchers.IO) {
        if (ids.isEmpty()) return@withContext Result.success(Unit)
        try {
            Supabase.client.postgrest["field_notifications"].update({
                set("read_at", nowIso())
            }) {
                filter {
                    isIn("id", ids)
                }
            }
            Result.success(Unit)
        } catch (t: Throwable) {
            Result.failure(t)
        }
    }

    /** A plan item for the signed-in employee. created_by is required by the insert policy. */
    suspend fun savePlanItem(
        title: String,
        workDate: String?,
        plannedAt: String? = null
    ): Result<Unit> {
        val uid = myId() ?: return Result.failure(IllegalStateException("Not signed in"))
        if (title.isBlank()) return Result.failure(IllegalArgumentException("A plan item needs a title"))
        val body = buildJsonObject {
            put("employee_id", uid)
            put("created_by", uid)
            put("title", title.trim())
            if (workDate != null) put("work_date", workDate)
            if (plannedAt != null) put("planned_at", plannedAt)
        }
        return insert("field_plan_items", body)
    }

    /**
     * A leave request, as M1-05 asks for it: type, from, to, reason. `days` is a generated column
     * on field_leave_requests, so it is never sent; status starts at 'pending' for the manager.
     */
    suspend fun saveLeave(
        fromDate: String,
        toDate: String,
        leaveType: String,
        reason: String
    ): Result<Unit> {
        val uid = myId() ?: return Result.failure(IllegalStateException("Not signed in"))
        if (reason.isBlank()) return Result.failure(IllegalArgumentException("A leave request needs a reason"))
        if (toDate < fromDate) return Result.failure(IllegalArgumentException("The last day is before the first"))
        val payload = buildJsonObject {
            put("employee_id", uid)
            put("leave_type", leaveType)
            put("from_date", fromDate)
            put("to_date", toDate)
            put("reason", reason.trim())
            put("status", "pending")
            put("client_id", java.util.UUID.randomUUID().toString())
        }
        return insert("field_leave_requests", payload)
    }

    /** A work log. status is explicit ('draft'); reviewed_by / reviewed_at stay null. */
    suspend fun saveWorkLog(
        title: String,
        body: String,
        planItemId: String? = null,
        startedAt: String? = null,
        endedAt: String? = null,
        meetingNotes: String? = null,
        clientId: String = java.util.UUID.randomUUID().toString()
    ): Result<Unit> {
        val uid = myId() ?: return Result.failure(IllegalStateException("Not signed in"))
        if (title.isBlank()) return Result.failure(IllegalArgumentException("A work log needs a title"))
        val payload = buildJsonObject {
            put("employee_id", uid)
            put("client_id", clientId)
            put("title", title.trim())
            put("body", body)
            if (meetingNotes != null) put("meeting_notes", meetingNotes)
            put("status", "draft")
            put("reviewed_by", JsonPrimitive(null as String?))
            put("reviewed_at", JsonPrimitive(null as String?))
            if (planItemId != null) put("plan_item_id", planItemId)
            put("started_at", startedAt ?: nowIso())
            if (endedAt != null) put("ended_at", endedAt)
        }
        return insert("field_work_logs", payload)
    }

    /** A photo row. Only valid after its work log exists (the policy checks the parent row). */
    suspend fun saveWorkLogPhoto(
        workLogId: String,
        storagePath: String,
        lat: Double? = null,
        lon: Double? = null,
        takenAt: String? = null
    ): Result<Unit> {
        val payload = buildJsonObject {
            put("work_log_id", workLogId)
            put("storage_path", storagePath)
            if (lat != null) put("lat", lat)
            if (lon != null) put("lon", lon)
            if (takenAt != null) put("taken_at", takenAt)
        }
        return insert("field_work_log_photos", payload)
    }

    /**
     * Manager decision on a work log. The function is field_review_work_log(p_decision, p_note,
     * p_work_log_id); decision is 'approved' or 'returned', and the note is the reviewer's comment.
     */
    suspend fun reviewWorkLog(
        workLogId: String,
        decision: String,
        note: String
    ): Result<Unit> = withContext(Dispatchers.IO) {
        if (decision != "approved" && decision != "returned") {
            return@withContext Result.failure(IllegalArgumentException("Invalid review decision: $decision"))
        }
        runCatching {
            Supabase.client.postgrest.rpc(
                "field_review_work_log",
                buildJsonObject {
                    put("p_work_log_id", workLogId)
                    put("p_decision", decision)
                    put("p_note", note)
                }
            )
            Unit
        }
    }

    /**
     * A place the employee tagged. The insert policy is field_places_insert_self with
     * WITH CHECK (created_by = auth.uid()), and created_by has no default, so it must be sent.
     * There is a unique index on (lower(name), type): a repeat of the same name and type comes
     * back as 23505 and is reported as its own sentence rather than a generic failure.
     * field_sites is admin-only and is never written from the app.
     */
    suspend fun savePlace(
        name: String,
        latitude: Double,
        longitude: Double,
        type: String = "client"
    ): Result<Unit> = withContext(Dispatchers.IO) {
        val uid = myId() ?: return@withContext Result.failure(IllegalStateException("Not signed in"))
        if (name.isBlank()) return@withContext Result.failure(IllegalArgumentException("A place needs a name"))
        val payload = buildJsonObject {
            put("name", name.trim())
            put("lat", latitude)
            put("lon", longitude)
            put("type", type)
            put("created_by", uid)
        }
        try {
            Supabase.client.postgrest["field_places"].insert(payload)
            Result.success(Unit)
        } catch (t: Throwable) {
            val raw = t.message ?: ""
            Result.failure(
                if (raw.contains("23505") || raw.contains("field_places_name_type_key")) {
                    IllegalStateException("You already have a $type called \"${name.trim()}\".")
                } else {
                    t
                }
            )
        }
    }

    /**
     * Uploads the selfie JPEG to module1-selfies/<uid>/<timestamp>.jpg and returns that path.
     * The storage policy allows an authenticated insert when the first folder is the user's own
     * id. Plain HttpURLConnection on purpose: no extra dependency for one POST.
     */
    suspend fun uploadSelfie(file: java.io.File): Result<String> = withContext(Dispatchers.IO) {
        val uid = myId() ?: return@withContext Result.failure(IllegalStateException("Not signed in"))
        val token = Supabase.client.auth.currentAccessTokenOrNull()
            ?: return@withContext Result.failure(IllegalStateException("Not signed in"))
        val path = uid + "/" + System.currentTimeMillis() + ".jpg"
        val endpoint = com.sumago.fieldwork.BuildConfig.SUPABASE_URL.trimEnd('/') +
            "/storage/v1/object/module1-selfies/" + path
        var conn: java.net.HttpURLConnection? = null
        try {
            conn = (java.net.URL(endpoint).openConnection() as java.net.HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 15_000
                readTimeout = 30_000
                setRequestProperty("apikey", com.sumago.fieldwork.BuildConfig.SUPABASE_ANON_KEY)
                setRequestProperty("Authorization", "Bearer " + token)
                setRequestProperty("Content-Type", "image/jpeg")
                setRequestProperty("x-upsert", "false")
            }
            conn.outputStream.use { out ->
                file.inputStream().use { input -> input.copyTo(out) }
            }
            val code = conn.responseCode
            if (code in 200..299) {
                runCatching { file.delete() }
                Result.success(path)
            } else {
                val body = conn.errorStream?.bufferedReader()?.use { it.readText() } ?: ""
                Result.failure(IllegalStateException("Selfie upload failed ($code) $body"))
            }
        } catch (t: Throwable) {
            Result.failure(t)
        } finally {
            runCatching { conn?.disconnect() }
        }
    }

    /**
     * Check-in through field_check_in(p_lat, p_lon, p_accuracy_m, p_photo_path, p_outside_reason).
     * The function creates the day's attendance row, computes the distance server-side, sets
     * check_in_inside from the site radius and raises outside_site_radius, selfie_required,
     * already_checked_in. p_photo_path must be a real uploaded selfie: the function refuses a
     * blank one, so nothing is invented here.
     */
    suspend fun checkIn(
        latitude: Double,
        longitude: Double,
        accuracyM: Double?,
        photoPath: String,
        outsideReason: String? = null
    ): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val body = buildJsonObject {
                put("p_lat", latitude)
                put("p_lon", longitude)
                put("p_accuracy_m", accuracyM?.takeIf { it.isFinite() })
                put("p_photo_path", photoPath)
                put("p_outside_reason", outsideReason)
            }
            Supabase.client.postgrest.rpc("field_check_in", body)
            Result.success(Unit)
        } catch (t: Throwable) {
            Result.failure(t)
        }
    }

    /**
     * Check-out through field_check_out(p_lat, p_lon, p_accuracy_m). Raises no_check_in_today and
     * already_checked_out; returns the day, worked minutes and tracking state.
     */
    suspend fun checkOut(
        latitude: Double,
        longitude: Double,
        accuracyM: Double?
    ): Result<Unit> = withContext(Dispatchers.IO) {
        try {
            val body = buildJsonObject {
                put("p_lat", latitude)
                put("p_lon", longitude)
                put("p_accuracy_m", accuracyM?.takeIf { it.isFinite() })
            }
            Supabase.client.postgrest.rpc("field_check_out", body)
            Result.success(Unit)
        } catch (t: Throwable) {
            Result.failure(t)
        }
    }

    /** The id of the day that is open for this employee, or null when there is none. */
    private suspend fun currentCheckedInDayId(): String? = withContext(Dispatchers.IO) {
        val uid = myId() ?: return@withContext null
        runCatching {
            val raw = Supabase.client.postgrest["field_attendance_days"].select {
                filter {
                    eq("employee_id", uid)
                    eq("status", "checked_in")
                }
                order("work_date", Order.DESCENDING)
                limit(1)
            }.data
            val arr = JSONArray(raw)
            val row = if (arr.length() == 0) null else arr.optJSONObject(0)
            row?.optString("id")?.takeIf { it.isNotBlank() && it != "null" }
        }.getOrNull()
    }

    /** A location point. Only valid once the day is checked_in, so it is never fired optimistically. */
    suspend fun saveLocationPoint(
        latitude: Double,
        longitude: Double,
        accuracyM: Double?,
        recordedAt: String? = null
    ): Result<Unit> {
        val uid = myId() ?: return Result.failure(IllegalStateException("Not signed in"))
        // The insert policy checks attendance_day_id against a day that is checked_in for this
        // employee, so the point carries the id of today's open day. Without it the EXISTS clause
        // finds nothing and the insert is refused 42501.
        val dayId = currentCheckedInDayId()
            ?: return Result.failure(
                IllegalStateException("No checked-in day to attach a location point to")
            )
        val payload = buildJsonObject {
            put("employee_id", uid)
            put("attendance_day_id", dayId)
            put("lat", latitude)
            put("lon", longitude)
            if (accuracyM != null) put("accuracy_m", accuracyM)
            put("recorded_at", recordedAt ?: nowIso())
        }
        return insert("field_location_points", payload)
    }
}
