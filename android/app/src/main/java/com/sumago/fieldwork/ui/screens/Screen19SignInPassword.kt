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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import com.sumago.fieldwork.ui.components.safeTopInset
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.dp
import com.sumago.fieldwork.data.Session
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.BrandHeader
import com.sumago.fieldwork.ui.components.PrimaryButton
import com.sumago.fieldwork.ui.components.SumagoAlert
import com.sumago.fieldwork.ui.components.SumagoAlertVariant
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import kotlinx.coroutines.launch

@Composable
fun Screen19SignInPassword(
    onSignIn: () -> Unit,
    onForgotPassword: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val sp = FieldWorkTheme.spacing
    val t = FieldWorkTheme.type
    val view = androidx.compose.ui.platform.LocalView.current

    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var reveal by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    val busy = Session.busy
    val error = Session.error

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .navigationBarsPadding()
            .imePadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = sp.screenHorizontal)
    ) {
        Spacer(Modifier.height(24.dp))

        BrandHeader()

        Spacer(Modifier.weight(1f))

        Text(
            text = "Sign in",
            style = t.screenTitle.copy(color = c.ink)
        )

        Spacer(Modifier.height(sp.group))

        FieldLabel("E-mail")
        Spacer(Modifier.height(sp.tight))
        SignInField(
            value = email,
            onValueChange = { email = it },
            hint = "name@company.com",
            keyboardType = KeyboardType.Email
        )

        Spacer(Modifier.height(sp.sibling))

        FieldLabel("Password")
        Spacer(Modifier.height(sp.tight))
        SignInField(
            value = password,
            onValueChange = { password = it },
            hint = "Password",
            keyboardType = KeyboardType.Password,
            obscured = !reveal,
            trailing = {
                Box(
                    modifier = Modifier
                        .size(48.dp)
                        .clickable {
                            com.sumago.fieldwork.ui.components.SumagoHaptics.toggle(view, !reveal)
                            reveal = !reveal
                        },
                    contentAlignment = Alignment.Center
                ) {
                    // An eye, not a person: open eye while the field is masked (tap to reveal),
                    // struck-through eye once the password is in plain text (tap to mask again).
                    Icon(
                        imageVector = if (reveal) AppIcons.EyeOff else AppIcons.Eye,
                        contentDescription = if (reveal) "Hide password" else "Show password",
                        tint = if (reveal) c.accent else c.textMuted,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
        )

        if (error != null) {
            Spacer(Modifier.height(sp.sibling))
            SumagoAlert(
                variant = SumagoAlertVariant.Danger,
                title = "Sign-in failed",
                body = error
            )
        }

        Spacer(Modifier.height(8.dp))

        Box(modifier = Modifier.fillMaxWidth()) {
            Box(
                modifier = Modifier
                    .align(Alignment.CenterEnd)
                    .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                    .clickable(onClick = onForgotPassword),
                contentAlignment = Alignment.CenterEnd
            ) {
                Text(
                    text = "Use verification code",
                    style = t.support.copy(color = c.accent)
                )
            }
        }

        Spacer(Modifier.height(sp.tight))

        PrimaryButton(
            text = "Sign in",
            enabled = email.isNotBlank() && password.isNotBlank() && !busy,
            loading = busy,
            onClick = {
                if (!busy) {
                    scope.launch {
                        // The sign-in round trip must not run on the main dispatcher; doing so
                        // freezes the first frame and raises an ANR while the network works.
                        val ok = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
                            Session.signIn(email, password)
                        }
                        if (ok) {
                            com.sumago.fieldwork.ui.components.SumagoHaptics.confirm(view)
                            onSignIn()
                        } else {
                            com.sumago.fieldwork.ui.components.SumagoHaptics.reject(view)
                        }
                    }
                }
            }
        )

        Spacer(Modifier.weight(1.4f))
    }
}

@Composable
private fun SignInField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String,
    keyboardType: KeyboardType,
    obscured: Boolean = false,
    trailing: (@Composable () -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    val t = FieldWorkTheme.type
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(50.dp),
        shape = RoundedCornerShape(14.dp),
        color = c.surface,
        border = BorderStroke(1.dp, c.controlBorder)
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(start = 14.dp, end = if (trailing != null) 2.dp else 14.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(modifier = Modifier.weight(1f)) {
                if (value.isEmpty()) {
                    Text(text = hint, style = t.body.copy(color = c.textFaint))
                }
                BasicTextField(
                    value = value,
                    onValueChange = onValueChange,
                    singleLine = true,
                    textStyle = t.body.copy(color = c.ink),
                    cursorBrush = SolidColor(c.accent),
                    visualTransformation = if (obscured) {
                        PasswordVisualTransformation()
                    } else {
                        VisualTransformation.None
                    },
                    keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
                    modifier = Modifier.fillMaxWidth()
                )
            }
            if (trailing != null) {
                trailing()
            }
        }
    }
}
