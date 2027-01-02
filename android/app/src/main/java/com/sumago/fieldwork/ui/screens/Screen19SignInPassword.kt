package com.sumago.fieldwork.ui.screens

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.snap
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.sizeIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.lerp as lerpDp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.util.lerp
import com.sumago.fieldwork.data.Session
import com.sumago.fieldwork.ui.components.AppIcons
import com.sumago.fieldwork.ui.components.Motion
import com.sumago.fieldwork.ui.components.SumagoAlert
import com.sumago.fieldwork.ui.components.SumagoAlertVariant
import com.sumago.fieldwork.ui.components.SumagoBrandLockup
import com.sumago.fieldwork.ui.components.SumagoHaptics
import com.sumago.fieldwork.ui.components.errorShake
import com.sumago.fieldwork.ui.components.growFromOrigin
import com.sumago.fieldwork.ui.components.rememberAnimationsEnabled
import com.sumago.fieldwork.ui.components.rubberBand
import com.sumago.fieldwork.ui.components.safeTopInset
import com.sumago.fieldwork.ui.components.squashPress
import com.sumago.fieldwork.ui.theme.FieldWorkTheme
import com.sumago.fieldwork.ui.theme.LexendDecaFamily
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

private val SmoothEnterEasing = CubicBezierEasing(0.16f, 1f, 0.3f, 1f)
private val UnifiedGlideEasing = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)

/**
 * Unified Splash -> Sign-In transition screen.
 *
 * During the intro, the horizontal [SumagoBrandLockup] animates centered and glides upward as ONE
 * rigid unit into the sign-in header position. Once settled, the lockup lives INSIDE the
 * scrollable form column and smoothly resizes when the keyboard opens or the user scrolls, so it
 * can never overlap the heading or input fields.
 */
@Composable
fun SumagoSplashToSignIn(
    isResolving: Boolean,
    isOffline: Boolean,
    showSignIn: Boolean,
    playSplashIntro: Boolean,
    onRetry: () -> Unit,
    onSplashIntroFinished: () -> Unit,
    onSignIn: () -> Unit,
    onForgotPassword: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val animationsOn = rememberAnimationsEnabled()

    val sphereAlpha = remember { Animatable(if (playSplashIntro && animationsOn) 0f else 1f) }
    val sphereScale = remember { Animatable(if (playSplashIntro && animationsOn) 0.86f else 1f) }
    val sphereBlur = remember { Animatable(if (playSplashIntro && animationsOn) 10f else 0f) }
    val redReveal = remember { Animatable(if (playSplashIntro && animationsOn) 0.12f else 1f) }
    val wordmarkReveal = remember { Animatable(if (playSplashIntro && animationsOn) 0f else 1f) }

    val startSettled = showSignIn && (!playSplashIntro || !animationsOn)
    val lockupToHeader = remember { Animatable(if (startSettled) 1f else 0f) }
    val formProgress = remember { Animatable(if (startSettled) 1f else 0f) }
    var transitionDone by remember { mutableStateOf(startSettled) }

    LaunchedEffect(playSplashIntro, animationsOn) {
        if (!playSplashIntro || !animationsOn) {
            sphereAlpha.snapTo(1f)
            sphereScale.snapTo(1f)
            sphereBlur.snapTo(0f)
            redReveal.snapTo(1f)
            wordmarkReveal.snapTo(1f)
            onSplashIntroFinished()
            return@LaunchedEffect
        }
        coroutineScope {
            launch {
                sphereAlpha.animateTo(1f, tween(durationMillis = 320, easing = SmoothEnterEasing))
            }
            launch {
                sphereScale.animateTo(1f, tween(durationMillis = 480, easing = SmoothEnterEasing))
            }
            launch {
                sphereBlur.animateTo(0f, tween(durationMillis = 420, easing = SmoothEnterEasing))
            }
            launch {
                delay(70)
                redReveal.animateTo(1f, tween(durationMillis = 460, easing = SmoothEnterEasing))
            }
            launch {
                delay(180)
                wordmarkReveal.animateTo(1f, tween(durationMillis = 480, easing = SmoothEnterEasing))
            }
        }
        onSplashIntroFinished()
    }

    LaunchedEffect(showSignIn, isResolving, isOffline, animationsOn) {
        if (!showSignIn || isResolving || isOffline) return@LaunchedEffect
        if (!animationsOn) {
            lockupToHeader.snapTo(1f)
            formProgress.snapTo(1f)
            transitionDone = true
            return@LaunchedEffect
        }
        if (!transitionDone) {
            delay(80)
            coroutineScope {
                launch {
                    lockupToHeader.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 520, easing = UnifiedGlideEasing)
                    )
                }
                launch {
                    delay(120)
                    formProgress.animateTo(
                        targetValue = 1f,
                        animationSpec = tween(durationMillis = 560, easing = SmoothEnterEasing)
                    )
                }
            }
            transitionDone = true
        }
    }

    val imeVisible = WindowInsets.ime.getBottom(LocalDensity.current) > 0

    BoxWithConstraints(
        modifier = Modifier
            .fillMaxSize()
            .background(c.background)
            .safeTopInset()
            .navigationBarsPadding()
            .imePadding()
    ) {
        val density = LocalDensity.current
        val screenH = maxHeight
        val lockupHeight = 52.dp
        val headerTop = (screenH * 0.135f).coerceIn(56.dp, 128.dp)
        val centerTop = ((screenH - lockupHeight) / 2f).coerceAtLeast(headerTop)
        val glideOffsetPx = with(density) { (centerTop - headerTop).toPx() }
        val p = lockupToHeader.value
        val lockupScale = lerp(1.08f, 1f, p)

        // Once the glide completes, the lockup is owned by the scrollable form column so it
        // scrolls away cleanly and shrinks dynamically when the keyboard is open (zero overlap!).
        if (showSignIn && !isResolving && !isOffline && formProgress.value > 0.001f) {
            SignInFormContent(
                headerTop = headerTop,
                showInlineLockup = transitionDone,
                imeVisible = imeVisible,
                revealProgress = formProgress.value,
                interactive = p > 0.85f,
                onSignIn = onSignIn,
                onForgotPassword = onForgotPassword
            )
        }

        // Floating unified lockup ONLY during the centered splash & upward glide handoff.
        if (!transitionDone) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = headerTop)
                    .graphicsLayer {
                        translationY = (1f - p) * glideOffsetPx
                        scaleX = lockupScale
                        scaleY = lockupScale
                    },
                contentAlignment = Alignment.Center
            ) {
                SumagoBrandLockup(
                    sphereSize = 52.dp,
                    wordmarkHeight = 24.dp,
                    gap = 14.dp,
                    sphereAlpha = sphereAlpha.value,
                    sphereScale = sphereScale.value,
                    sphereBlurDp = sphereBlur.value.dp,
                    redReveal = redReveal.value,
                    wordmarkReveal = wordmarkReveal.value
                )
            }
        }

        if (isOffline) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = centerTop + lockupHeight + 28.dp, start = 24.dp, end = 24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                Text(
                    text = "Can't reach Sumago right now",
                    style = TextStyle(
                        fontFamily = LexendDecaFamily,
                        fontWeight = FontWeight(400),
                        fontSize = 14.sp,
                        color = c.textMuted
                    )
                )
                Spacer(Modifier.height(10.dp))
                TextButton(onClick = onRetry) {
                    Text(
                        text = "Try again",
                        style = TextStyle(
                            fontFamily = LexendDecaFamily,
                            fontWeight = FontWeight(600),
                            fontSize = 15.sp,
                            color = c.accent
                        )
                    )
                }
            }
        }
    }
}

/**
 * Standalone Sign-in screen (used after sign-out or returning from OTP flow).
 */
@Composable
fun Screen19SignInPassword(
    onSignIn: () -> Unit,
    onForgotPassword: () -> Unit
) {
    SumagoSplashToSignIn(
        isResolving = false,
        isOffline = false,
        showSignIn = true,
        playSplashIntro = false,
        onRetry = {},
        onSplashIntroFinished = {},
        onSignIn = onSignIn,
        onForgotPassword = onForgotPassword
    )
}

@Composable
private fun SignInFormContent(
    headerTop: Dp,
    showInlineLockup: Boolean,
    imeVisible: Boolean,
    revealProgress: Float,
    interactive: Boolean,
    onSignIn: () -> Unit,
    onForgotPassword: () -> Unit
) {
    val c = FieldWorkTheme.colors
    val view = LocalView.current
    val scope = rememberCoroutineScope()
    val animationsOn = rememberAnimationsEnabled()
    val scrollState = rememberScrollState()

    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var reveal by remember { mutableStateOf(false) }
    var shakeTrigger by remember { mutableIntStateOf(0) }
    var signInSuccess by remember { mutableStateOf(false) }
    var laborStage by remember { mutableIntStateOf(0) }
    val busy = Session.busy
    val error = Session.error

    // Labour illusion status progression while waiting on auth.
    LaunchedEffect(busy) {
        if (busy) {
            laborStage = 0
            delay(850)
            if (Session.busy) laborStage = 1
        } else {
            laborStage = 0
        }
    }

    fun stagger(start: Float, span: Float = 0.48f): Float =
        ((revealProgress - start) / span).coerceIn(0f, 1f)

    fun Modifier.staggerSlide(start: Float): Modifier {
        val f = stagger(start)
        return this.graphicsLayer {
            alpha = f
            translationY = (1f - f) * 18.dp.toPx()
        }
    }

    // Dynamic lockup sizing when keyboard is open or scrolled so layout breathes cleanly.
    val scrollFraction = (scrollState.value / 160f).coerceIn(0f, 1f)
    val targetTopPad by animateDpAsState(
        targetValue = if (imeVisible) 18.dp else headerTop,
        animationSpec = if (animationsOn) spring(dampingRatio = 0.85f, stiffness = 420f) else snap(),
        label = "lockupTop"
    )
    val imeScale by animateFloatAsState(
        targetValue = if (imeVisible) 0.78f else 1f,
        animationSpec = if (animationsOn) spring(dampingRatio = 0.82f, stiffness = 420f) else snap(),
        label = "lockupImeScale"
    )
    val dynamicGap by animateDpAsState(
        targetValue = if (imeVisible) 20.dp else 52.dp,
        animationSpec = if (animationsOn) spring(dampingRatio = 0.85f, stiffness = 420f) else snap(),
        label = "lockupGap"
    )
    val effectiveScale = (imeScale * (1f - scrollFraction * 0.16f)).coerceIn(0.64f, 1f)

    val headingStyle = TextStyle(
        fontFamily = LexendDecaFamily,
        fontWeight = FontWeight(500),
        fontSize = 36.sp,
        lineHeight = 42.sp,
        letterSpacing = (-0.025).em,
        color = c.ink
    )
    val subtitleStyle = TextStyle(
        fontFamily = LexendDecaFamily,
        fontWeight = FontWeight(400),
        fontSize = 15.sp,
        lineHeight = 22.sp,
        color = c.textMuted
    )
    val labelStyle = TextStyle(
        fontFamily = LexendDecaFamily,
        fontWeight = FontWeight(500),
        fontSize = 14.sp,
        lineHeight = 18.sp,
        color = c.ink
    )
    val inputStyle = TextStyle(
        fontFamily = LexendDecaFamily,
        fontWeight = FontWeight(400),
        fontSize = 15.5.sp,
        lineHeight = 20.sp,
        color = c.ink
    )
    val linkStyle = TextStyle(
        fontFamily = LexendDecaFamily,
        fontWeight = FontWeight(500),
        fontSize = 15.sp,
        lineHeight = 20.sp,
        color = c.accent
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .rubberBand()
            .verticalScroll(scrollState)
            .padding(horizontal = 24.dp)
    ) {
        Spacer(Modifier.height(targetTopPad))

        // Lockup lives inside the scrollable column once settled so it moves & shrinks with
        // the form and never overlaps "Sign in" or the inputs when the keyboard is open.
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .graphicsLayer {
                    scaleX = effectiveScale
                    scaleY = effectiveScale
                    alpha = if (showInlineLockup) (1f - scrollFraction * 0.25f) else 0f
                },
            contentAlignment = Alignment.Center
        ) {
            SumagoBrandLockup(
                sphereSize = 52.dp,
                wordmarkHeight = 24.dp,
                gap = 14.dp
            )
        }

        Spacer(Modifier.height(dynamicGap))

        Column(modifier = Modifier.staggerSlide(0.0f)) {
            Text(text = "Sign in", style = headingStyle)
            Spacer(Modifier.height(10.dp))
            Text(text = "Use your work e-mail to continue.", style = subtitleStyle)
        }

        Spacer(Modifier.height(if (imeVisible) 24.dp else 40.dp))

        // Horizontal error shake wraps the credential fields so wrong credentials give clear
        // visual rejection alongside the double-pulse haptic.
        Column(modifier = Modifier.errorShake(shakeTrigger)) {
            Column(modifier = Modifier.staggerSlide(0.10f)) {
                Text(text = "E-mail", style = labelStyle)
                Spacer(Modifier.height(10.dp))
                MockupSignInField(
                    value = email,
                    onValueChange = { email = it },
                    hint = "name@company.com",
                    textStyle = inputStyle,
                    keyboardType = KeyboardType.Email,
                    isError = error != null,
                    enabled = interactive && !busy && !signInSuccess
                )
            }

            Spacer(Modifier.height(22.dp))

            Column(modifier = Modifier.staggerSlide(0.20f)) {
                Text(text = "Password", style = labelStyle)
                Spacer(Modifier.height(10.dp))
                MockupSignInField(
                    value = password,
                    onValueChange = { password = it },
                    hint = "Password",
                    textStyle = inputStyle,
                    keyboardType = KeyboardType.Password,
                    obscured = !reveal,
                    isError = error != null,
                    enabled = interactive && !busy && !signInSuccess,
                    trailing = {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clickable(enabled = interactive && !busy) {
                                    SumagoHaptics.toggle(view, !reveal)
                                    reveal = !reveal
                                },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (reveal) AppIcons.EyeOff else AppIcons.Eye,
                                contentDescription = if (reveal) "Hide password" else "Show password",
                                tint = if (reveal) c.accent else c.textMuted,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                )
            }
        }

        if (error != null) {
            Spacer(Modifier.height(16.dp))
            Box(
                modifier = Modifier
                    .errorShake(shakeTrigger, amplitudeDp = 10f)
                    .growFromOrigin(origin = TransformOrigin(0.5f, 0f))
            ) {
                SumagoAlert(
                    variant = SumagoAlertVariant.Danger,
                    title = "Sign-in failed",
                    body = friendlyAuthError(error)
                )
            }
        }

        Spacer(Modifier.height(28.dp))

        val canSubmit = interactive && email.isNotBlank() && password.isNotBlank() && !busy && !signInSuccess
        val isMorphing = busy || signInSuccess
        val interactionSource = remember { MutableInteractionSource() }
        val disabledBg = if (c.isDark) c.accentSubtle else c.accent.copy(alpha = 0.55f)
        val disabledFg = if (c.isDark) c.textSecondary else c.onAccent.copy(alpha = 0.9f)
        val morphProgress by animateFloatAsState(
            targetValue = if (isMorphing && animationsOn) 1f else 0f,
            animationSpec = if (animationsOn) spring(dampingRatio = Motion.SETTLE_DAMPING, stiffness = Motion.SETTLE_STIFFNESS) else snap(),
            label = "signInMorph"
        )
        val btnBg by animateColorAsState(
            targetValue = when {
                signInSuccess -> c.successText
                busy -> c.accent
                canSubmit -> c.accent
                else -> disabledBg
            },
            animationSpec = if (animationsOn) tween(200) else snap(),
            label = "signInBg"
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .staggerSlide(0.32f),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            BoxWithConstraints(
                modifier = Modifier.fillMaxWidth(),
                contentAlignment = Alignment.Center
            ) {
                val btnHeight = 56.dp
                val morphedW = lerpDp(maxWidth, btnHeight, morphProgress)
                val morphedCorner = lerpDp(14.dp, btnHeight / 2f, morphProgress)

                Button(
                    onClick = {
                        if (!busy && !signInSuccess) {
                            SumagoHaptics.click(view)
                            scope.launch {
                                val ok = withContext(Dispatchers.IO) {
                                    Session.signIn(email, password)
                                }
                                if (ok) {
                                    signInSuccess = true
                                    SumagoHaptics.confirm(view)
                                    if (animationsOn) delay(360)
                                    onSignIn()
                                } else {
                                    shakeTrigger++
                                    SumagoHaptics.reject(view)
                                }
                            }
                        }
                    },
                    enabled = canSubmit,
                    interactionSource = interactionSource,
                    modifier = Modifier
                        .width(morphedW)
                        .height(btnHeight)
                        .squashPress(interactionSource),
                    shape = RoundedCornerShape(morphedCorner),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = btnBg,
                        contentColor = c.onAccent,
                        disabledContainerColor = btnBg,
                        disabledContentColor = if (isMorphing) c.onAccent else disabledFg
                    ),
                    elevation = ButtonDefaults.buttonElevation(0.dp, 0.dp),
                    contentPadding = PaddingValues(horizontal = if (isMorphing) 0.dp else 16.dp)
                ) {
                    AnimatedContent(
                        targetState = when {
                            signInSuccess -> 2
                            busy -> 1
                            else -> 0
                        },
                        transitionSpec = {
                            (fadeIn(tween(140)) + scaleIn(initialScale = 0.7f)) togetherWith
                                (fadeOut(tween(100)) + scaleOut(targetScale = 0.7f))
                        },
                        label = "signInContent"
                    ) { state ->
                        when (state) {
                            2 -> Icon(
                                imageVector = AppIcons.Check,
                                contentDescription = "Signed in",
                                tint = c.white,
                                modifier = Modifier.size(22.dp)
                            )
                            1 -> CircularProgressIndicator(
                                modifier = Modifier.size(20.dp),
                                color = c.onAccent,
                                strokeWidth = 2.dp
                            )
                            else -> Text(
                                text = "Sign in",
                                maxLines = 1,
                                style = TextStyle(
                                    fontFamily = LexendDecaFamily,
                                    fontWeight = FontWeight(500),
                                    fontSize = 16.sp,
                                    color = if (canSubmit) c.onAccent else disabledFg
                                )
                            )
                        }
                    }
                }
            }

            if (busy && !signInSuccess) {
                Spacer(Modifier.height(10.dp))
                AnimatedContent(
                    targetState = if (laborStage == 0) "Verifying credentials…" else "Syncing your profile…",
                    transitionSpec = { fadeIn(tween(200)) togetherWith fadeOut(tween(150)) },
                    label = "laborText"
                ) { msg ->
                    Text(
                        text = msg,
                        style = subtitleStyle.copy(fontSize = 12.5.sp)
                    )
                }
            }
        }

        Spacer(Modifier.height(10.dp))

        Box(
            modifier = Modifier
                .staggerSlide(0.42f)
                .sizeIn(minWidth = 48.dp, minHeight = 48.dp)
                .clickable(
                    enabled = interactive && !busy && !signInSuccess,
                    role = Role.Button,
                    onClick = {
                        SumagoHaptics.click(view)
                        onForgotPassword()
                    }
                ),
            contentAlignment = Alignment.CenterStart
        ) {
            Text(text = "Use verification code", style = linkStyle)
        }

        Spacer(Modifier.height(28.dp))
    }
}

private fun friendlyAuthError(raw: String): String = when {
    raw.contains("invalid_credentials", true) || raw.contains("Invalid login credentials", true) ->
        "Incorrect e-mail or password. Please try again."
    raw.contains("email_not_confirmed", true) ->
        "Please confirm your e-mail address before signing in."
    raw.contains("too_many_requests", true) || raw.contains("rate_limit", true) ->
        "Too many attempts. Wait a moment and try again."
    raw.contains("Unable to resolve host", true) ||
        raw.contains("timeout", true) ||
        raw.contains("Failed to connect", true) ||
        raw.contains("No address associated", true) ->
        "Can't reach Sumago right now. Check your internet connection."
    else -> "Could not sign in right now. Please try again."
}

@Composable
private fun MockupSignInField(
    value: String,
    onValueChange: (String) -> Unit,
    hint: String,
    textStyle: TextStyle,
    keyboardType: KeyboardType,
    obscured: Boolean = false,
    isError: Boolean = false,
    enabled: Boolean = true,
    trailing: (@Composable () -> Unit)? = null
) {
    val c = FieldWorkTheme.colors
    var focused by remember { mutableStateOf(false) }
    val fillColor = if (c.isDark) c.surfaceVariant else c.surface
    val borderColor by animateColorAsState(
        targetValue = when {
            isError && !focused -> c.error
            focused -> c.accent
            else -> c.controlBorder.copy(alpha = if (c.isDark) 0.72f else 0.85f)
        },
        animationSpec = tween(160),
        label = "fieldBorder"
    )

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .height(56.dp),
        shape = RoundedCornerShape(14.dp),
        color = fillColor,
        border = BorderStroke(if (focused || isError) 1.5.dp else 1.dp, borderColor)
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(start = 18.dp, end = if (trailing != null) 4.dp else 18.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier.weight(1f),
                contentAlignment = Alignment.CenterStart
            ) {
                if (value.isEmpty()) {
                    Text(
                        text = hint,
                        style = textStyle.copy(color = c.textFaint)
                    )
                }
                BasicTextField(
                    value = value,
                    onValueChange = onValueChange,
                    enabled = enabled,
                    singleLine = true,
                    textStyle = textStyle,
                    cursorBrush = SolidColor(c.accent),
                    visualTransformation = if (obscured) {
                        PasswordVisualTransformation()
                    } else {
                        VisualTransformation.None
                    },
                    keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
                    modifier = Modifier
                        .fillMaxWidth()
                        .onFocusChanged { focused = it.isFocused }
                )
            }
            if (trailing != null) {
                Spacer(Modifier.width(4.dp))
                trailing()
            }
        }
    }
}
