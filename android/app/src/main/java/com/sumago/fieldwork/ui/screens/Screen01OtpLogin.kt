package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BrandHeader
import com.sumago.fieldwork.ui.components.PillTone
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.StatusPill
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen01OtpLogin(
    onVerify: () -> Unit,
    onUsePassword: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val digits = listOf("4", "8", "2", "9", "1", "6")

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .statusBarsPadding()
            .navigationBarsPadding()
            .padding(horizontal = sp.screenHorizontal)
    ) {
        Spacer(Modifier.weight(1f))

        BrandHeader()

        Spacer(Modifier.height(26.dp))

        Text(
            text = "Enter the code",
            style = MaterialTheme.typography.headlineLarge.copy(
                color = c.ink,
                fontSize = 32.sp
            )
        )

        Spacer(Modifier.height(10.dp))

        Text(
            text = buildAnnotatedString {
                append("We sent a 6-digit code to ")
                withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = c.ink)) {
                    append("sneha.kulkarni@sumago.in")
                }
                append(".\nIt expires in 9:41.")
            },
            style = MaterialTheme.typography.bodyLarge.copy(color = c.textSecondary)
        )

        Spacer(Modifier.height(26.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            digits.forEachIndexed { idx, digit ->
                val active = idx == digits.lastIndex
                Surface(
                    modifier = Modifier
                        .weight(1f)
                        .height(58.dp),
                    shape = RoundedCornerShape(14.dp),
                    color = c.surface,
                    border = BorderStroke(
                        width = if (active) 2.dp else 1.dp,
                        color = if (active) c.primary else c.border
                    )
                ) {
                    Box(contentAlignment = Alignment.Center) {
                        Text(
                            text = digit,
                            style = MaterialTheme.typography.headlineSmall.copy(
                                color = c.ink,
                                fontWeight = FontWeight.Bold
                            )
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(20.dp))

        Row(verticalAlignment = Alignment.CenterVertically) {
            StatusPill(
                text = "Code accepted",
                tone = PillTone.Green,
                leadingIcon = AppIcons.Check
            )
            Spacer(Modifier.width(12.dp))
            Text(
                text = "Signing you in...",
                style = MaterialTheme.typography.bodyMedium.copy(color = c.textMuted)
            )
        }

        Spacer(Modifier.height(26.dp))

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Resend code",
                style = MaterialTheme.typography.titleSmall.copy(color = c.primary)
            )
            Text(
                text = "Use password",
                style = MaterialTheme.typography.titleSmall.copy(color = c.textSecondary),
                modifier = Modifier.clickable(onClick = onUsePassword)
            )
        }

        Spacer(Modifier.height(22.dp))

        Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
                imageVector = AppIcons.Lock,
                contentDescription = null,
                tint = c.textMuted,
                modifier = Modifier.size(15.dp)
            )
            Spacer(Modifier.width(8.dp))
            Text(
                text = "The same login works for the website and every module.",
                style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted)
            )
        }

        Spacer(Modifier.weight(1.7f))

        PrimaryButton(
            text = "Verify and continue",
            onClick = onVerify
        )

        Spacer(Modifier.height(14.dp))

        Text(
            text = "Sumago Infotech · Module 1",
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(Modifier.height(18.dp))
    }
}
