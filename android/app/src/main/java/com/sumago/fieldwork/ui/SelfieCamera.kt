package com.sumago.fieldwork.ui

import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import java.io.File

/**
 * Front-camera preview plus a JPEG capture, for 03's selfie. CameraX on the platform camera; no
 * Play Services, no extra service. The captured file is handed to the caller, which uploads it to
 * module1-selfies/<uid>/<timestamp>.jpg and passes that path to field_check_in. If the camera is
 * unavailable the error is reported and nothing is faked.
 */
@Composable
fun SelfieCamera(
    modifier: Modifier = Modifier,
    captureTrigger: Int,
    onCaptured: (File) -> Unit,
    onError: (String) -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val imageCapture = remember { ImageCapture.Builder().build() }
    val bound = remember { booleanArrayOf(false) }
    // The camera must let go when this screen leaves: a bound LifecycleCamera keeps the device
    // camera on after the check-in, which is the reported "camera stays on" bug.
    val providerRef = remember { arrayOfNulls<androidx.camera.lifecycle.ProcessCameraProvider>(1) }
    androidx.compose.runtime.DisposableEffect(Unit) {
        onDispose { runCatching { providerRef[0]?.unbindAll() } }
    }

    AndroidView(
        modifier = modifier,
        factory = { ctx ->
            val previewView = PreviewView(ctx).apply {
                scaleType = PreviewView.ScaleType.FILL_CENTER
            }
            val providerFuture = ProcessCameraProvider.getInstance(ctx)
            providerFuture.addListener({
                try {
                    val provider = providerFuture.get()
                    val preview = Preview.Builder().build().also {
                        it.setSurfaceProvider(previewView.surfaceProvider)
                    }
                    providerRef[0] = provider
                    provider.unbindAll()
                    // A selfie wants the front camera, but only bind it when the device really has
                    // one: an AVD with hw.camera.front=none still offers a front selector that
                    // never delivers a frame, and then the capture hangs.
                    val hasFront = runCatching {
                        provider.hasCamera(CameraSelector.DEFAULT_FRONT_CAMERA)
                    }.getOrDefault(false)
                    val selector = if (hasFront) CameraSelector.DEFAULT_FRONT_CAMERA else CameraSelector.DEFAULT_BACK_CAMERA
                    val boundOk = runCatching {
                        provider.bindToLifecycle(lifecycleOwner, selector, preview, imageCapture)
                    }
                    bound[0] = boundOk.isSuccess
                    if (boundOk.isFailure) {
                        onError(boundOk.exceptionOrNull()?.message ?: "Camera unavailable")
                    }
                } catch (t: Throwable) {
                    onError(t.message ?: "Camera unavailable")
                }
            }, ContextCompat.getMainExecutor(ctx))
            previewView
        }
    )

    LaunchedEffect(captureTrigger) {
        if (captureTrigger <= 0) return@LaunchedEffect
        val file = File(context.cacheDir, "selfie_" + System.currentTimeMillis() + ".jpg")
        val options = ImageCapture.OutputFileOptions.Builder(file).build()
        imageCapture.takePicture(
            options,
            ContextCompat.getMainExecutor(context),
            object : ImageCapture.OnImageSavedCallback {
                override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
                    onCaptured(file)
                }

                override fun onError(exception: ImageCaptureException) {
                    onError(exception.message ?: "Could not take the photo")
                }
            }
        )
    }
}
