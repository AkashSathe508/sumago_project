package com.sumago.fieldwork.data

import com.sumago.fieldwork.BuildConfig
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.Auth
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.postgrest.Postgrest

/**
 * The single Supabase client for the app.
 *
 * The URL and the publishable (anon) key are not in source control: Gradle reads them from
 * android/local.properties and bakes them into BuildConfig. See .env.example for the keys.
 */
object Supabase {

    val url: String = BuildConfig.SUPABASE_URL.trim().trimEnd('/')
    val publishableKey: String = BuildConfig.SUPABASE_ANON_KEY.trim()

    /** False when local.properties has no values, so the UI can say so instead of failing obscurely. */
    val configured: Boolean = url.startsWith("http") && publishableKey.isNotEmpty()

    val host: String = url.removePrefix("https://").removePrefix("http://")

    val client: SupabaseClient by lazy {
        createSupabaseClient(supabaseUrl = url, supabaseKey = publishableKey) {
            install(Auth) {
                alwaysAutoRefresh = true
            }
            install(Postgrest)
        }
    }
}
