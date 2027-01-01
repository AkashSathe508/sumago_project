package com.sumago.fieldwork.ui.screens

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.background
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.safeTopInset
import com.sumago.fieldwork.ui.theme.FieldWorkTheme

/**
 * Change password, done while signed in. The More row used to send the user to the sign-in screen,
 * which read as being signed out; this keeps the session and sets a new password for it.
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
    var password by remember { mutableStateOf("") }
    var confirm by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .padding(horizontal = 20.dp)
    ) {
        Spacer(Modifier.height(12.dp))
        Text(text = "Change password", style = t.screenTitle, color = c.ink)
        Spacer(Modifier.height(6.dp))
        Text(
            text = "You stay signed in on this phone.",
            style = t.support,
            color = c.textMuted
        )
        Spacer(Modifier.height(20.dp))
        SimpleInputField(
            value = password,
            onValueChange = { password = it },
            hint = "New password"
        )
        Spacer(Modifier.height(12.dp))
        SimpleInputField(
            value = confirm,
            onValueChange = { confirm = it },
            hint = "Confirm new password"
        )
        Spacer(Modifier.height(8.dp))
        val mismatch = confirm.isNotEmpty() && confirm != password
        if (mismatch) {
            Text(text = "The two passwords do not match", style = t.support, color = c.warningText)
        }
        if (error != null) {
            Spacer(Modifier.height(8.dp))
            Text(text = error, style = t.support, color = c.warningText)
        }
        Spacer(Modifier.height(20.dp))
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            PrimaryButton(
                text = "Save new password",
                enabled = password.length >= 8 && password == confirm,
                loading = saving,
                onClick = { onSave(password) }
            )
            PrimaryButton(text = "Cancel", enabled = true, onClick = onBack)
        }
        Spacer(Modifier.height(12.dp))
        Text(
            text = "At least 8 characters.",
            style = t.meta,
            color = c.textFaint
        )
    }
}
