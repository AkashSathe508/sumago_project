package com.sumago.fieldwork.data

import android.content.Context
import android.os.Environment
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.apache.poi.ss.usermodel.BorderStyle
import org.apache.poi.ss.usermodel.CellStyle
import org.apache.poi.ss.usermodel.FillPatternType
import org.apache.poi.ss.usermodel.Font
import org.apache.poi.ss.usermodel.HorizontalAlignment
import org.apache.poi.ss.usermodel.IndexedColors
import org.apache.poi.xssf.usermodel.XSSFWorkbook
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * M1-17. The reports the document asks for - attendance, work logs and hours - written from the
 * database and nothing else, as a real .xlsx workbook (Apache POI, one sheet, real typed cells,
 * never a text blob). An empty report is an empty report: sections with no rows say "No rows".
 */
object ReportExport {

    data class Exported(val file: File, val attendanceRows: Int, val workLogRows: Int)

    suspend fun writeXlsx(context: Context): Result<Exported> = withContext(Dispatchers.IO) {
        runCatching {
            if (Session.current == null) {
                throw IllegalStateException("Not signed in")
            }
            val uid = Supabase.client.auth.currentUserOrNull()?.id
                ?: throw IllegalStateException("Not signed in")
            val days = JSONArray(
                Supabase.client.postgrest["field_attendance_days"].select {
                    filter { eq("employee_id", uid) }
                    order("work_date", Order.DESCENDING)
                    limit(400)
                }.data
            )
            val logs = JSONArray(
                Supabase.client.postgrest["field_work_logs"].select {
                    filter { eq("employee_id", uid) }
                    order("started_at", Order.DESCENDING)
                    limit(400)
                }.data
            )

            val wb = XSSFWorkbook()
            try {
                val sheet = wb.createSheet("Field Work Report")

                val titleFont = wb.createFont().apply {
                    bold = true
                    fontHeightInPoints = 14
                }
                val headFont = wb.createFont().apply {
                    bold = true
                    color = IndexedColors.WHITE.index
                }
                val boldFont = wb.createFont().apply { bold = true }

                val titleStyle = wb.createCellStyle().apply { setFont(titleFont) }
                val labelStyle = wb.createCellStyle().apply { setFont(boldFont) }
                val headStyle = wb.createCellStyle().apply {
                    setFont(headFont)
                    fillForegroundColor = IndexedColors.GREEN.index
                    fillPattern = FillPatternType.SOLID_FOREGROUND
                    alignment = HorizontalAlignment.LEFT
                    borderBottom = BorderStyle.THIN
                }
                val numStyle = wb.createCellStyle().apply { dataFormat = wb.createDataFormat().getFormat("0.00") }
                val dateStyle = wb.createCellStyle().apply { dataFormat = wb.createDataFormat().getFormat("yyyy-mm-dd") }
                val timeStyle = wb.createCellStyle().apply { dataFormat = wb.createDataFormat().getFormat("HH:mm") }
                val dateTimeStyle = wb.createCellStyle().apply { dataFormat = wb.createDataFormat().getFormat("yyyy-mm-dd HH:mm") }

                var r = 0
                fun rowAt(index: Int) = sheet.getRow(index) ?: sheet.createRow(index)

                // Title block.
                rowAt(r).createCell(0).apply { setCellValue("Sumago Field Work report"); cellStyle = titleStyle }
                r++
                rowAt(r).createCell(0).apply { setCellValue("Generated"); cellStyle = labelStyle }
                rowAt(r).createCell(1).setCellValue(nowLabel())
                r++
                rowAt(r).createCell(0).apply { setCellValue("Employee"); cellStyle = labelStyle }
                rowAt(r).createCell(1).setCellValue(Session.current?.fullName ?: "")
                r += 2

                // Attendance.
                rowAt(r).createCell(0).apply { setCellValue("ATTENDANCE"); cellStyle = labelStyle }
                r++
                val attHead = listOf("Work date", "Status", "Check in", "Check out", "Hours")
                rowAt(r).let { row -> attHead.forEachIndexed { i, h ->
                    row.createCell(i).apply { setCellValue(h); cellStyle = headStyle }
                } }
                r++
                var totalHours = 0.0
                var hoursRows = 0
                if (days.length() == 0) {
                    rowAt(r).createCell(0).setCellValue("No rows")
                    r++
                } else {
                    for (i in 0 until days.length()) {
                        val o = days.optJSONObject(i) ?: continue
                        val row = rowAt(r)
                        dateCell(row, 0, str(o, "work_date"), dateStyle)
                        row.createCell(1).setCellValue(str(o, "status"))
                        timeCell(row, 2, str(o, "check_in_at"), timeStyle)
                        timeCell(row, 3, str(o, "check_out_at"), timeStyle)
                        val hours = if (o.isNull("hours")) null else o.optDouble("hours")
                        if (hours != null && hours.isFinite()) {
                            row.createCell(4).apply { setCellValue(hours); cellStyle = numStyle }
                            totalHours += hours
                            hoursRows++
                        } else {
                            row.createCell(4).setBlank()
                        }
                        r++
                    }
                }
                r++

                // Hours summary.
                rowAt(r).createCell(0).apply { setCellValue("HOURS"); cellStyle = labelStyle }
                r++
                rowAt(r).createCell(0).apply { setCellValue("Days with hours"); cellStyle = labelStyle }
                rowAt(r).createCell(1).setCellValue(hoursRows.toDouble())
                r++
                rowAt(r).createCell(0).apply { setCellValue("Total hours"); cellStyle = labelStyle }
                rowAt(r).createCell(1).apply {
                    if (hoursRows == 0) setBlank() else { setCellValue(totalHours); cellStyle = numStyle }
                }
                r += 2

                // Work logs.
                rowAt(r).createCell(0).apply { setCellValue("WORK LOGS"); cellStyle = labelStyle }
                r++
                val logHead = listOf("Title", "Status", "Started", "Ended", "Review note")
                rowAt(r).let { row -> logHead.forEachIndexed { i, h ->
                    row.createCell(i).apply { setCellValue(h); cellStyle = headStyle }
                } }
                r++
                if (logs.length() == 0) {
                    rowAt(r).createCell(0).setCellValue("No rows")
                    r++
                } else {
                    for (i in 0 until logs.length()) {
                        val o = logs.optJSONObject(i) ?: continue
                        val row = rowAt(r)
                        row.createCell(0).setCellValue(str(o, "title"))
                        row.createCell(1).setCellValue(str(o, "status"))
                        timeCell(row, 2, str(o, "started_at"), dateTimeStyle)
                        timeCell(row, 3, str(o, "ended_at"), dateTimeStyle)
                        row.createCell(4).setCellValue(str(o, "review_note"))
                        r++
                    }
                }

                for (c in 0..4) sheet.setColumnWidth(c, 5200)
                sheet.createFreezePane(0, 6)

                val dir = context.getExternalFilesDir(Environment.DIRECTORY_DOCUMENTS)
                    ?: File(context.filesDir, "reports").apply { mkdirs() }
                val stamp = SimpleDateFormat("yyyy-MM-dd-HHmmss", Locale.US).format(Date())
                val file = File(dir, "sumago-report-$stamp.xlsx")
                val tmp = File(dir, "sumago-report-$stamp.tmp")
                FileOutputStream(tmp).use { wb.write(it) }
                if (!tmp.renameTo(file)) {
                    tmp.copyTo(file, overwrite = true)
                    tmp.delete()
                }
                Exported(file, days.length(), logs.length())
            } finally {
                wb.close()
            }
        }
    }

    private fun dateCell(
        row: org.apache.poi.ss.usermodel.Row,
        col: Int,
        iso: String,
        style: CellStyle
    ) {
        val d = parseIso(iso)
        if (d == null) {
            row.createCell(col).setCellValue(iso)
        } else {
            row.createCell(col).apply { setCellValue(d); cellStyle = style }
        }
    }

    private fun timeCell(
        row: org.apache.poi.ss.usermodel.Row,
        col: Int,
        iso: String,
        style: CellStyle
    ) {
        val d = parseIso(iso)
        if (d == null) {
            row.createCell(col).setCellValue(iso)
        } else {
            row.createCell(col).apply { setCellValue(d); cellStyle = style }
        }
    }

    /** PostgREST hands back either a full timestamp or a bare date; accept both. */
    /** PostgREST writes JSON null as the four letters "null"; that must never reach a cell. */
    private fun str(o: JSONObject, key: String): String =
        if (o.isNull(key)) "" else o.optString(key).let { if (it == "null") "" else it }

    private fun parseIso(value: String): Date? {
        if (value.isBlank()) return null
        return runCatching { Date.from(java.time.OffsetDateTime.parse(value).toInstant()) }.getOrNull()
            ?: runCatching { Date.from(java.time.Instant.parse(value)) }.getOrNull()
            ?: runCatching {
                Date.from(java.time.LocalDateTime.parse(value).atZone(java.time.ZoneId.systemDefault()).toInstant())
            }.getOrNull()
            ?: runCatching {
                Date.from(java.time.LocalDate.parse(value).atStartOfDay(java.time.ZoneId.systemDefault()).toInstant())
            }.getOrNull()
    }

    private fun nowLabel(): String =
        SimpleDateFormat("yyyy-MM-dd HH:mm", Locale.US).format(Date())
}
