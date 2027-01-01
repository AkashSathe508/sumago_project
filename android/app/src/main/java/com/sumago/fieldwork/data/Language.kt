package com.sumago.fieldwork.data

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Locale

/**
 * The app's language: English, Marathi and Hindi, chosen in More and kept across restarts.
 *
 * The three tables below cover the surfaces a user lands on first: the bottom bar and the More
 * screen. Screen body copy still ships in English, so this is the mechanism plus the first
 * translated surface, not a full translation of every screen.
 */
object Language {

    data class Option(val tag: String, val label: String)

    val options = listOf(
        Option("en", "English"),
        Option("mr", "मराठी"),
        Option("hi", "हिन्दी")
    )

    /** Index into [options], mirrored into a small prefs file and the profile row. */
    var index by mutableStateOf(0)
        private set

    private var prefs: android.content.SharedPreferences? = null

    fun attach(context: android.content.Context) {
        val p = context.getSharedPreferences("sumago_language", android.content.Context.MODE_PRIVATE)
        prefs = p
        val saved = p.getString("tag", "en") ?: "en"
        index = options.indexOfFirst { it.tag == saved }.coerceAtLeast(0)
        applyLocale()
    }

    fun select(i: Int) {
        if (i !in options.indices) return
        index = i
        prefs?.edit()?.putString("tag", options[i].tag)?.apply()
        applyLocale()
    }

    private fun applyLocale() {
        val tag = options[index].tag
        Locale.setDefault(Locale(tag))
    }

    /** A translated label for a key, falling back to the English one. */
    fun t(key: String): String {
        val row = table[key] ?: return key
        return row.getOrElse(index) { row[0] }
    }

    private val table: Map<String, List<String>> = mapOf(
        // Bottom bar
        "today" to listOf("Today", "आज", "आज"),
        "plan" to listOf("Plan", "योजना", "योजना"),
        "log" to listOf("Log", "नोंद", "लॉग"),
        "map" to listOf("Map", "नकाशा", "नक्शा"),
        "more" to listOf("More", "अधिक", "अधिक"),
        // More screen
        "profile" to listOf("Profile", "प्रोफाइल", "प्रोफ़ाइल"),
        "language" to listOf("Language", "भाषा", "भाषा"),
        "tracking" to listOf("Tracking and privacy", "ट्रॅकिंग आणि गोपनीयता", "ट्रैकिंग और गोपनीयता"),
        "pending_uploads" to listOf("Pending uploads", "प्रलंबित अपलोड", "लंबित अपलोड"),
        "notifications" to listOf("Notifications", "सूचना", "सूचनाएं"),
        "change_password" to listOf("Change password", "पासवर्ड बदला", "पासवर्ड बदलें"),
        "help" to listOf("Help and support", "मदत आणि सहाय्य", "सहायता और समर्थन"),
        "about" to listOf("About", "अ‍ॅपविषयी", "ऐप के बारे में"),
        "sign_out" to listOf("Sign out", "साइन आउट", "साइन आउट"),
        "team_map" to listOf("Team map", "टीम नकाशा", "टीम नक्शा"),
        "review_queue" to listOf("Review queue", "पुनरावलोकन रांग", "समीक्षा सूची"),
        "plan_vs_actual" to listOf("Plan vs actual", "योजना विरुद्ध प्रत्यक्ष", "योजना बनाम वास्तविक"),
        "reports" to listOf("Reports", "अहवाल", "रिपोर्ट")
    )
}
