package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.R
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.AvatarCircle
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen11ManagerReview(
    onBack: () -> Unit,
    onReturn: () -> Unit,
    onApprove: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
    ) {
        BackTopBar(
            title = "Rohit · Sat 26 Dec",
            onBack = onBack,
            trailing = { StatusPill(text = "Submitted", tone = PillTone.Blue) }
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = sp.screenHorizontal)
        ) {
            Spacer(Modifier.height(6.dp))

            // Profile summary card
            GroupedCard(cornerRadius = 20.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(18.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    AvatarCircle(initials = "RD", tone = PillTone.Blue, size = 48.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Rohit Deshmukh",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "Field engineer · Satpur MIDC",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(
                            text = "9h 12m",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "09:04 – 18:16",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(14.dp))

            // Summary rows card
            GroupedCard(cornerRadius = 20.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Plan completed",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                        Text(
                            text = "3 of 3 items",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    StatusPill(text = "100%", tone = PillTone.Green)
                }
                CardDivider()
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Work logs",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.SemiBold
                            )
                        )
                        Text(
                            text = "3 entries · 4 photos",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    Text(
                        text = "3",
                        style = MaterialTheme.typography.titleMedium.copy(
                            color = c.ink,
                            fontWeight = FontWeight.Bold
                        )
                    )
                }
            }

            Spacer(Modifier.height(22.dp))

            Text(
                text = "Work logs",
                style = MaterialTheme.typography.titleLarge.copy(color = c.ink)
            )
            Spacer(Modifier.height(12.dp))

            GroupedCard(cornerRadius = 20.dp) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Block B slab measurement",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Text(
                            text = "09:40 – 10:12",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = "Slab area measured on floor 2. Two columns need re-alignment before the pour.",
                        style = MaterialTheme.typography.bodyMedium.copy(color = c.textSecondary)
                    )
                    Spacer(Modifier.height(14.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        listOf(R.drawable.photo_site_1, R.drawable.photo_site_2, R.drawable.photo_site_3)
                            .forEach { resId ->
                                Image(
                                    painter = painterResource(id = resId),
                                    contentDescription = null,
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier
                                        .size(64.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                )
                            }
                    }
                }
            }

            Spacer(Modifier.height(22.dp))

            FieldLabel("Comment")
            Spacer(Modifier.height(8.dp))
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(92.dp),
                shape = RoundedCornerShape(16.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Text(
                    text = "Add a note for Rohit",
                    style = MaterialTheme.typography.bodyLarge.copy(color = c.textMuted),
                    modifier = Modifier.padding(16.dp)
                )
            }

            Spacer(Modifier.height(20.dp))
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            SecondaryButton(
                text = "Return",
                leadingIcon = AppIcons.ReturnArrow,
                onClick = onReturn,
                modifier = Modifier.weight(1f)
            )
            PrimaryButton(
                text = "Approve",
                leadingIcon = AppIcons.Check,
                onClick = onApprove,
                modifier = Modifier.weight(1f)
            )
        }
    }
}
