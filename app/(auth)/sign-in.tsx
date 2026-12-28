import { useSignIn } from '@clerk/expo'
import Feather from '@react-native-vector-icons/feather'
import { Link, router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Platform, Pressable, Text, TextInput, View } from 'react-native'
import { colors } from '@/constants/theme'
import { AuthButton, AuthField, AuthScreen } from '@/components/auth/AuthScreen'

type SignInStep =
  | 'credentials'
  | 'identifier-code'
  | 'mfa-method'
  | 'mfa-code'
  | 'recovery-email'
  | 'recovery-code'
  | 'new-password'
type MfaMethod = 'email_code' | 'phone_code' | 'totp' | 'backup_code'
type SignInMethod = 'email_code' | 'username_password' | 'phone_code'
type FieldErrors = Partial<
  Record<'identifier' | 'password' | 'code' | 'resetEmail' | 'newPassword' | 'confirmPassword', string>
>

const mfaMethods: MfaMethod[] = ['email_code', 'phone_code', 'totp', 'backup_code']
const signInMethods: SignInMethod[] = ['email_code', 'username_password', 'phone_code']
const signInMethodLabels: Record<SignInMethod, string> = {
  email_code: 'Email code',
  username_password: 'Username',
  phone_code: 'Phone code',
}
const mfaMethodLabels: Record<MfaMethod, string> = {
  email_code: 'Email verification code',
  phone_code: 'Text message code',
  totp: 'Authenticator app',
  backup_code: 'Backup code',
}
const isMfaMethod = (strategy: string): strategy is MfaMethod =>
  mfaMethods.includes(strategy as MfaMethod)
const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const normalizePhoneNumber = (value: string) => value.trim().replace(/[\s().-]/g, '')
const isValidPhoneNumber = (value: string) => /^\+[1-9]\d{6,14}$/.test(value)

export default function SignInScreen() {
  const { signIn, fetchStatus } = useSignIn()
  const [step, setStep] = useState<SignInStep>('credentials')
  const [signInMethod, setSignInMethod] = useState<SignInMethod>('email_code')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [code, setCode] = useState('')
  const [mfaMethod, setMfaMethod] = useState<MfaMethod | null>(null)
  const [resetEmail, setResetEmail] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [isNewPasswordVisible, setIsNewPasswordVisible] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [resendCountdown, setResendCountdown] = useState(0)

  useEffect(() => {
    if (resendCountdown === 0) return
    const timer = setTimeout(() => {
      setResendCountdown((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => clearTimeout(timer)
  }, [resendCountdown])

  const finalizeSignIn = async () => {
    const { error } = await signIn.finalize({
      navigate: ({ session, decorateUrl }) => {
        if (session?.currentTask) {
          setErrorMessage(`Your account needs one more setup step (${session.currentTask.key}). Please contact support.`)
          return
        }

        const destination = decorateUrl('/(tabs)')
        if (Platform.OS === 'web' && destination.startsWith('http') && typeof window !== 'undefined') {
          window.location.assign(destination)
          return
        }
        router.replace('/(tabs)')
      },
    })
    if (error) setErrorMessage(error.message)
  }

  const handleIncompleteSignIn = () => {
    if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
      setStep('mfa-method')
      setErrorMessage(null)
      return
    }

    setErrorMessage(`Sign-in could not be completed (${signIn.status}). Please try again.`)
  }

  const handleSignIn = async () => {
    setErrorMessage(null)
    const nextErrors: FieldErrors = {}
    const normalizedIdentifier =
      signInMethod === 'phone_code' ? normalizePhoneNumber(identifier) : identifier.trim()

    if (!normalizedIdentifier) {
      nextErrors.identifier =
        signInMethod === 'email_code'
          ? 'Enter your email address.'
          : signInMethod === 'phone_code'
            ? 'Enter your phone number with its country code.'
            : 'Enter your username.'
    } else if (signInMethod === 'email_code' && !isValidEmail(normalizedIdentifier)) {
      nextErrors.identifier = 'Enter a valid email address.'
    } else if (signInMethod === 'phone_code' && !isValidPhoneNumber(normalizedIdentifier)) {
      nextErrors.identifier = 'Use an international number, such as +1 555 123 4567.'
    }
    if (signInMethod === 'username_password' && !password) {
      nextErrors.password = 'Enter your password.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      if (signInMethod === 'username_password') {
        const { error } = await signIn.password({
          identifier: normalizedIdentifier,
          password,
        })
        if (error) {
          setErrorMessage(error.message)
          return
        }

        if (signIn.status === 'complete') {
          await finalizeSignIn()
          return
        }

        handleIncompleteSignIn()
        return
      }

      const { error } =
        signInMethod === 'email_code'
          ? await signIn.emailCode.sendCode({ emailAddress: normalizedIdentifier })
          : await signIn.phoneCode.sendCode({ phoneNumber: normalizedIdentifier })
      if (error) {
        setErrorMessage(error.message)
        return
      }

      setCode('')
      setStep('identifier-code')
      setResendCountdown(30)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to continue. Please try again.')
    }
  }

  const resendIdentifierCode = async () => {
    setErrorMessage(null)
    try {
      const normalizedIdentifier =
        signInMethod === 'phone_code' ? normalizePhoneNumber(identifier) : identifier.trim()
      const { error } =
        signInMethod === 'email_code'
          ? await signIn.emailCode.sendCode({ emailAddress: normalizedIdentifier })
          : await signIn.phoneCode.sendCode({ phoneNumber: normalizedIdentifier })
      if (error) {
        setErrorMessage(error.message)
        return
      }
      setResendCountdown(30)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to send another code.')
    }
  }

  const verifyIdentifierCode = async () => {
    setErrorMessage(null)
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      setFieldErrors({ code: 'Enter the verification code we sent you.' })
      return
    }
    setFieldErrors({})

    try {
      const { error } =
        signInMethod === 'email_code'
          ? await signIn.emailCode.verifyCode({ code: trimmedCode })
          : await signIn.phoneCode.verifyCode({ code: trimmedCode })
      if (error) {
        setFieldErrors({ code: error.message })
        return
      }

      if (signIn.status === 'complete') {
        await finalizeSignIn()
        return
      }

      handleIncompleteSignIn()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.')
    }
  }

  const selectMfaMethod = async (method: MfaMethod) => {
    setErrorMessage(null)
    setFieldErrors({})
    setCode('')
    setMfaMethod(method)

    if (method === 'email_code' || method === 'phone_code') {
      try {
        const result =
          method === 'email_code'
            ? await signIn.mfa.sendEmailCode()
            : await signIn.mfa.sendPhoneCode()
        if (result.error) {
          setErrorMessage(result.error.message)
          return
        }
        setResendCountdown(30)
      } catch (error) {
        setErrorMessage(error instanceof Error ? error.message : 'Unable to send a verification code.')
        return
      }
    }

    setStep('mfa-code')
  }

  const resendMfaCode = async () => {
    if (mfaMethod !== 'email_code' && mfaMethod !== 'phone_code') return
    setErrorMessage(null)
    try {
      const result =
        mfaMethod === 'email_code'
          ? await signIn.mfa.sendEmailCode()
          : await signIn.mfa.sendPhoneCode()
      if (result.error) {
        setErrorMessage(result.error.message)
        return
      }
      setResendCountdown(30)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to send a verification code.')
    }
  }

  const handleMfaVerification = async () => {
    setErrorMessage(null)
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      setFieldErrors({ code: 'Enter your verification code.' })
      return
    }
    if (!mfaMethod) {
      setErrorMessage('Choose a verification method to continue.')
      return
    }
    setFieldErrors({})

    try {
      let error: { message: string } | null = null
      switch (mfaMethod) {
        case 'email_code':
          error = (await signIn.mfa.verifyEmailCode({ code: trimmedCode })).error
          break
        case 'phone_code':
          error = (await signIn.mfa.verifyPhoneCode({ code: trimmedCode })).error
          break
        case 'totp':
          error = (await signIn.mfa.verifyTOTP({ code: trimmedCode })).error
          break
        case 'backup_code':
          error = (await signIn.mfa.verifyBackupCode({ code: trimmedCode })).error
          break
      }

      if (error) {
        setFieldErrors({ code: error.message })
        return
      }

      if (signIn.status === 'complete') {
        await finalizeSignIn()
        return
      }

      handleIncompleteSignIn()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.')
    }
  }

  const beginRecovery = () => {
    setResetEmail(identifier.includes('@') ? identifier.trim() : '')
    setCode('')
    setErrorMessage(null)
    setFieldErrors({})
    setResendCountdown(0)
    setStep('recovery-email')
  }

  const sendRecoveryCode = async () => {
    setErrorMessage(null)
    const normalizedEmail = resetEmail.trim()
    if (!isValidEmail(normalizedEmail)) {
      setFieldErrors({ resetEmail: 'Enter a valid email address.' })
      return
    }
    setFieldErrors({})

    try {
      const { error: createError } = await signIn.create({ identifier: normalizedEmail })
      if (createError) {
        setErrorMessage(createError.message)
        return
      }

      const { error } = await signIn.resetPasswordEmailCode.sendCode()
      if (error) {
        setErrorMessage(error.message)
        return
      }

      setStep('recovery-code')
      setResendCountdown(30)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to send a reset code.')
    }
  }

  const verifyRecoveryCode = async () => {
    setErrorMessage(null)
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      setFieldErrors({ code: 'Enter the reset code sent to your email.' })
      return
    }
    setFieldErrors({})

    try {
      const { error } = await signIn.resetPasswordEmailCode.verifyCode({ code: trimmedCode })
      if (error) {
        setFieldErrors({ code: error.message })
        return
      }

      if (signIn.status === 'needs_new_password') {
        setStep('new-password')
        return
      }

      setErrorMessage(`Password reset could not continue (${signIn.status}). Please try again.`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Code verification failed.')
    }
  }

  const submitNewPassword = async () => {
    setErrorMessage(null)
    const nextErrors: FieldErrors = {}
    if (!newPassword) nextErrors.newPassword = 'Enter a new password.'
    else if (newPassword.length < 15) nextErrors.newPassword = 'Use at least 15 characters.'
    if (!confirmNewPassword) nextErrors.confirmPassword = 'Confirm your new password.'
    else if (newPassword !== confirmNewPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }
    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const { error } = await signIn.resetPasswordEmailCode.submitPassword({
        password: newPassword,
        signOutOfOtherSessions: true,
      })
      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (signIn.status === 'complete') {
        await finalizeSignIn()
        return
      }

      handleIncompleteSignIn()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to update your password.')
    }
  }

  const returnToCredentials = async () => {
    await signIn.reset()
    setStep('credentials')
    setPassword('')
    setCode('')
    setNewPassword('')
    setConfirmNewPassword('')
    setMfaMethod(null)
    setErrorMessage(null)
    setFieldErrors({})
    setResendCountdown(0)
  }

  const availableMfaMethods = [
    ...new Set(
      signIn.supportedSecondFactors
        .map(({ strategy }) => strategy)
        .filter(isMfaMethod),
    ),
  ]
  const hasUnsupportedPasskeyFactor = signIn.supportedSecondFactors.some(
    ({ strategy }) => strategy === 'passkey',
  )

  const titleByStep: Record<SignInStep, string> = {
    credentials: 'Welcome back',
    'identifier-code': signInMethod === 'phone_code' ? 'Check your phone' : 'Check your email',
    'mfa-method': 'Verify it’s you',
    'mfa-code': mfaMethod ? mfaMethodLabels[mfaMethod] : 'Verify it’s you',
    'recovery-email': 'Reset your password',
    'recovery-code': 'Check your email',
    'new-password': 'Choose a new password',
  }
  const subtitleByStep: Record<SignInStep, string> = {
    credentials: 'Sign in to keep all your subscriptions in one place.',
    'identifier-code':
      signInMethod === 'phone_code'
        ? `Enter the text message code we sent to ${normalizePhoneNumber(identifier)}.`
        : `Enter the code we sent to ${identifier.trim()}.`,
    'mfa-method': 'Choose a secure way to confirm your identity.',
    'mfa-code': mfaMethod === 'totp'
      ? 'Open your authenticator app and enter the current code.'
      : mfaMethod === 'backup_code'
        ? 'Enter one of the backup codes saved when you set up verification.'
        : 'Enter the code we sent to your verified contact method.',
    'recovery-email': 'We’ll send a one-time code to the email on your account.',
    'recovery-code': `If an account matches ${resetEmail.trim()}, a reset code is on its way.`,
    'new-password': 'Choose a new password you haven’t used before.',
  }

  let footer = (
    <>
      <Text className="auth-link-copy">New to Recurly?</Text>
      <Link href="/(auth)/sign-up">
        <Text className="auth-link">Create an account</Text>
      </Link>
    </>
  )
  if (step !== 'credentials') {
    footer = (
      <Pressable
        accessibilityRole="button"
        onPress={returnToCredentials}
        className="auth-link"
      >
        <Text> Back to sign in </Text>
      </Pressable>
    )
  }

  return (
    <AuthScreen title={titleByStep[step]} subtitle={subtitleByStep[step]} footer={footer}>
      <View className="auth-form">
        {step === 'credentials' ? (
          <>
            <View className="auth-method-row">
              {signInMethods.map((method) => (
                <Pressable
                  key={method}
                  accessibilityRole="button"
                  accessibilityState={{ selected: signInMethod === method }}
                  onPress={() => {
                    setSignInMethod(method)
                    setIdentifier('')
                    setPassword('')
                    setErrorMessage(null)
                    setFieldErrors({})
                  }}
                  className={`auth-method-option ${signInMethod === method ? 'auth-method-option-selected' : ''}`}
                >
                  <Text
                    className={`auth-method-option-text ${signInMethod === method ? 'auth-method-option-text-selected' : ''}`}
                  >
                    {signInMethodLabels[method]}
                  </Text>
                </Pressable>
              ))}
            </View>
            <AuthField
              label={
                signInMethod === 'email_code'
                  ? 'Email address'
                  : signInMethod === 'phone_code'
                    ? 'Phone number'
                    : 'Username'
              }
              required
              error={fieldErrors.identifier}
            >
              <TextInput
                className="auth-input"
                accessibilityLabel={
                  signInMethod === 'email_code'
                    ? 'Email address'
                    : signInMethod === 'phone_code'
                      ? 'Phone number with country code'
                      : 'Username'
                }
                autoCapitalize="none"
                autoComplete={
                  signInMethod === 'email_code'
                    ? 'email'
                    : signInMethod === 'phone_code'
                      ? 'tel'
                      : 'username'
                }
                textContentType={
                  signInMethod === 'email_code'
                    ? 'emailAddress'
                    : signInMethod === 'phone_code'
                      ? 'telephoneNumber'
                      : 'username'
                }
                value={identifier}
                placeholder={
                  signInMethod === 'email_code'
                    ? 'you@example.com'
                    : signInMethod === 'phone_code'
                      ? '+1 555 123 4567'
                      : 'Your username'
                }
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setIdentifier}
                keyboardType={
                  signInMethod === 'email_code'
                    ? 'email-address'
                    : signInMethod === 'phone_code'
                      ? 'phone-pad'
                      : 'default'
                }
                returnKeyType={signInMethod === 'username_password' ? 'next' : 'send'}
                onSubmitEditing={handleSignIn}
              />
            </AuthField>
            {signInMethod === 'email_code' ? (
              <Text className="auth-helper">We’ll email you a one-time sign-in code.</Text>
            ) : signInMethod === 'phone_code' ? (
              <Text className="auth-helper">We’ll text you a one-time sign-in code.</Text>
            ) : (
              <AuthField label="Password" required error={fieldErrors.password}>
                <View className="relative justify-center">
                  <TextInput
                    className="auth-input pr-12"
                    accessibilityLabel="Password"
                    value={password}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.mutedForeground}
                    onChangeText={setPassword}
                    secureTextEntry={!isPasswordVisible}
                    autoComplete="current-password"
                    textContentType="password"
                    returnKeyType="done"
                    onSubmitEditing={handleSignIn}
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                    accessibilityState={{ selected: isPasswordVisible }}
                    hitSlop={10}
                    onPress={() => setIsPasswordVisible((visible) => !visible)}
                    className="absolute right-4 h-full items-center justify-center"
                  >
                    <Feather
                      name={isPasswordVisible ? 'eye-off' : 'eye'}
                      size={20}
                      color={colors.mutedForeground}
                    />
                  </Pressable>
                </View>
              </AuthField>
            )}
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            {signInMethod === 'username_password' ? (
              <Pressable
                accessibilityRole="button"
                onPress={beginRecovery}
                className="self-end py-1"
              >
                <Text className="auth-link">Forgot password?</Text>
              </Pressable>
            ) : null}
            <AuthButton
              label={signInMethod === 'username_password' ? 'Sign in' : 'Send sign-in code'}
              loading={fetchStatus === 'fetching'}
              onPress={handleSignIn}
            />
          </>
        ) : null}

        {step === 'identifier-code' ? (
          <>
            <AuthField
              label={signInMethod === 'phone_code' ? 'Text message code' : 'Email sign-in code'}
              required
              error={fieldErrors.code}
            >
              <TextInput
                className="auth-input"
                accessibilityLabel={signInMethod === 'phone_code' ? 'Text message code' : 'Email sign-in code'}
                value={code}
                placeholder="Enter the code"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                returnKeyType="done"
                onSubmitEditing={verifyIdentifierCode}
              />
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={fetchStatus === 'fetching' || resendCountdown > 0}
              onPress={resendIdentifierCode}
              className="auth-secondary-button"
            >
              <Text className="auth-secondary-button-text">
                {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend code'}
              </Text>
            </Pressable>
            <AuthButton
              label="Verify and continue"
              loading={fetchStatus === 'fetching'}
              onPress={verifyIdentifierCode}
            />
          </>
        ) : null}

        {step === 'mfa-method' ? (
          <>
            {availableMfaMethods.map((method) => (
              <Pressable
                key={method}
                accessibilityRole="button"
                disabled={fetchStatus === 'fetching'}
                onPress={() => selectMfaMethod(method)}
                className="auth-secondary-button"
              >
                <Text className="auth-secondary-button-text">{mfaMethodLabels[method]}</Text>
              </Pressable>
            ))}
            {hasUnsupportedPasskeyFactor ? (
              <Text className="auth-helper">
                Passkeys are enabled for this account, but this app build doesn’t support them yet.
                Choose another available method.
              </Text>
            ) : null}
            {availableMfaMethods.length === 0 && !hasUnsupportedPasskeyFactor ? (
              <Text className="auth-helper">
                No supported verification method is available. Contact support to regain access.
              </Text>
            ) : null}
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
          </>
        ) : null}

        {step === 'mfa-code' ? (
          <>
            <AuthField label={mfaMethod === 'backup_code' ? 'Backup code' : 'Verification code'} required error={fieldErrors.code}>
              <TextInput
                className="auth-input"
                accessibilityLabel={mfaMethod === 'backup_code' ? 'Backup code' : 'Verification code'}
                value={code}
                placeholder={mfaMethod === 'backup_code' ? 'Enter a backup code' : 'Enter your code'}
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setCode}
                keyboardType={mfaMethod === 'backup_code' ? 'default' : 'number-pad'}
                autoCapitalize={mfaMethod === 'backup_code' ? 'characters' : 'none'}
                autoComplete="one-time-code"
                returnKeyType="done"
                onSubmitEditing={handleMfaVerification}
              />
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            {(mfaMethod === 'email_code' || mfaMethod === 'phone_code') ? (
              <Pressable
                accessibilityRole="button"
                disabled={fetchStatus === 'fetching' || resendCountdown > 0}
                onPress={resendMfaCode}
                className="auth-secondary-button"
              >
                <Text className="auth-secondary-button-text">
                  {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend code'}
                </Text>
              </Pressable>
            ) : null}
            <AuthButton label="Verify and continue" loading={fetchStatus === 'fetching'} onPress={handleMfaVerification} />
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setErrorMessage(null)
                setFieldErrors({})
                setCode('')
                setStep('mfa-method')
              }}
              className="self-center py-2"
            >
              <Text className="auth-link">Use a different method</Text>
            </Pressable>
          </>
        ) : null}

        {step === 'recovery-email' ? (
          <>
            <AuthField label="Email address" required error={fieldErrors.resetEmail}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Account email address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                value={resetEmail}
                placeholder="you@example.com"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setResetEmail}
                keyboardType="email-address"
                returnKeyType="send"
                onSubmitEditing={sendRecoveryCode}
              />
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            <AuthButton label="Send reset code" loading={fetchStatus === 'fetching'} onPress={sendRecoveryCode} />
          </>
        ) : null}

        {step === 'recovery-code' ? (
          <>
            <AuthField label="Reset code" required error={fieldErrors.code}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Password reset code"
                value={code}
                placeholder="Enter the code"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                returnKeyType="done"
                onSubmitEditing={verifyRecoveryCode}
              />
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={fetchStatus === 'fetching' || resendCountdown > 0}
              onPress={async () => {
                setErrorMessage(null)
                const { error } = await signIn.resetPasswordEmailCode.sendCode()
                if (error) {
                  setErrorMessage(error.message)
                  return
                }
                setResendCountdown(30)
              }}
              className="auth-secondary-button"
            >
              <Text className="auth-secondary-button-text">
                {resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend code'}
              </Text>
            </Pressable>
            <AuthButton label="Verify code" loading={fetchStatus === 'fetching'} onPress={verifyRecoveryCode} />
          </>
        ) : null}

        {step === 'new-password' ? (
          <>
            <AuthField label="New password" required error={fieldErrors.newPassword}>
              <View className="relative justify-center">
                <TextInput
                  className="auth-input pr-12"
                  accessibilityLabel="New password"
                  value={newPassword}
                  placeholder="Choose a new password"
                  placeholderTextColor={colors.mutedForeground}
                  onChangeText={setNewPassword}
                  secureTextEntry={!isNewPasswordVisible}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isNewPasswordVisible ? 'Hide new password' : 'Show new password'}
                  accessibilityState={{ selected: isNewPasswordVisible }}
                  hitSlop={10}
                  onPress={() => setIsNewPasswordVisible((visible) => !visible)}
                  className="absolute right-4 h-full items-center justify-center"
                >
                  <Feather
                    name={isNewPasswordVisible ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.mutedForeground}
                  />
                </Pressable>
              </View>
              <Text className="auth-helper">Use at least 15 characters.</Text>
            </AuthField>
            <AuthField label="Confirm new password" required error={fieldErrors.confirmPassword}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Confirm new password"
                value={confirmNewPassword}
                placeholder="Enter it again"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setConfirmNewPassword}
                secureTextEntry={!isNewPasswordVisible}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                onSubmitEditing={submitNewPassword}
              />
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            <AuthButton label="Update password" loading={fetchStatus === 'fetching'} onPress={submitNewPassword} />
          </>
        ) : null}
      </View>
    </AuthScreen>
  )
}
