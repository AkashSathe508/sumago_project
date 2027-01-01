package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * 01 OTP login, rebuilt against 01-otp-login-light.png at 1170x2532 / 3x.
 *
 * Measured spacer table (mock px, /3 for dp), each label naming the gap it sits between:
 *   brand lockup          222..366   h 145 = 48 dp (icon 48 dp + wordmark)
 *   lockup -> title       634..691   title ink 58 = 24 sp bold
 *   title -> subtitle     749..844   two lines, mono
 *   subtitle -> code row  912..1103  h 192 = 64 dp, six boxes
 *   code row -> resend    1169..1204
 *   resend -> Verify      1290..1477 h 188 = 63 dp, x 59..1110
 *   Verify -> password    1591..1628
 *   password -> info card 1671..1844 h 174 = 58 dp
 *   footer                2380..2416
 */
@Composable
fun Screen01OtpLogin(
    onVerify: () -> Unit,
    onUsePassword: () -> Unit,
    phoneLabel: String? = null,
    code: String = "",
    resendSeconds: Int = 24,
    onResend: () -> Unit = {},
    onChangeNumber: () -> Unit = {},
    onContactManager: () -> Unit = {}
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val digits = code.padEnd(6, ' ')

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(
                Brush.verticalGradient(
                    0f to c.background,
                    0.35f to c.background,
                    1f to c.surfaceVariant
                )
            )
            .safeTopInset()
    ) {
        Spacer(Modifier.height(24.dp))          // status bar -> brand lockup
        Row(
            modifier = Modifier.padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(28.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (c.isDark) androidx.compose.ui.graphics.Color(0xFFDCE3EA) else androidx.compose.ui.graphics.Color(0xFFB8DDFA)),
                contentAlignment = Alignment.Center
            ) {
                androidx.compose.foundation.Image(
                    painter = androidx.compose.ui.res.painterResource(id = com.sumago.fieldwork.R.drawable.sumago_logo_small),
                    contentDescription = null,
                    modifier = Modifier.size(22.dp)
                )
            }
            Spacer(Modifier.width(10.dp))
            Column {
                Text(
                    text = "Field Work",
                    style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.ink)
                )
                Text(
                    text = "Attendance",
                    style = t.meta.copy(fontSize = 11.sp, color = c.textMuted)
                )
            }
        }

        Spacer(Modifier.height(90.dp))          // lockup -> title
        Text(
            text = "Enter the code",
            style = t.screenTitle.copy(fontSize = 24.sp, lineHeight = 28.sp, color = c.ink),
            modifier = Modifier.padding(horizontal = 20.dp)
        )

        Spacer(Modifier.height(19.dp))          // title -> subtitle
        Text(
            text = "We sent a 6-digit code to",
            style = t.body.copy(fontSize = 14.sp, color = c.textSecondary),
            modifier = Modifier.padding(horizontal = 20.dp)
        )
        Spacer(Modifier.height(4.dp))
        Text(
            text = phoneLabel ?: "the number on your profile",
            style = t.meta.copy(fontSize = 13.sp, fontWeight = FontWeight(600), color = c.ink),
            modifier = Modifier.padding(horizontal = 20.dp)
        )

        Spacer(Modifier.height(23.dp))          // subtitle -> code row
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            repeat(6) { i ->
                val filled = i < code.length
                val isNext = i == code.length
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .height(64.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(c.surface)
                        .then(
                            if (isNext) Modifier.border(1.5.dp, c.navActive, RoundedCornerShape(14.dp))
                            else Modifier.border(1.dp, c.border, RoundedCornerShape(14.dp))
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    if (filled) {
                        Text(
                            text = digits[i].toString(),
                            style = t.heroFigure.copy(fontSize = 22.sp, color = c.ink)
                        )
                    } else if (isNext) {
                        Box(
                            modifier = Modifier
                                .width(2.dp)
                                .height(24.dp)
                                .background(c.navActive)
                        )
                    }
                }
            }
        }

        Spacer(Modifier.height(22.dp))          // code row -> resend
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Resend in 0:${resendSeconds.toString().padStart(2, '0')}",
                style = t.meta.copy(fontSize = 12.sp, color = c.textMuted),
                modifier = Modifier
                    .weight(1f)
                    .clickable(onClick = onResend)
            )
            Text(
                text = "Change number",
                style = t.rowTitle.copy(color = c.navActive),
                modifier = Modifier.clickable(onClick = onChangeNumber)
            )
        }

        Spacer(Modifier.height(28.dp))          // resend -> Verify
        Box(modifier = Modifier.padding(horizontal = 20.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(63.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable(onClick = onVerify),
                shape = RoundedCornerShape(16.dp),
                color = c.accent
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = "Verify",
                        style = t.rowTitle.copy(fontWeight = FontWeight(700), color = c.onAccent)
                    )
                    Spacer(Modifier.width(8.dp))
                    Icon(
                        imageVector = AppIcons.ChevronRight,
                        contentDescription = null,
                        tint = c.onAccent,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        }

        Spacer(Modifier.height(38.dp))          // Verify -> password
        Box(modifier = Modifier.padding(horizontal = 20.dp)) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(52.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .clickable(onClick = onUsePassword),
                shape = RoundedCornerShape(14.dp),
                color = c.surface,
                border = BorderStroke(1.dp, c.border)
            ) {
                Row(
                    modifier = Modifier.fillMaxSize(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = AppIcons.Lock,
                        contentDescription = null,
                        tint = c.textMuted,
                        modifier = Modifier.size(16.dp)
                    )
                    Spacer(Modifier.width(8.dp))
                    Text(
                        text = "Use password instead",
                        style = t.rowTitle.copy(color = c.ink)
                    )
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // One paragraph, centred as a block. As two side-by-side Texts the link wrapped on its own
        // at 1.3x and dropped below the "Trouble signing in?" line; this keeps them together.
        Text(
            text = androidx.compose.ui.text.buildAnnotatedString {
                append("Trouble signing in? ")
                pushStyle(
                    androidx.compose.ui.text.SpanStyle(
                        fontWeight = FontWeight(600),
                        color = c.navActive
                    )
                )
                append("Contact your manager")
                pop()
            },
            style = t.meta.copy(fontSize = 12.sp, color = c.textMuted),
            textAlign = TextAlign.Center,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 20.dp, vertical = 24.dp)
                .clickable(onClick = onContactManager)
        )
    }
}
