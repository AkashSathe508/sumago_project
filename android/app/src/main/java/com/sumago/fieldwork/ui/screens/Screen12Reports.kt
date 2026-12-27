package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen12Reports(
    onAvatarClick: () -> Unit,
    onExportClick: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    var segIdx by remember { mutableIntStateOf(0) }

    val rows = listOf(
        Triple("Rohit Deshmukh", "22 present · 1 leave · 176h 40m", "98%"),
        Triple("Aniket Pawar", "20 present · 2 leave · 161h 15m", "91%"),
        Triple("Priya Jadhav", "21 present · 1 absent · 172h 05m", "95%"),
        Triple("Sameer Bhosale", "18 present · 1 leave · 149h 30m", "82%"),
        Triple("Nikhil Shinde", "19 present · 1 leave · 158h 10m", "86%")
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
    ) {
        ScreenHeader(
            title = "Reports",
            subtitle = "Module 1 · field work",
            showFilterInsteadOfBell = true,
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            SegmentedControl(
                options = listOf("Attendance", "Work", "Hours"),
                selectedIndex = segIdx,
                onSelect = { segIdx = it }
            )

            Spacer(Modifier.height(14.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "1 – 26 Dec",
                            style = MaterialTheme.typography.titleSmall.copy(color = c.ink)
                        )
                        Icon(
                            imageVector = AppIcons.Calendar,
                            contentDescription = null,
                            tint = c.textSecondary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface,
                    border = BorderStroke(1.dp, c.border)
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "All employees",
                            style = MaterialTheme.typography.titleSmall.copy(color = c.ink)
                        )
                        Icon(
                            imageVector = AppIcons.ChevronRight,
                            contentDescription = null,
                            tint = c.textSecondary,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            }

            Spacer(Modifier.height(16.dp))

            GroupedCard(cornerRadius = 20.dp) {
                rows.forEachIndexed { idx, (name, meta, pct) ->
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 18.dp, vertical = 16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = name,
                                style = MaterialTheme.typography.titleMedium.copy(
                                    color = c.ink,
                                    fontWeight = FontWeight.Bold
                                )
                            )
                            Spacer(Modifier.height(3.dp))
                            Text(
                                text = meta,
                                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                            )
                        }
                        Text(
                            text = pct,
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                    if (idx < rows.lastIndex) {
                        CardDivider()
                    }
                }
            }

            Spacer(Modifier.height(16.dp))

            Text(
                text = "Last export: November attendance.xlsx, generated 1 Dec for 8 employees.",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )

            Spacer(Modifier.height(18.dp))
        }

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal)
                .padding(bottom = 14.dp, top = 6.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            PrimaryButton(
                text = "Export to Excel",
                leadingIcon = AppIcons.Download,
                onClick = onExportClick
            )
            Spacer(Modifier.height(10.dp))
            Text(
                text = "Downloads a .xlsx with one row per employee per day",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
                textAlign = TextAlign.Center
            )
        }
    }
}
