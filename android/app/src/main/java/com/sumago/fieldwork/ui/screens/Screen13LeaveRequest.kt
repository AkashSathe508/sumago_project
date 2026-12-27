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
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SegmentedControl
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen13LeaveRequest(
    onBack: () -> Unit,
    onSendRequest: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    var typeIdx by remember { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        BackTopBar(title = "Apply for leave", onBack = onBack)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(6.dp))

            FieldLabel("Type")
            Spacer(Modifier.height(8.dp))
            SegmentedControl(
                options = listOf("Casual", "Sick", "Comp-off"),
                selectedIndex = typeIdx,
                onSelect = { typeIdx = it }
            )

            Spacer(Modifier.height(20.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                DatePickerField("From", "Mon 28 Dec", Modifier.weight(1f))
                DatePickerField("To", "Mon 28 Dec", Modifier.weight(1f))
            }

            Spacer(Modifier.height(18.dp))

            GroupedCard(cornerRadius = 18.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconTile(icon = AppIcons.Calendar, tone = PillTone.Blue, size = 40.dp)
                    Spacer(Modifier.width(14.dp))
                    Column {
                        Text(
                            text = "1 working day",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "12 of 15 casual days stay available",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(20.dp))

            FieldLabel("Reason")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Text(
                    text = "Family function at home in Nashik. Site work for the day is already logged and handed to Rohit.",
                    style = MaterialTheme.typography.bodyLarge.copy(color = c.ink),
                    modifier = Modifier.padding(16.dp)
                )
            }

            Spacer(Modifier.height(16.dp))

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                    imageVector = AppIcons.AlertTriangle,
                    contentDescription = null,
                    tint = c.textMuted,
                    modifier = Modifier.size(15.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = "Applying inside 2 days usually needs a call to your manager.",
                    style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                )
            }

            Spacer(Modifier.height(20.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(text = "Send request", onClick = onSendRequest)
        }
    }
}

@Composable
private fun DatePickerField(label: String, value: String, modifier: Modifier = Modifier) {
    val c = FieldWorkTheme.colors
    Column(modifier = modifier) {
        FieldLabel(label)
        Spacer(Modifier.height(8.dp))
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(50.dp),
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
                    text = value,
                    style = MaterialTheme.typography.bodyLarge.copy(color = c.ink)
                )
                Icon(
                    imageVector = AppIcons.Calendar,
                    contentDescription = null,
                    tint = c.textSecondary,
                    modifier = Modifier.size(18.dp)
                )
            }
        }
    }
}
