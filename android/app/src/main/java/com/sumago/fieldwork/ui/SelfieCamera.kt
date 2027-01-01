package com.sumago.fieldwork.ui

import androidx.camera.core.CameraSelector
import androidx.camera.core.CameraState
import androidx.camera.core.ImageCapture
import androidx.camera.core.ImageCaptureException
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.LocalLifecycleOwner
import java.io.File

/**
 * Front-camera preview plus a JPEG capture, for 03's selfie and 17's photo capture. CameraX on the
 * platform camera; no Play Services, no extra service. Tracks [CameraState.Type.OPEN] so the
 * shutter can stay disabled until the hardware pipeline is actually ready, avoiding silent
 * dead-taps right after permission grant or screen entry.
 */
@Composable
fun SelfieCamera(
    modifier: Modifier = Modifier,
    captureTrigger: Int,
    onCaptured: (File) -> Unit,
    onError: (String) -> Unit,
    onReadyChanged: (Boolean) -> Unit = {},
    preferBackCamera: Boolean = false
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current
    val imageCapture = remember {
        ImageCapture.Builder()
            .setCaptureMode(ImageCapture.CAPTURE_MODE_MINIMIZE_LATENCY)
            .build()
    }
    var cameraReady by remember { mutableStateOf(false) }
    var lastHandledTrigger by remember { mutableStateOf(0) }
    val providerRef = remember { arrayOfNulls<ProcessCameraProvider>(1) }
    val disposedRef = remember { booleanArrayOf(false) }
    val readyCallback by rememberUpdatedState(onReadyChanged)
    val errorCallback by rememberUpdatedState(onError)
    val capturedCallback by rememberUpdatedState(onCaptured)

    DisposableEffect(lifecycleOwner) {
        disposedRef[0] = false
        onDispose {
            disposedRef[0] = true
            readyCallback(false)
            runCatching { providerRef[0]?.unbindAll() }
            providerRef[0] = null
        }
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
                    if (disposedRef[0]) {
                        runCatching { provider.unbindAll() }
                        return@addListener
                    }
                    val preview = Preview.Builder().build().also {
                        it.setSurfaceProvider(previewView.surfaceProvider)
                    }
                    providerRef[0] = provider
                    provider.unbindAll()
                    val hasFront = runCatching {
                        provider.hasCamera(CameraSelector.DEFAULT_FRONT_CAMERA)
                    }.getOrDefault(false)
                    val hasBack = runCatching {
                        provider.hasCamera(CameraSelector.DEFAULT_BACK_CAMERA)
                    }.getOrDefault(false)
                    val selector = when {
                        preferBackCamera && hasBack -> CameraSelector.DEFAULT_BACK_CAMERA
                        !preferBackCamera && hasFront -> CameraSelector.DEFAULT_FRONT_CAMERA
                        hasBack -> CameraSelector.DEFAULT_BACK_CAMERA
                        hasFront -> CameraSelector.DEFAULT_FRONT_CAMERA
                        else -> throw IllegalStateException("No camera available on this device")
                    }
                    val camera = provider.bindToLifecycle(
                        lifecycleOwner,
                        selector,
                        preview,
                        imageCapture
                    )
                    // Observe CameraState so the shutter unlocks only once the camera is OPEN.
                    // In CameraX, errors arrive via state.error (there is no CameraState.Type.ERROR).
                    camera.cameraInfo.cameraState.observe(lifecycleOwner) { state ->
                        val isOpen = state.type == CameraState.Type.OPEN && state.error == null
                        cameraReady = isOpen
                        readyCallback(isOpen)
                        val err = state.error
                        if (err != null) {
                            errorCallback(err.cause?.message ?: "Camera error (${err.code})")
                        }
                    }
                } catch (t: Throwable) {
                    cameraReady = false
                    readyCallback(false)
                    errorCallback(t.message ?: "Camera unavailable")
                }
            }, ContextCompat.getMainExecutor(ctx))
            previewView
        }
    )

    LaunchedEffect(captureTrigger) {
        if (captureTrigger <= 0 || captureTrigger == lastHandledTrigger) return@LaunchedEffect
        lastHandledTrigger = captureTrigger
        if (!cameraReady) {
            errorCallback("Camera is still starting. Wait a moment and tap again.")
            return@LaunchedEffect
        }
        val file = File(context.cacheDir, "selfie_" + System.currentTimeMillis() + ".jpg")
        val options = ImageCapture.OutputFileOptions.Builder(file).build()
        runCatching {
            imageCapture.takePicture(
                options,
                ContextCompat.getMainExecutor(context),
                object : ImageCapture.OnImageSavedCallback {
                    override fun onImageSaved(outputFileResults: ImageCapture.OutputFileResults) {
                        capturedCallback(file)
                    }

                    override fun onError(exception: ImageCaptureException) {
                        errorCallback(exception.message ?: "Could not take the photo")
                    }
                }
            )
        }.onFailure { t ->
            errorCallback(t.message ?: "Could not take the photo")
        }
    }
}
