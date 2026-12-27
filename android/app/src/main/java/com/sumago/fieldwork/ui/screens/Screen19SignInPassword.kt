package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BrandHeader
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

@Composable
fun Screen19SignInPassword(
    onSignIn: () -> Unit,
    onForgotPassword: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing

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
            text = "Sign in",
            style = MaterialTheme.typography.headlineLarge.copy(
                color = c.ink,
                fontSize = 32.sp
            )
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = "Use the e-mail your manager added.",
            style = MaterialTheme.typography.bodyLarge.copy(color = c.textSecondary)
        )

        Spacer(Modifier.height(24.dp))

        FieldLabel("E-mail")
        Spacer(Modifier.height(8.dp))
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.border)
        ) {
            Box(
                modifier = Modifier.padding(horizontal = 16.dp),
                contentAlignment = Alignment.CenterStart
            ) {
                Text(
                    text = "sneha.kulkarni@sumago.in",
                    style = MaterialTheme.typography.bodyLarge.copy(color = c.ink)
                )
            }
        }

        Spacer(Modifier.height(18.dp))

        FieldLabel("Password")
        Spacer(Modifier.height(8.dp))
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp),
            shape = RoundedCornerShape(14.dp),
            color = c.surface,
            border = BorderStroke(1.dp, c.border)
        ) {
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = "••••••••••",
                    style = MaterialTheme.typography.titleMedium.copy(
                        color = c.ink,
                        letterSpacing = 2.sp
                    ),
                    modifier = Modifier.weight(1f)
                )
                Icon(
                    imageVector = AppIcons.UserOutline,
                    contentDescription = null,
                    tint = c.textMuted,
                    modifier = Modifier.size(19.dp)
                )
            }
        }

        Spacer(Modifier.height(14.dp))

        Box(modifier = Modifier.fillMaxWidth()) {
            Text(
                text = "Forgot password?",
                style = MaterialTheme.typography.titleSmall.copy(color = c.primary),
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .clickable(onClick = onForgotPassword)
            )
        }

        Spacer(Modifier.height(22.dp))

        PrimaryButton(text = "Sign in", onClick = onSignIn)

        Spacer(Modifier.height(18.dp))

        Text(
            text = "First time here? Your manager sends an e-mail OTP to activate the account.",
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(Modifier.weight(1.4f))

        Text(
            text = "Sumago Infotech · Module 1",
            style = MaterialTheme.typography.bodySmall.copy(color = c.textMuted),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth()
        )

        Spacer(Modifier.height(18.dp))
    }
}
