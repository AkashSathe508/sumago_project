import java.util.Properties

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

// Backend credentials come from android/local.properties (gitignored) or from the environment.
// Nothing secret is committed; .env.example at the repo root lists the keys.
val localProperties = Properties().apply {
    val file = rootProject.file("local.properties")
    if (file.exists()) {
        file.inputStream().use { load(it) }
    }
}

fun credential(name: String): String =
    (localProperties.getProperty(name) ?: System.getenv(name) ?: "").trim()

android {
    namespace = "com.sumago.fieldwork"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.sumago.fieldwork"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.4"

        buildConfigField("String", "SUPABASE_URL", "\"${credential("SUPABASE_URL")}\"")
        buildConfigField("String", "SUPABASE_ANON_KEY", "\"${credential("SUPABASE_ANON_KEY")}\"")
    }

    signingConfigs {
        create("release") {
            val storePath = credential("RELEASE_STORE_FILE")
            if (storePath.isNotBlank()) {
                storeFile = file(storePath)
                storePassword = credential("RELEASE_STORE_PASSWORD")
                keyAlias = credential("RELEASE_KEY_ALIAS")
                keyPassword = credential("RELEASE_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
            ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a") }
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.activity:activity-compose:1.10.1")

    implementation("androidx.compose.ui:ui:1.8.0")
    implementation("androidx.compose.ui:ui-graphics:1.8.0")
    implementation("androidx.compose.ui:ui-tooling-preview:1.8.0")
    implementation("androidx.compose.foundation:foundation:1.8.0")
    implementation("androidx.compose.animation:animation:1.8.0")
    implementation("androidx.compose.material3:material3:1.3.2")

    // Supabase auth + PostgREST on the OkHttp engine.
    implementation("io.github.jan-tennert.supabase:auth-kt:3.1.4")
    implementation("io.github.jan-tennert.supabase:postgrest-kt:3.1.4")
    implementation("io.ktor:ktor-client-okhttp:3.1.3")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")

    // CameraX for the check-in selfie (03). Platform-backed; no Play Services involved.
    implementation("androidx.camera:camera-core:1.3.4")
    implementation("androidx.camera:camera-camera2:1.3.4")
    implementation("androidx.camera:camera-lifecycle:1.3.4")
    implementation("androidx.camera:camera-view:1.3.4")

    // MapLibre for the Waypoint-style map surface (style + layers live in ui/components/FieldMap.kt).
    implementation("org.maplibre.gl:android-sdk:11.5.2")

    // M1-17: a real .xlsx writer. The document asks for Excel, so the report is a workbook
    // with typed cells, not a CSV renamed.
    implementation("org.apache.poi:poi-ooxml:5.2.5")

    debugImplementation("androidx.compose.ui:ui-tooling:1.8.0")
}
