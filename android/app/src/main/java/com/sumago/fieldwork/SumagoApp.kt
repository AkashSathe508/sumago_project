package com.sumago.fieldwork

import android.app.Application
import android.util.Log

/**
 * Constructs the Supabase client once, off the main thread, and reports how long it took.
 * The first frame must never wait for it: screens that need data show their own loading state.
 */
class SumagoApp : Application() {
    override fun onCreate() {
        super.onCreate()
        Thread {
            val started = System.currentTimeMillis()
            runCatching { com.sumago.fieldwork.data.Supabase.client }
            val ms = System.currentTimeMillis() - started
            Log.i("SumagoBoot", "clientInitMs=$ms")
        }.start()
    }
}
