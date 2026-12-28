package com.sumago.fieldwork.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.LifecycleOwner
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import android.graphics.Color
import android.util.Log
import org.maplibre.android.MapLibre
import org.maplibre.android.camera.CameraPosition
import org.maplibre.android.camera.CameraUpdateFactory
import org.maplibre.android.geometry.LatLng
import org.maplibre.android.geometry.LatLngBounds
import org.maplibre.android.maps.MapLibreMap
import org.maplibre.android.maps.MapView
import org.maplibre.android.maps.Style
import org.maplibre.android.style.expressions.Expression
import org.maplibre.android.style.layers.BackgroundLayer
import org.maplibre.android.style.layers.CircleLayer
import org.maplibre.android.style.layers.FillExtrusionLayer
import org.maplibre.android.style.layers.FillLayer
import org.maplibre.android.style.layers.Layer
import org.maplibre.android.style.layers.LineLayer
import org.maplibre.android.style.layers.PropertyFactory
import org.maplibre.android.style.layers.SymbolLayer
import org.maplibre.android.style.sources.GeoJsonSource
import org.maplibre.geojson.Feature
import org.maplibre.geojson.FeatureCollection
import org.maplibre.geojson.Point
import java.util.Locale

// One style source: Liberty, shipped as a local asset. Dark mode is Waypoint's runtime transform
// (DarkMapStyle.kt), applied to the loaded style exactly as TodayMap does it. There is no second
// baked dark style any more, so the two can never drift.
private const val LIBERTY_STYLE_URI = "asset://style_light.json"

// POI icons stay on. The classes whose sprite glyph carries red draw nothing, so the map stays
// red-free without losing the icons that are fine. Measured off ofm@2x.png: 17 glyphs contain
// strong red, and for every one of them the sprite name is the OSM class name.
private const val SHOW_POI_ICONS = true
private val RED_ICON_CLASSES = listOf(
    "heart", "fire_station", "dentist", "fast_food", "veterinary", "danger", "butcher",
    "sushi", "alcohol_shop", "cafe", "restaurant", "beer", "hospital", "bakery", "bar",
    "ice_cream", "doctors"
)
private val POI_ICON_LAYERS = listOf("poi_r1", "poi_r7", "poi_r20")

/** Capture-only zoom override, set from the sweep's intent extra. Null in normal use. */
object CaptureZoom {
    @Volatile
    var zoom: Double? = null
}

private const val MARKER_SOURCE_ID = "field-map-points"
private const val MARKER_BASE_LAYER_ID = "field-map-points-base"
private const val MARKER_SELECTED_LAYER_ID = "field-map-points-selected"

// Camera start point when there is nothing to show. It is where the camera looks, not data
// displayed to anyone: no pin, no label, no placeholder marker is drawn from it.
private const val EMPTY_CENTER_LAT = 18.5204
private const val EMPTY_CENTER_LON = 73.8567

/**
 * Geographic marker point for the map layer.
 */
data class MapPoint(
    val id: String,
    val latitude: Double,
    val longitude: Double,
    val label: String = ""
)

/**
 * Waypoint MapLibre style specification constants.
 *
 * `org.maplibre.gl:android-sdk:11.6.1` is declared in android/app/build.gradle.kts and the
 * MapView is mounted in an AndroidView below. Keep these constants exact: the style URL, the
 * dark-mode layer overrides and the marker palette all come from here.
 */
object WaypointMapSpec {
    const val STYLE_URL = "https://tiles.openfreemap.org/styles/liberty"
    const val ATTRIBUTION_TEXT = "OpenFreeMap  OpenMapTiles  OpenStreetMap contributors"

    const val BG_LIGHT = "#E3E1DA"
    const val BG_DARK = "#161513"
    const val ATTRIBUTION_LIGHT = "#444444"
    const val ATTRIBUTION_DARK = "#B0B0B0"

    // Dark-mode Liberty layer overrides
    const val DARK_BACKGROUND = "#000000"
    const val DARK_EXTRUSION = "#1C1C1C"
    const val DARK_SYMBOL_TEXT = "#EDEDED"
    const val DARK_SYMBOL_HALO = "#000000"
    const val DARK_SYMBOL_HALO_WIDTH = 1.4f

    const val DARK_WATER = "#14456F"
    const val DARK_BUILDING = "#2A2A2A"
    const val DARK_GREEN = "#1B4D28"
    const val DARK_SAND = "#2A2414"
    const val DARK_RESIDENTIAL = "#0D0D0D"
    const val DARK_FILL_DEFAULT = "#101010"

    const val DARK_WATERWAY = "#1F6AA8"
    const val DARK_CASING = "#000000"
    const val DARK_MOTORWAY = "#B8863B"
    const val DARK_SECONDARY = "#7A6A4A"
    const val DARK_RAIL = "#444444"
    const val DARK_BOUNDARY = "#555555"
    const val DARK_PARK_OUTLINE = "#2A6A3A"
    const val DARK_LINE_DEFAULT = "#4A4A4A"

    // Markers (one GeoJSON source + two CircleLayers filtered by feature id)
    const val MARKER_BASE_RADIUS = 7f
    const val MARKER_BASE_LIGHT = "#211B17"
    const val MARKER_BASE_DARK = "#F2F2F2"
    const val MARKER_SELECTED_RADIUS = 8f
    const val MARKER_SELECTED_LIGHT = "#C94A1B"
    const val MARKER_SELECTED_DARK = "#FF9A6B"
    const val MARKER_HIT_BOX_DP = 21

    // User location dot
    const val USER_DOT_RADIUS = 8f
    const val USER_DOT_STROKE_DP = 4

    // Route line
    const val ROUTE_WIDTH = 5f
    const val ROUTE_LIGHT = "#211B17"
    const val ROUTE_DARK = "#F2F2F2"

    // Camera
    const val ZOOM_SINGLE_POINT = 14.0
    const val ZOOM_EMPTY = 11.5
    const val FIT_SIDE_PADDING_DP = 35
    const val FIT_TOP_MIN_DP = 96
    const val FIT_TOP_RATIO = 0.11f
    const val FIT_BOTTOM_EXTRA_DP = 24
    const val FIT_BOTTOM_MIN_RATIO = 0.10f
    const val FIT_BOTTOM_MAX_RATIO = 0.62f
}

/**
 * Map surface styled after Waypoint.
 * Renders no fake roads, water, blocks, or placeholder pins.
 * Provides exact background colours, custom attribution text, and 40dp zoom/recenter controls.
 */
/**
 * Real MapLibre map: Liberty style from OpenFreeMap, dark recolour by layer id, one GeoJSON
 * source for all markers with a base and a selected CircleLayer, and camera moves per point count.
 * No fake roads, water, blocks or placeholder pins are ever drawn.
 */
@Composable
fun FieldMap(
    modifier: Modifier = Modifier,
    points: List<MapPoint> = emptyList(),
    emptyMessage: String? = "No locations to show",
    showControls: Boolean = true,
    showAttribution: Boolean = true,
    showMarkers: Boolean = true,
    onCentreChanged: ((Double, Double) -> Unit)? = null,
    bottomInset: Dp = 0.dp,
    showRecenter: Boolean = false,
    showDimOverlay: Boolean = false,
    bottomControlsPadding: Dp = 16.dp,
    selectedId: String? = null,
    onZoomIn: () -> Unit = {},
    onZoomOut: () -> Unit = {},
    onRecenter: () -> Unit = {},
    overlayContent: @Composable () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val context = LocalContext.current
    val dark = isSystemInDarkTheme()
    val density = context.resources.displayMetrics.density

    val centreCb by rememberUpdatedState(onCentreChanged)
    val markersOn by rememberUpdatedState(showMarkers)
    var mapRef by remember { mutableStateOf<MapLibreMap?>(null) }
    var styleRef by remember { mutableStateOf<Style?>(null) }
    var styleReady by remember { mutableStateOf(false) }

    val mapView = remember {
        mapViewsCreated += 1
        // MapLibre must be initialised once, before any MapView is constructed.
        try {
            MapLibre.getInstance(context)
        } catch (_: Throwable) {
            // already initialised by an earlier composition
        }
        MapView(context)
    }

    DisposableEffect(Unit) {
        mapView.onCreate(null)
        val owner = context as? LifecycleOwner
        val observer = LifecycleEventObserver { _, event ->
            when (event) {
                Lifecycle.Event.ON_START -> mapView.onStart()
                Lifecycle.Event.ON_RESUME -> mapView.onResume()
                Lifecycle.Event.ON_PAUSE -> mapView.onPause()
                Lifecycle.Event.ON_STOP -> mapView.onStop()
                else -> Unit
            }
        }
        owner?.lifecycle?.addObserver(observer)

        mapView.getMapAsync { map ->
            map.uiSettings.isAttributionEnabled = false
            map.uiSettings.isLogoEnabled = false
            mapRef = map
            runCatching {
                map.setPadding(0, 0, 0, (bottomInset.value * density).toInt())
            }
            map.addOnCameraIdleListener {
                val target = map.cameraPosition?.target ?: return@addOnCameraIdleListener
                centreCb?.invoke(target.latitude, target.longitude)
            }
            map.setStyle(
                Style.Builder().fromUri(LIBERTY_STYLE_URI)
            ) { style ->
                if (dark) darkenMapStyle(style)
                val iconsOn = dark && SHOW_POI_ICONS
                val iconLayerIds = ArrayList<String>()
                style.layers.forEach { l ->
                    if (l is SymbolLayer) {
                        val img = runCatching { l.iconImage?.toString() }.getOrNull()
                        if (img != null && img != "null" && img.isNotBlank()) {
                            iconLayerIds.add(l.id)
                            runCatching {
                                l.setProperties(PropertyFactory.iconOpacity(if (iconsOn) 1f else 0f))
                            }
                        }
                    }
                }
                if (iconsOn) {
                    val redFree = redFreePoiIconExpression()
                    POI_ICON_LAYERS.forEach { lid ->
                        runCatching {
                            (style.getLayer(lid) as? SymbolLayer)?.setProperties(
                                PropertyFactory.iconImage(redFree)
                            )
                        }
                    }
                }
                Log.i(TAG, "ICONLAYERS dark=$dark iconsOn=$iconsOn n=" + iconLayerIds.size + " ids=" + iconLayerIds.joinToString(","))
                android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({
                    runCatching {
                        val sb = StringBuilder()
                        iconLayerIds.forEach { lid ->
                            val l = style.getLayer(lid) as? SymbolLayer
                            sb.append(lid).append("=op").append(l?.iconOpacity).append(' ')
                        }
                        Log.i(TAG, "ICONS after-4s iconsOn=$iconsOn :: $sb")
                    }
                }, 4000)
                addMarkerLayers(style, dark)
                runCatching {
                    val visible = StringBuilder()
                    var n = 0
                    style.layers.forEach { l ->
                        if (l is SymbolLayer && l.visibility?.value != "none") {
                            n++
                            visible.append(l.id).append('=').append(l.textColor?.value).append("; ")
                        }
                    }
                    val bytes = context.assets.open("style_light.json").readBytes()
                    val md5 = java.security.MessageDigest.getInstance("MD5").digest(bytes)
                        .joinToString("") { "%02x".format(it) }
                    Log.i(TAG, "MAPVIEWS created=" + mapViewsCreated)
                    Log.i(TAG, "SYMBOLS dark=" + dark + " count=" + n + " layers=" + style.layers.size + " asset_md5=" + md5 + " :: " + visible)
                }.onFailure { Log.e(TAG, "symbol dump failed", it) }
                styleRef = style
                styleReady = true
                updateMarkers(style, if (markersOn) points else emptyList(), selectedId)
                applyCamera(map, points, bottomControlsPadding, density)
            }
        }

        onDispose {
            owner?.lifecycle?.removeObserver(observer)
            mapView.onStop()
            mapView.onDestroy()
            mapRef = null
            styleRef = null
            styleReady = false
        }
    }

    LaunchedEffect(points, selectedId, styleReady) {
        val style = styleRef ?: return@LaunchedEffect
        updateMarkers(style, if (markersOn) points else emptyList(), selectedId)
    }

    LaunchedEffect(points, styleReady) {
        val map = mapRef ?: return@LaunchedEffect
        if (styleReady) {
            applyCamera(map, points, bottomControlsPadding, density)
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .background(c.mapBackground)
    ) {
        AndroidView(
            factory = { mapView },
            modifier = Modifier.fillMaxSize()
        )

        if (points.isEmpty() && !emptyMessage.isNullOrBlank() && !showDimOverlay) {
            Text(
                text = emptyMessage,
                style = FieldWorkTheme.type.meta.copy(color = c.mapAttribution),
                modifier = Modifier
                    .align(Alignment.TopCenter)
                    .padding(top = 120.dp, start = 24.dp, end = 24.dp)
            )
        }

        if (showDimOverlay) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(c.scrim)
            )
        }

        overlayContent()

        if (showControls) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomEnd)
                    .padding(end = 12.dp, bottom = bottomControlsPadding),
                verticalArrangement = Arrangement.spacedBy(3.dp)
            ) {
                if (showRecenter) {
                    MapControlButton(
                        icon = AppIcons.Crosshair,
                        contentDescription = "Recenter",
                        onClick = {
                            mapRef?.let { map ->
                                map.animateCamera(
                                    CameraUpdateFactory.newCameraPosition(
                                        cameraPosition(points)
                                    )
                                )
                            }
                            onRecenter()
                        }
                    )
                }
                MapControlButton(
                    icon = AppIcons.Plus,
                    contentDescription = "Zoom in",
                    onClick = {
                        mapRef?.animateCamera(CameraUpdateFactory.zoomIn())
                        onZoomIn()
                    }
                )
                MapControlButton(
                    icon = AppIcons.Minus,
                    contentDescription = "Zoom out",
                    onClick = {
                        mapRef?.animateCamera(CameraUpdateFactory.zoomOut())
                        onZoomOut()
                    }
                )
            }
        }

        if (showAttribution) {
            Text(
                text = WaypointMapSpec.ATTRIBUTION_TEXT,
                fontSize = 9.sp,
                lineHeight = 11.sp,
                color = c.mapAttribution,
                modifier = Modifier
                    .align(Alignment.BottomStart)
                    .padding(start = 8.dp, bottom = 4.dp)
            )
        }
    }
}

private fun cameraPosition(points: List<MapPoint>): CameraPosition {
    val target = points.firstOrNull()
    return if (target == null) {
        CameraPosition.Builder()
            .target(LatLng(EMPTY_CENTER_LAT, EMPTY_CENTER_LON))
            .zoom(WaypointMapSpec.ZOOM_EMPTY)
            .build()
    } else {
        CameraPosition.Builder()
            .target(LatLng(target.latitude, target.longitude))
            .zoom(CaptureZoom.zoom ?: WaypointMapSpec.ZOOM_SINGLE_POINT)
            .build()
    }
}

/**
 * The POI icon expression Liberty uses - subclass for florist and furniture, class for everything
 * else - with the red classes pointed at an empty icon so they draw nothing at all.
 */
private fun redFreePoiIconExpression(): Expression {
    // Inner: the class-level icon, blanked for the red classes. This is what a feature falls back
    // to when its subclass is not a sprite name of its own - a clinic is class hospital, and that
    // is how a red cross survived the first pass.
    val classStops = ArrayList<Expression.Stop>()
    RED_ICON_CLASSES.forEach { classStops.add(Expression.stop(it, Expression.literal(""))) }
    val byClass = Expression.match(Expression.get("class"), Expression.get("class"), *classStops.toTypedArray())

    // Outer: the subclass-level icon, blanked for the red subclasses, with the class fallback.
    val subStops = ArrayList<Expression.Stop>()
    RED_ICON_CLASSES.forEach { subStops.add(Expression.stop(it, Expression.literal(""))) }
    subStops.add(Expression.stop("florist", Expression.get("subclass")))
    subStops.add(Expression.stop("furniture", Expression.get("subclass")))
    return Expression.match(Expression.get("subclass"), byClass, *subStops.toTypedArray())
}

private fun applyCamera(map: MapLibreMap, points: List<MapPoint>, bottomPadding: Dp, density: Float) {
    val sidePx = (WaypointMapSpec.FIT_SIDE_PADDING_DP * density).toInt()
    val topPx = (WaypointMapSpec.FIT_TOP_MIN_DP * density).toInt()
    val bottomPx = (bottomPadding.value * density).toInt() +
        (WaypointMapSpec.FIT_BOTTOM_EXTRA_DP * density).toInt()

    when {
        points.isEmpty() -> map.moveCamera(
            CameraUpdateFactory.newCameraPosition(cameraPosition(points))
        )
        points.size == 1 -> map.moveCamera(
            CameraUpdateFactory.newCameraPosition(cameraPosition(points))
        )
        else -> {
            val builder = LatLngBounds.Builder()
            points.forEach { builder.include(LatLng(it.latitude, it.longitude)) }
            runCatching {
                map.moveCamera(
                    CameraUpdateFactory.newLatLngBounds(builder.build(), sidePx, topPx, sidePx, bottomPx)
                )
            }
        }
    }
}

private fun markerFeatures(points: List<MapPoint>, selectedId: String?): FeatureCollection {
    val features = points.map { point ->
        Feature.fromGeometry(Point.fromLngLat(point.longitude, point.latitude)).apply {
            addStringProperty("id", point.id)
            addStringProperty("label", point.label)
            addBooleanProperty("selected", selectedId != null && point.id == selectedId)
        }
    }
    return FeatureCollection.fromFeatures(features)
}

private fun addMarkerLayers(style: Style, dark: Boolean) {
    if (style.getSourceAs<GeoJsonSource>(MARKER_SOURCE_ID) == null) {
        style.addSource(GeoJsonSource(MARKER_SOURCE_ID, FeatureCollection.fromFeatures(emptyList())))
    }

    val stroke = if (dark) WaypointMapSpec.BG_DARK else "#FFFFFF"

    if (style.getLayer(MARKER_BASE_LAYER_ID) == null) {
        val base = CircleLayer(MARKER_BASE_LAYER_ID, MARKER_SOURCE_ID).withProperties(
            PropertyFactory.circleRadius(WaypointMapSpec.MARKER_BASE_RADIUS),
            PropertyFactory.circleColor(
                Color.parseColor(if (dark) WaypointMapSpec.MARKER_BASE_DARK else WaypointMapSpec.MARKER_BASE_LIGHT)
            ),
            PropertyFactory.circleStrokeWidth(2f),
            PropertyFactory.circleStrokeColor(Color.parseColor(stroke))
        )
        base.setFilter(Expression.neq(Expression.get("selected"), Expression.literal(true)))
        style.addLayer(base)
    }

    if (style.getLayer(MARKER_SELECTED_LAYER_ID) == null) {
        val selected = CircleLayer(MARKER_SELECTED_LAYER_ID, MARKER_SOURCE_ID).withProperties(
            PropertyFactory.circleRadius(WaypointMapSpec.MARKER_SELECTED_RADIUS),
            PropertyFactory.circleColor(
                Color.parseColor(if (dark) WaypointMapSpec.MARKER_SELECTED_DARK else WaypointMapSpec.MARKER_SELECTED_LIGHT)
            ),
            PropertyFactory.circleStrokeWidth(2f),
            PropertyFactory.circleStrokeColor(Color.parseColor(stroke))
        )
        selected.setFilter(Expression.eq(Expression.get("selected"), Expression.literal(true)))
        style.addLayer(selected)
    }
}

private fun updateMarkers(style: Style, points: List<MapPoint>, selectedId: String?) {
    val source = style.getSourceAs<GeoJsonSource>(MARKER_SOURCE_ID) ?: return
    source.setGeoJson(markerFeatures(points, selectedId))
}

/** Walks every layer of the loaded style and applies the dark palette by layer id. */
private const val TAG = "FieldMap"

private var mapViewsCreated = 0

/** Muted label colour for POI and amenity labels in the light theme. */
private const val LIGHT_POI_TEXT = "#5B6B84"

/** POI label colour on the dark basemap: muted, never red, never pure white. */
private const val DARK_POI_TEXT = "#9BABC0"


@Composable
private fun MapControlButton(
    icon: ImageVector,
    contentDescription: String,
    onClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val shape = RoundedCornerShape(10.dp)
    Box(
        modifier = Modifier
            .size(48.dp)
            .clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Surface(
            modifier = Modifier
                .size(40.dp)
                .shadow(4.dp, shape, ambientColor = c.shadow, spotColor = c.shadow),
            shape = shape,
            color = c.surface,
            border = BorderStroke(1.dp, c.controlBorder)
        ) {
            Box(contentAlignment = Alignment.Center) {
                Icon(
                    imageVector = icon,
                    contentDescription = contentDescription,
                    tint = c.ink,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}
