package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BackTopBar
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SecondaryButton
import com.sumago.fieldwork.ui.components.SumagoAlert
import com.sumago.fieldwork.ui.components.SumagoAlertVariant
import com.sumago.fieldwork.ui.components.SumagoHaptics
import com.sumago.fieldwork.ui.components.safeTopInset
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * Change password, done while signed in. Keeps the session and updates the account password.
 */
@Composable
fun Screen30ChangePassword(
    onBack: () -> Unit,
    onSave: (String) -> Unit,
    saving: Boolean = false,
    error: String? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    val view = LocalView.current
    var password by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }
    var revealNew by remember { mutableStateOf(false) }
    var revealConfirm by remember { mutableStateOf(false) }

    LaunchedEffect(error) {
        if (!error.isNullOrBlank()) {
            SumagoHaptics.reject(view)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .navigationBarsPadding()
            .imePadding()
    ) {
        BackTopBar(
            title = "Change password",
            subtitle = "You stay signed in on this phone.",
            onBack = onBack
        )

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp)
        ) {
            Spacer(Modifier.height(16.dp))
            FieldLabel("New password")
            Spacer(Modifier.height(8.dp))
            SimpleInputField(
                value = password,
                onValueChange = { password = it },
                hint = "At least 8 characters",
                visualTransformation = if (revealNew) VisualTransformation.None else PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                trailing = {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clickable {
                                SumagoHaptics.toggle(view, !revealNew)
                                revealNew = !revealNew
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (revealNew) AppIcons.EyeOff else AppIcons.Eye,
                            contentDescription = if (revealNew) "Hide password" else "Show password",
                            tint = if (revealNew) c.accent else c.textMuted,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            )
            Spacer(Modifier.height(14.dp))
            FieldLabel("Confirm new password")
            Spacer(Modifier.height(8.dp))
            SimpleInputField(
                value = confirm,
                onValueChange = { confirm = it },
                hint = "Repeat new password",
                visualTransformation = if (revealConfirm) VisualTransformation.None else PasswordVisualTransformation(),
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                trailing = {
                    Box(
                        modifier = Modifier
                            .size(48.dp)
                            .clickable {
                                SumagoHaptics.toggle(view, !revealConfirm)
                                revealConfirm = !revealConfirm
                            },
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = if (revealConfirm) AppIcons.EyeOff else AppIcons.Eye,
                            contentDescription = if (revealConfirm) "Hide password" else "Show password",
                            tint = if (revealConfirm) c.accent else c.textMuted,
                            modifier = Modifier.size(18.dp)
                        )
                    }
                }
            )
            Spacer(Modifier.height(10.dp))
            val mismatch = confirm.isNotEmpty() && confirm != password
            if (mismatch) {
                SumagoAlert(
                    variant = SumagoAlertVariant.Warning,
                    title = "Passwords do not match",
                    body = "Enter the same password in both fields."
                )
            }
            if (error != null) {
                Spacer(Modifier.height(8.dp))
                SumagoAlert(
                    variant = SumagoAlertVariant.Danger,
                    title = "Could not update password",
                    body = error
                )
            }
            Spacer(Modifier.height(16.dp))
            Text(
                text = "At least 8 characters.",
                style = t.meta,
                color = c.textFaint
            )
            Spacer(Modifier.height(20.dp))
        }

        Column(
            modifier = Modifier.padding(horizontal = 20.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            PrimaryButton(
                text = "Save new password",
                enabled = password.length >= 8 && password == confirm,
                loading = saving,
                onClick = { onSave(password) }
            )
            SecondaryButton(
                text = "Cancel",
                onClick = onBack
            )
        }
    }
}
