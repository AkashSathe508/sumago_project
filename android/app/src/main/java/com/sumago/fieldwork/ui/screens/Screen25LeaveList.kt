package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.CardDivider
import com.sumago.fieldwork.ui.components.GroupedCard
import com.sumago.fieldwork.ui.components.IconTile
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.ScreenHeader
import com.sumago.fieldwork.ui.components.SectionTitleRow
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen25LeaveList(
    onBellClick: () -> Unit,
    onAvatarClick: () -> Unit,
    onApplyLeave: () -> Unit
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
        ScreenHeader(
            title = "Leave",
            subtitle = "12 of 15 days left",
            showBell = true,
            showBellDot = true,
            onBellClick = onBellClick,
            onAvatarClick = onAvatarClick
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
        ) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = sp.screenHorizontal),
                shape = RoundedCornerShape(20.dp),
                color = c.purpleBg
            ) {
                Column(modifier = Modifier.padding(horizontal = 20.dp, vertical = 20.dp)) {
                    Text(
                        text = "CASUAL LEAVE BALANCE",
                        style = MaterialTheme.typography.labelSmall.copy(
                            color = c.purpleFg.copy(alpha = 0.85f),
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.7.sp
                        )
                    )
                    Spacer(Modifier.height(10.dp))
                    Row(verticalAlignment = Alignment.Bottom) {
                        Text(
                            text = "12",
                            style = MaterialTheme.typography.displayLarge.copy(
                                color = c.purpleFg,
                                fontSize = 38.sp
                            )
                        )
                        Spacer(Modifier.width(10.dp))
                        Text(
                            text = "days remaining · resets 1 Apr",
                            style = MaterialTheme.typography.bodyMedium.copy(
                                color = c.purpleFg.copy(alpha = 0.85f)
                            ),
                            modifier = Modifier.padding(bottom = 7.dp)
                        )
                    }
                }
            }

            Spacer(Modifier.height(24.dp))

            SectionTitleRow(title = "Your requests")
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                LeaveRequestRow("Mon 28 Dec", "Casual · 1 day · family function", "Pending", PillTone.Amber)
                CardDivider()
                LeaveRequestRow("Wed 16 Dec", "Casual · 1 day · approved by Vaibhav", "Approved", PillTone.Green)
                CardDivider()
                LeaveRequestRow("Mon 2 Nov", "Sick · 1 day · rejected, no medical note", "Rejected", PillTone.Red)
            }

            Spacer(Modifier.height(24.dp))

            SectionTitleRow(title = "How it works")
            Spacer(Modifier.height(10.dp))

            GroupedCard(
                modifier = Modifier.padding(horizontal = sp.screenHorizontal),
                cornerRadius = 20.dp
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconTile(icon = AppIcons.Bell, tone = PillTone.Blue, size = 40.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Manager approves in the web dashboa...",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            ),
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "You get a push notification with the decision.",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                }
                CardDivider()
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 18.dp, vertical = 16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconTile(icon = AppIcons.Clock, tone = PillTone.Neutral, size = 40.dp)
                    Spacer(Modifier.width(14.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = "Apply at least 2 days ahead",
                            style = MaterialTheme.typography.titleMedium.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                        Spacer(Modifier.height(2.dp))
                        Text(
                            text = "Same-day leave needs a call to your manager.",
                            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
                        )
                    }
                }
            }

            Spacer(Modifier.height(16.dp))
        }

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = sp.screenHorizontal, vertical = 14.dp)
        ) {
            PrimaryButton(
                text = "Apply for leave",
                leadingIcon = AppIcons.Plus,
                onClick = onApplyLeave
            )
        }
    }
}

@Composable
private fun LeaveRequestRow(
    date: String,
    subtitle: String,
    status: String,
    tone: PillTone
) {
    val c = FieldWorkTheme.colors
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 18.dp, vertical = 16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(
                text = date,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = c.ink,
                    fontWeight = FontWeight.Bold
                )
            )
            Spacer(Modifier.height(3.dp))
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }
        Spacer(Modifier.width(8.dp))
        StatusPill(text = status, tone = tone)
    }
}
