package com.sumago.fieldwork.ui.components

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.PathBuilder
import androidx.compose.ui.graphics.vector.path
import androidx.compose.ui.unit.dp

private fun strokeIcon(
    name: String,
    strokeWidth: Float = 1.6f,
    builder: PathBuilder.() -> Unit
): ImageVector = ImageVector.Builder(
    name = name,
    defaultWidth = 24.dp,
    defaultHeight = 24.dp,
    viewportWidth = 24f,
    viewportHeight = 24f
).apply {
    path(
        fill = null,
        stroke = SolidColor(Color.Black),
        strokeLineWidth = strokeWidth,
        strokeLineCap = StrokeCap.Round,
        strokeLineJoin = StrokeJoin.Round,
        pathBuilder = builder
    )
}.build()

object AppIcons {
    val Flag: ImageVector by lazy {
        strokeIcon("Flag") {
            moveTo(5f, 21f); lineTo(5f, 4f)
            moveTo(5f, 4f); lineTo(18f, 4f); lineTo(15f, 9f); lineTo(18f, 14f); lineTo(5f, 14f)
        }
    }

    val ListCheck: ImageVector by lazy {
        strokeIcon("ListCheck") {
            moveTo(9f, 6f); lineTo(20f, 6f)
            moveTo(9f, 12f); lineTo(20f, 12f)
            moveTo(9f, 18f); lineTo(20f, 18f)
            moveTo(4f, 6f); lineTo(4.01f, 6f)
            moveTo(4f, 12f); lineTo(4.01f, 12f)
            moveTo(4f, 18f); lineTo(4.01f, 18f)
        }
    }

    val Clipboard: ImageVector by lazy {
        strokeIcon("Clipboard") {
            moveTo(9f, 4f); lineTo(15f, 4f); curveTo(16.1f, 4f, 17f, 4.9f, 17f, 6f)
            lineTo(17f, 18f); curveTo(17f, 19.1f, 16.1f, 20f, 15f, 20f)
            lineTo(9f, 20f); curveTo(7.9f, 20f, 7f, 19.1f, 7f, 18f)
            lineTo(7f, 6f); curveTo(7f, 4.9f, 7.9f, 4f, 9f, 4f); close()
            moveTo(10f, 9f); lineTo(14f, 9f)
            moveTo(10f, 13f); lineTo(14f, 13f)
        }
    }

    val Map: ImageVector by lazy {
        strokeIcon("Map") {
            moveTo(3f, 6f); lineTo(9f, 3f); lineTo(15f, 6f); lineTo(21f, 3f)
            lineTo(21f, 18f); lineTo(15f, 21f); lineTo(9f, 18f); lineTo(3f, 21f); close()
            moveTo(9f, 3f); lineTo(9f, 18f)
            moveTo(15f, 6f); lineTo(15f, 21f)
        }
    }

    val Grid: ImageVector by lazy {
        strokeIcon("Grid") {
            // 4 rounded squares
            moveTo(5f, 4f); lineTo(9f, 4f); curveTo(9.6f, 4f, 10f, 4.4f, 10f, 5f)
            lineTo(10f, 9f); curveTo(10f, 9.6f, 9.6f, 10f, 9f, 10f)
            lineTo(5f, 10f); curveTo(4.4f, 10f, 4f, 9.6f, 4f, 9f)
            lineTo(4f, 5f); curveTo(4f, 4.4f, 4.4f, 4f, 5f, 4f); close()
            moveTo(15f, 4f); lineTo(19f, 4f); curveTo(19.6f, 4f, 20f, 4.4f, 20f, 5f)
            lineTo(20f, 9f); curveTo(20f, 9.6f, 19.6f, 10f, 19f, 10f)
            lineTo(15f, 10f); curveTo(14.4f, 10f, 14f, 9.6f, 14f, 9f)
            lineTo(14f, 5f); curveTo(14f, 4.4f, 14.4f, 4f, 15f, 4f); close()
            moveTo(5f, 14f); lineTo(9f, 14f); curveTo(9.6f, 14f, 10f, 14.4f, 10f, 15f)
            lineTo(10f, 19f); curveTo(10f, 19.6f, 9.6f, 20f, 9f, 20f)
            lineTo(5f, 20f); curveTo(4.4f, 20f, 4f, 19.6f, 4f, 19f)
            lineTo(4f, 15f); curveTo(4f, 14.4f, 4.4f, 14f, 5f, 14f); close()
            moveTo(15f, 14f); lineTo(19f, 14f); curveTo(19.6f, 14f, 20f, 14.4f, 20f, 15f)
            lineTo(20f, 19f); curveTo(20f, 19.6f, 19.6f, 20f, 19f, 20f)
            lineTo(15f, 20f); curveTo(14.4f, 20f, 14f, 19.6f, 14f, 19f)
            lineTo(14f, 15f); curveTo(14f, 14.4f, 14.4f, 14f, 15f, 14f); close()
        }
    }

    val Bell: ImageVector by lazy {
        strokeIcon("Bell") {
            moveTo(18f, 8f); curveTo(18f, 4.7f, 15.3f, 2f, 12f, 2f)
            curveTo(8.7f, 2f, 6f, 4.7f, 6f, 8f); lineTo(6f, 13f); lineTo(4f, 16f)
            lineTo(20f, 16f); lineTo(18f, 13f); close()
            moveTo(10f, 19f); curveTo(10.5f, 20.2f, 13.5f, 20.2f, 14f, 19f)
        }
    }

    val Camera: ImageVector by lazy {
        strokeIcon("Camera") {
            moveTo(4f, 8f); lineTo(7f, 8f); lineTo(9f, 5f); lineTo(15f, 5f); lineTo(17f, 8f)
            lineTo(20f, 8f); curveTo(21.1f, 8f, 22f, 8.9f, 22f, 10f)
            lineTo(22f, 18f); curveTo(22f, 19.1f, 21.1f, 20f, 20f, 20f)
            lineTo(4f, 20f); curveTo(2.9f, 20f, 2f, 19.1f, 2f, 18f)
            lineTo(2f, 10f); curveTo(2f, 8.9f, 2.9f, 8f, 4f, 8f); close()
            moveTo(15.5f, 14f)
            arcTo(3.5f, 3.5f, 0f, true, true, 8.5f, 14f)
            arcTo(3.5f, 3.5f, 0f, true, true, 15.5f, 14f)
        }
    }

    val ShieldCheck: ImageVector by lazy {
        strokeIcon("ShieldCheck") {
            moveTo(12f, 3f); lineTo(20f, 6f); lineTo(20f, 12f)
            curveTo(20f, 16.5f, 16.6f, 20.2f, 12f, 21.5f)
            curveTo(7.4f, 20.2f, 4f, 16.5f, 4f, 12f); lineTo(4f, 6f); close()
            moveTo(9f, 12f); lineTo(11f, 14f); lineTo(15f, 10f)
        }
    }

    val Lock: ImageVector by lazy {
        strokeIcon("Lock") {
            moveTo(7f, 11f); lineTo(17f, 11f); curveTo(18.1f, 11f, 19f, 11.9f, 19f, 13f)
            lineTo(19f, 19f); curveTo(19f, 20.1f, 18.1f, 21f, 17f, 21f)
            lineTo(7f, 21f); curveTo(5.9f, 21f, 5f, 20.1f, 5f, 19f)
            lineTo(5f, 13f); curveTo(5f, 11.9f, 5.9f, 11f, 7f, 11f); close()
            moveTo(8f, 11f); lineTo(8f, 7.5f); curveTo(8f, 5f, 16f, 5f, 16f, 7.5f); lineTo(16f, 11f)
        }
    }

    /** Open eye: the field is masked and tapping reveals it. */
    val Eye: ImageVector by lazy {
        strokeIcon("Eye") {
            moveTo(2.5f, 12f)
            curveTo(5.5f, 7f, 8.6f, 5f, 12f, 5f)
            curveTo(15.4f, 5f, 18.5f, 7f, 21.5f, 12f)
            curveTo(18.5f, 17f, 15.4f, 19f, 12f, 19f)
            curveTo(8.6f, 19f, 5.5f, 17f, 2.5f, 12f); close()
            moveTo(14.6f, 12f)
            curveTo(14.6f, 10.6f, 13.4f, 9.4f, 12f, 9.4f)
            curveTo(10.6f, 9.4f, 9.4f, 10.6f, 9.4f, 12f)
            curveTo(9.4f, 13.4f, 10.6f, 14.6f, 12f, 14.6f)
            curveTo(13.4f, 14.6f, 14.6f, 13.4f, 14.6f, 12f); close()
        }
    }

    /** Eye with a stroke through it: the field is shown in plain text and tapping masks it again. */
    val EyeOff: ImageVector by lazy {
        strokeIcon("EyeOff") {
            moveTo(2.5f, 12f)
            curveTo(5.5f, 7f, 8.6f, 5f, 12f, 5f)
            curveTo(15.4f, 5f, 18.5f, 7f, 21.5f, 12f)
            curveTo(18.5f, 17f, 15.4f, 19f, 12f, 19f)
            curveTo(8.6f, 19f, 5.5f, 17f, 2.5f, 12f); close()
            moveTo(14.6f, 12f)
            curveTo(14.6f, 10.6f, 13.4f, 9.4f, 12f, 9.4f)
            curveTo(10.6f, 9.4f, 9.4f, 10.6f, 9.4f, 12f)
            curveTo(9.4f, 13.4f, 10.6f, 14.6f, 12f, 14.6f)
            curveTo(13.4f, 14.6f, 14.6f, 13.4f, 14.6f, 12f); close()
            moveTo(4f, 20f); lineTo(20f, 4f)
        }
    }

    val Check: ImageVector by lazy {
        strokeIcon("Check") {
            moveTo(5f, 12.5f); lineTo(9.5f, 17f); lineTo(19f, 7.5f)
        }
    }

    val CheckCircle: ImageVector by lazy {
        strokeIcon("CheckCircle") {
            moveTo(21f, 12f)
            arcTo(9f, 9f, 0f, true, true, 3f, 12f)
            arcTo(9f, 9f, 0f, true, true, 21f, 12f)
            moveTo(8.5f, 12.3f); lineTo(11f, 14.8f); lineTo(15.5f, 9.8f)
        }
    }

    val InfoCircle: ImageVector by lazy {
        strokeIcon("InfoCircle") {
            moveTo(21f, 12f)
            arcTo(9f, 9f, 0f, true, true, 3f, 12f)
            arcTo(9f, 9f, 0f, true, true, 21f, 12f)
            moveTo(12f, 11f); lineTo(12f, 16f)
            moveTo(12f, 8f); lineTo(12f, 8.01f)
        }
    }

    val AlertCircle: ImageVector by lazy {
        strokeIcon("AlertCircle") {
            moveTo(21f, 12f)
            arcTo(9f, 9f, 0f, true, true, 3f, 12f)
            arcTo(9f, 9f, 0f, true, true, 21f, 12f)
            moveTo(12f, 8f); lineTo(12f, 12.5f)
            moveTo(12f, 16f); lineTo(12f, 16.01f)
        }
    }

    val ChevronLeft: ImageVector by lazy {
        strokeIcon("ChevronLeft") {
            moveTo(15f, 6f); lineTo(9f, 12f); lineTo(15f, 18f)
        }
    }

    val ChevronRight: ImageVector by lazy {
        strokeIcon("ChevronRight") {
            moveTo(9f, 6f); lineTo(15f, 12f); lineTo(9f, 18f)
        }
    }

    val Close: ImageVector by lazy {
        strokeIcon("Close") {
            moveTo(6f, 6f); lineTo(18f, 18f)
            moveTo(18f, 6f); lineTo(6f, 18f)
        }
    }

    val Plus: ImageVector by lazy {
        strokeIcon("Plus") {
            moveTo(12f, 5f); lineTo(12f, 19f)
            moveTo(5f, 12f); lineTo(19f, 12f)
        }
    }

    val Minus: ImageVector by lazy {
        strokeIcon("Minus") {
            moveTo(5f, 12f); lineTo(19f, 12f)
        }
    }

    val Crosshair: ImageVector by lazy {
        strokeIcon("Crosshair") {
            moveTo(18f, 12f)
            arcTo(6f, 6f, 0f, true, true, 6f, 12f)
            arcTo(6f, 6f, 0f, true, true, 18f, 12f)
            moveTo(12f, 2f); lineTo(12f, 6f)
            moveTo(12f, 18f); lineTo(12f, 22f)
            moveTo(2f, 12f); lineTo(6f, 12f)
            moveTo(18f, 12f); lineTo(22f, 12f)
            moveTo(13f, 12f)
            arcTo(1f, 1f, 0f, true, true, 11f, 12f)
            arcTo(1f, 1f, 0f, true, true, 13f, 12f)
        }
    }

    val FlipCamera: ImageVector by lazy {
        strokeIcon("FlipCamera") {
            moveTo(20f, 11f); curveTo(19.5f, 6.8f, 16f, 4f, 12f, 4f)
            curveTo(9.4f, 4f, 7.1f, 5.2f, 5.6f, 7.2f)
            moveTo(4f, 4f); lineTo(4f, 8f); lineTo(8f, 8f)
            moveTo(4f, 13f); curveTo(4.5f, 17.2f, 8f, 20f, 12f, 20f)
            curveTo(14.6f, 20f, 16.9f, 18.8f, 18.4f, 16.8f)
            moveTo(20f, 20f); lineTo(20f, 16f); lineTo(16f, 16f)
        }
    }

    val Refresh: ImageVector by lazy {
        strokeIcon("Refresh") {
            moveTo(20f, 11f); curveTo(19.5f, 6.8f, 16f, 4f, 12f, 4f)
            curveTo(8.5f, 4f, 5.6f, 6.2f, 4.5f, 9.3f)
            moveTo(4f, 4f); lineTo(4f, 9.5f); lineTo(9.5f, 9.5f)
            moveTo(4f, 13f); curveTo(4.5f, 17.2f, 8f, 20f, 12f, 20f)
            curveTo(15.5f, 20f, 18.4f, 17.8f, 19.5f, 14.7f)
        }
    }

    val Image: ImageVector by lazy {
        strokeIcon("Image") {
            moveTo(5f, 4f); lineTo(19f, 4f); curveTo(20.1f, 4f, 21f, 4.9f, 21f, 6f)
            lineTo(21f, 18f); curveTo(21f, 19.1f, 20.1f, 20f, 19f, 20f)
            lineTo(5f, 20f); curveTo(3.9f, 20f, 3f, 19.1f, 3f, 18f)
            lineTo(3f, 6f); curveTo(3f, 4.9f, 3.9f, 4f, 5f, 4f); close()
            moveTo(4f, 16f); lineTo(9f, 11f); lineTo(14f, 16f); lineTo(17f, 13f); lineTo(20f, 16f)
            moveTo(15.5f, 8.5f)
            arcTo(1.5f, 1.5f, 0f, true, true, 12.5f, 8.5f)
            arcTo(1.5f, 1.5f, 0f, true, true, 15.5f, 8.5f)
        }
    }

    val MapPin: ImageVector by lazy {
        strokeIcon("MapPin") {
            moveTo(12f, 21f)
            curveTo(12f, 21f, 5f, 15.1f, 5f, 10f)
            curveTo(5f, 6.1f, 8.1f, 3f, 12f, 3f)
            curveTo(15.9f, 3f, 19f, 6.1f, 19f, 10f)
            curveTo(19f, 15.1f, 12f, 21f, 12f, 21f); close()
            moveTo(14.5f, 10f)
            arcTo(2.5f, 2.5f, 0f, true, true, 9.5f, 10f)
            arcTo(2.5f, 2.5f, 0f, true, true, 14.5f, 10f)
        }
    }

    val NavigationArrow: ImageVector by lazy {
        strokeIcon("NavigationArrow") {
            moveTo(4f, 11f); lineTo(20f, 4f); lineTo(13f, 20f); lineTo(11f, 13f); close()
        }
    }

    val Calendar: ImageVector by lazy {
        strokeIcon("Calendar") {
            moveTo(5f, 5f); lineTo(19f, 5f); curveTo(20.1f, 5f, 21f, 5.9f, 21f, 7f)
            lineTo(21f, 19f); curveTo(21f, 20.1f, 20.1f, 21f, 19f, 21f)
            lineTo(5f, 21f); curveTo(3.9f, 21f, 3f, 20.1f, 3f, 19f)
            lineTo(3f, 7f); curveTo(3f, 5.9f, 3.9f, 5f, 5f, 5f); close()
            moveTo(3f, 10f); lineTo(21f, 10f)
            moveTo(8f, 3f); lineTo(8f, 6.5f)
            moveTo(16f, 3f); lineTo(16f, 6.5f)
        }
    }

    val Clock: ImageVector by lazy {
        strokeIcon("Clock") {
            moveTo(21f, 12f)
            arcTo(9f, 9f, 0f, true, true, 3f, 12f)
            arcTo(9f, 9f, 0f, true, true, 21f, 12f)
            moveTo(12f, 7f); lineTo(12f, 12f); lineTo(15.5f, 14f)
        }
    }

    val Users: ImageVector by lazy {
        strokeIcon("Users") {
            moveTo(12.5f, 8.5f)
            arcTo(3.5f, 3.5f, 0f, true, true, 5.5f, 8.5f)
            arcTo(3.5f, 3.5f, 0f, true, true, 12.5f, 8.5f)
            moveTo(3f, 19f); curveTo(3f, 15.8f, 5.7f, 14f, 9f, 14f)
            curveTo(12.3f, 14f, 15f, 15.8f, 15f, 19f)
            moveTo(15.5f, 6.2f); curveTo(17.5f, 6.6f, 18.8f, 8f, 18.8f, 9.7f)
            curveTo(18.8f, 11.4f, 17.5f, 12.8f, 15.5f, 13.2f)
            moveTo(17.5f, 14.5f); curveTo(19.6f, 15.2f, 21f, 16.9f, 21f, 19f)
        }
    }

    val UserOutline: ImageVector by lazy {
        strokeIcon("UserOutline") {
            moveTo(15.5f, 8f)
            arcTo(3.5f, 3.5f, 0f, true, true, 8.5f, 8f)
            arcTo(3.5f, 3.5f, 0f, true, true, 15.5f, 8f)
            moveTo(5f, 20f); curveTo(5f, 16.5f, 8.1f, 14f, 12f, 14f)
            curveTo(15.9f, 14f, 19f, 16.5f, 19f, 20f)
        }
    }

    val Search: ImageVector by lazy {
        strokeIcon("Search") {
            moveTo(17.5f, 10.5f)
            arcTo(6.5f, 6.5f, 0f, true, true, 4.5f, 10.5f)
            arcTo(6.5f, 6.5f, 0f, true, true, 17.5f, 10.5f)
            moveTo(15.5f, 15.5f); lineTo(20f, 20f)
        }
    }

    val Filter: ImageVector by lazy {
        strokeIcon("Filter") {
            moveTo(4f, 7f); lineTo(20f, 7f)
            moveTo(7f, 12f); lineTo(17f, 12f)
            moveTo(10f, 17f); lineTo(14f, 17f)
        }
    }

    val Download: ImageVector by lazy {
        strokeIcon("Download") {
            moveTo(12f, 4f); lineTo(12f, 15f)
            moveTo(7f, 10f); lineTo(12f, 15f); lineTo(17f, 10f)
            moveTo(4f, 19f); lineTo(20f, 19f)
        }
    }

    val Upload: ImageVector by lazy {
        strokeIcon("Upload") {
            moveTo(12f, 16f); lineTo(12f, 5f)
            moveTo(7f, 10f); lineTo(12f, 5f); lineTo(17f, 10f)
            moveTo(4f, 19f); lineTo(20f, 19f)
        }
    }

    val ReturnArrow: ImageVector by lazy {
        strokeIcon("ReturnArrow") {
            moveTo(9f, 14f); lineTo(4f, 9f); lineTo(9f, 4f)
            moveTo(4f, 9f); lineTo(15f, 9f)
            curveTo(18.3f, 9f, 20f, 11.2f, 20f, 14f)
            curveTo(20f, 16.8f, 18.3f, 19f, 15f, 19f); lineTo(12f, 19f)
        }
    }

    val AlertTriangle: ImageVector by lazy {
        strokeIcon("AlertTriangle") {
            moveTo(12f, 3.5f); lineTo(21f, 19.5f); lineTo(3f, 19.5f); close()
            moveTo(12f, 9.5f); lineTo(12f, 14f)
            moveTo(12f, 16.8f); lineTo(12f, 17f)
        }
    }

    val WifiOff: ImageVector by lazy {
        strokeIcon("WifiOff") {
            moveTo(2f, 8.8f); curveTo(4.7f, 6.2f, 8.2f, 4.8f, 12f, 4.8f)
            curveTo(15.8f, 4.8f, 19.3f, 6.2f, 22f, 8.8f)
            moveTo(5.5f, 12.5f); curveTo(7.4f, 10.7f, 9.6f, 9.8f, 12f, 9.8f)
            curveTo(14.4f, 9.8f, 16.6f, 10.7f, 18.5f, 12.5f)
            moveTo(9f, 16f); curveTo(10.8f, 14.5f, 13.2f, 14.5f, 15f, 16f)
            moveTo(12f, 19.2f); lineTo(12f, 19.4f)
            moveTo(3f, 3f); lineTo(21f, 21f)
        }
    }

    val Phone: ImageVector by lazy {
        strokeIcon("Phone") {
            moveTo(6.5f, 4f); lineTo(9.5f, 4f); lineTo(11f, 8.5f); lineTo(8.8f, 10f)
            curveTo(9.8f, 12.2f, 11.8f, 14.2f, 14f, 15.2f); lineTo(15.5f, 13f)
            lineTo(20f, 14.5f); lineTo(20f, 17.5f)
            curveTo(20f, 19.1f, 18.6f, 20.3f, 17f, 20f)
            curveTo(10.2f, 19f, 5f, 13.8f, 4f, 7f)
            curveTo(3.7f, 5.4f, 4.9f, 4f, 6.5f, 4f); close()
        }
    }

    val Globe: ImageVector by lazy {
        strokeIcon("Globe") {
            moveTo(21f, 12f)
            arcTo(9f, 9f, 0f, true, true, 3f, 12f)
            arcTo(9f, 9f, 0f, true, true, 21f, 12f)
            moveTo(3f, 12f); lineTo(21f, 12f)
            moveTo(12f, 3f); curveTo(15f, 6.5f, 15f, 17.5f, 12f, 21f)
            moveTo(12f, 3f); curveTo(9f, 6.5f, 9f, 17.5f, 12f, 21f)
        }
    }

    val LogOut: ImageVector by lazy {
        strokeIcon("LogOut") {
            moveTo(14f, 4f); lineTo(6f, 4f); curveTo(4.9f, 4f, 4f, 4.9f, 4f, 6f)
            lineTo(4f, 18f); curveTo(4f, 19.1f, 4.9f, 20f, 6f, 20f); lineTo(14f, 20f)
            moveTo(10f, 12f); lineTo(20f, 12f)
            moveTo(16f, 8f); lineTo(20f, 12f); lineTo(16f, 16f)
        }
    }
}
