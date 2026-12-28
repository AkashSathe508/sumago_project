package com.sumago.fieldwork.ui.components

/**
 * field_work_log_status is draft, submitted, approved, returned. The database stores the lowercase
 * value; every screen shows the label. 'rejected' is gone - the value is 'returned' now, and a row
 * carrying the old one would fail the type check on the way in.
 */
fun workLogStatusLabel(status: String): String = when (status.trim().lowercase()) {
    "draft" -> "Draft"
    "submitted" -> "Submitted"
    "approved" -> "Approved"
    "returned" -> "Returned"
    else -> status.trim().replaceFirstChar { it.uppercase() }
}

fun workLogStatusTone(status: String): ChipTone = when (status.trim().lowercase()) {
    "approved" -> ChipTone.Mint
    "submitted" -> ChipTone.Sky
    "returned" -> ChipTone.Danger
    else -> ChipTone.Neutral
}

fun workLogStatusIsApproved(status: String): Boolean = status.trim().lowercase() == "approved"
