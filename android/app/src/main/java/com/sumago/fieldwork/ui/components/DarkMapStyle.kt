package com.sumago.fieldwork.ui.components

import org.maplibre.android.maps.Style
import org.maplibre.android.style.layers.BackgroundLayer
import org.maplibre.android.style.layers.FillExtrusionLayer
import org.maplibre.android.style.layers.FillLayer
import org.maplibre.android.style.layers.LineLayer
import org.maplibre.android.style.layers.PropertyFactory
import org.maplibre.android.style.layers.RasterLayer
import org.maplibre.android.style.layers.SymbolLayer

/** Colour for one layer id in the dark map. Ported verbatim from Waypoint.  Pure so the mapping can be unit tested. Keeps terrain hues (water blue, parks green), black base. */
internal fun darkFillColor(id: String): String = when {
    id == "water" -> "#14456F"
    id == "building" -> "#2A2A2A"
    id == "park" || id.startsWith("landcover_wood") || id.startsWith("landcover_grass") ||
        id.startsWith("landcover_wetland") || id == "landuse_pitch" || id == "landuse_cemetery" -> "#1B4D28"
    id == "landcover_sand" -> "#2A2414"
    id == "landuse_residential" -> "#0D0D0D"
    else -> "#101010"
}

internal fun darkLineColor(id: String): String = when {
    id.startsWith("waterway") -> "#1F6AA8"
    id.contains("casing") -> "#000000"
    id.contains("motorway") || id.contains("trunk_primary") -> "#B8863B"
    id.contains("secondary_tertiary") -> "#7A6A4A"
    id.contains("rail") -> "#444444"
    id.startsWith("boundary") -> "#555555"
    id.startsWith("park_outline") -> "#2A6A3A"
    else -> "#4A4A4A"
}

/** Restyles the Liberty map for dark mode: black base, same terrain colours darkened, light labels with a dark halo. */
fun darkenMapStyle(style: Style) {
    for (layer in style.layers) {
        val id = layer.id
        when (layer) {
            is BackgroundLayer -> layer.setProperties(PropertyFactory.backgroundColor("#000000"))
            is RasterLayer -> layer.setProperties(PropertyFactory.rasterOpacity(0f))
            is FillLayer -> layer.setProperties(PropertyFactory.fillColor(darkFillColor(id)))
            is FillExtrusionLayer -> layer.setProperties(PropertyFactory.fillExtrusionColor("#1C1C1C"))
            is LineLayer -> layer.setProperties(PropertyFactory.lineColor(darkLineColor(id)))
            is SymbolLayer -> layer.setProperties(
                PropertyFactory.textColor("#EDEDED"),
                PropertyFactory.textHaloColor("#000000"),
                PropertyFactory.textHaloWidth(1.4f),
            )
            else -> {}
        }
    }
}
