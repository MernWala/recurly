import { useSignUp } from '@clerk/expo'
import Feather from '@react-native-vector-icons/feather'
import { Link, router } from 'expo-router'
import { useEffect, useState } from 'react'
import { Platform, Pressable, Text, TextInput, View } from 'react-native'
import { colors } from '@/constants/theme'
import { AuthButton, AuthField, AuthScreen } from '@/components/auth/AuthScreen'

type SignUpStep = 'details' | 'verification'
type VerificationTarget = 'email_address' | 'phone_number'
type FieldErrors = Partial<
  Record<'username' | 'emailAddress' | 'phoneNumber' | 'password' | 'confirmPassword' | 'code', string>
>

const isValidEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const normalizePhoneNumber = (value: string) => value.trim().replace(/[\s().-]/g, '')
const isValidPhoneNumber = (value: string) => /^\+[1-9]\d{6,14}$/.test(value)

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp()
  const [step, setStep] = useState<SignUpStep>('details')
  const [emailAddress, setEmailAddress] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [code, setCode] = useState('')
  const [verificationTarget, setVerificationTarget] = useState<VerificationTarget>('email_address')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false)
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

  const finalizeSignUp = async () => {
    const { error } = await signUp.finalize({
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

  const sendVerificationCode = async (target: VerificationTarget) => {
    setErrorMessage(null)
    setVerificationTarget(target)
    const { error } =
      target === 'email_address'
        ? await signUp.verifications.sendEmailCode()
        : await signUp.verifications.sendPhoneCode()
    if (error) {
      setErrorMessage(error.message)
      return false
    }

    setResendCountdown(30)
    return true
  }

  const nextVerificationTarget = (): VerificationTarget | null => {
    if (signUp.unverifiedFields.includes('email_address')) return 'email_address'
    if (signUp.unverifiedFields.includes('phone_number')) return 'phone_number'
    return null
  }

  const handleSignUp = async () => {
    setErrorMessage(null)
    const nextErrors: FieldErrors = {}
    const normalizedEmail = emailAddress.trim()
    const normalizedPhone = normalizePhoneNumber(phoneNumber)
    const normalizedUsername = username.trim()

    if (!normalizedUsername) nextErrors.username = 'Choose a username.'
    else if (normalizedUsername.length < 4) nextErrors.username = 'Use at least 4 characters.'
    else if (normalizedUsername.length > 64) nextErrors.username = 'Use no more than 64 characters.'
    else if (/^\d+$/.test(normalizedUsername)) nextErrors.username = 'Your username cannot contain only numbers.'
    if (!normalizedEmail) nextErrors.emailAddress = 'Enter your email address.'
    else if (!isValidEmail(normalizedEmail)) nextErrors.emailAddress = 'Enter a valid email address.'
    if (!normalizedPhone) nextErrors.phoneNumber = 'Enter your phone number with its country code.'
    else if (!isValidPhoneNumber(normalizedPhone)) {
      nextErrors.phoneNumber = 'Use an international number, such as +1 555 123 4567.'
    }
    if (!password) nextErrors.password = 'Create a password.'
    else if (password.length < 15) nextErrors.password = 'Use at least 15 characters.'
    if (!confirmPassword) nextErrors.confirmPassword = 'Confirm your password.'
    else if (password !== confirmPassword) nextErrors.confirmPassword = 'Passwords do not match.'

    setFieldErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    try {
      const { error } = await signUp.password({
        emailAddress: normalizedEmail,
        phoneNumber: normalizedPhone,
        username: normalizedUsername,
        password,
      })
      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (signUp.status === 'complete') {
        await finalizeSignUp()
        return
      }

      const target = nextVerificationTarget()
      if (!target) {
        const missingFields = signUp.missingFields
          .map((field) => field.replace(/_/g, ' '))
          .join(', ')
        setErrorMessage(
          missingFields
            ? `We still need: ${missingFields}. Check your account details and try again.`
            : 'We could not complete your account yet. Please try again.',
        )
        return
      }

      if (await sendVerificationCode(target)) {
        setStep('verification')
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Sign-up failed. Please try again.')
    }
  }

  const handleVerify = async () => {
    setErrorMessage(null)
    const trimmedCode = code.trim()
    if (!trimmedCode) {
      setFieldErrors({ code: 'Enter the verification code sent to your email.' })
      return
    }
    setFieldErrors({})

    try {
      const { error } =
        verificationTarget === 'email_address'
          ? await signUp.verifications.verifyEmailCode({ code: trimmedCode })
          : await signUp.verifications.verifyPhoneCode({ code: trimmedCode })
      if (error) {
        setFieldErrors({ code: error.message })
        return
      }

      if (signUp.status !== 'complete') {
        const nextTarget = nextVerificationTarget()
        if (nextTarget && nextTarget !== verificationTarget) {
          setCode('')
          await sendVerificationCode(nextTarget)
          return
        }

        const missingFields = signUp.missingFields
          .map((field) => field.replace(/_/g, ' '))
          .join(', ')
        setErrorMessage(
          missingFields
            ? `We still need: ${missingFields}. Please return and check your details.`
            : `Your ${verificationTarget === 'email_address' ? 'email' : 'phone'} is verified, but your account is not ready yet. Please try again.`,
        )
        return
      }

      await finalizeSignUp()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.')
    }
  }

  const returnToDetails = async () => {
    await signUp.reset()
    setStep('details')
    setVerificationTarget('email_address')
    setCode('')
    setErrorMessage(null)
    setFieldErrors({})
    setResendCountdown(0)
  }

  const targetLabel = verificationTarget === 'email_address' ? 'email' : 'phone number'
  const title = step === 'verification' ? `Verify your ${targetLabel}` : 'Create your account'
  const subtitle =
    step === 'verification'
      ? verificationTarget === 'email_address'
        ? `Enter the code we sent to ${emailAddress.trim()}.`
        : `Enter the text message code we sent to ${normalizePhoneNumber(phoneNumber)}.`
      : 'Keep your subscriptions organized, all in one place.'

  return (
    <AuthScreen
      title={title}
      subtitle={subtitle}
      footer={
        step === 'verification' ? (
          <Pressable
            accessibilityRole="button"
            onPress={returnToDetails}
            className="auth-link"
          >
            Change email or account details
          </Pressable>
        ) : (
          <>
            <Text className="auth-link-copy">Already have an account?</Text>
            <Link href="/(auth)/sign-in">
              <Text className="auth-link">Sign in</Text>
            </Link>
          </>
        )
      }
    >
      <View className="auth-form">
        {step === 'verification' ? (
          <>
            <AuthField
              label={verificationTarget === 'email_address' ? 'Email verification code' : 'Text message code'}
              required
              error={fieldErrors.code}
            >
              <TextInput
                className="auth-input"
                accessibilityLabel={verificationTarget === 'email_address' ? 'Email verification code' : 'Text message code'}
                value={code}
                placeholder="Enter the code"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setCode}
                keyboardType="number-pad"
                autoComplete="one-time-code"
                returnKeyType="done"
                onSubmitEditing={handleVerify}
              />
            </AuthField>
            <Text className="auth-helper">
              The code can take a moment to arrive. Check your spam folder if you don&apos;t see it.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={fetchStatus === 'fetching' || resendCountdown > 0}
              onPress={() => sendVerificationCode(verificationTarget)}
              className="auth-secondary-button"
            >
              <Text className="auth-secondary-button-text">
                {resendCountdown > 0
                  ? `Resend code in ${resendCountdown}s`
                  : verificationTarget === 'email_address'
                    ? 'Resend email code'
                    : 'Resend text message'}
              </Text>
            </Pressable>
            <AuthButton
              label={`Verify ${verificationTarget === 'email_address' ? 'email' : 'phone'}`}
              loading={fetchStatus === 'fetching'}
              onPress={handleVerify}
            />
          </>
        ) : (
          <>
            <AuthField label="Username" required error={fieldErrors.username}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Username"
                autoCapitalize="none"
                autoComplete="username"
                value={username}
                placeholder="Choose a username"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setUsername}
                returnKeyType="next"
              />
            </AuthField>
            <AuthField label="Email address" required error={fieldErrors.emailAddress}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Email address"
                autoCapitalize="none"
                autoComplete="email"
                value={emailAddress}
                placeholder="you@example.com"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setEmailAddress}
                keyboardType="email-address"
                textContentType="emailAddress"
                returnKeyType="next"
              />
            </AuthField>
            <AuthField label="Phone number" required error={fieldErrors.phoneNumber}>
              <TextInput
                className="auth-input"
                accessibilityLabel="Phone number with country code"
                autoComplete="tel"
                value={phoneNumber}
                placeholder="+1 555 123 4567"
                placeholderTextColor={colors.mutedForeground}
                onChangeText={setPhoneNumber}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                returnKeyType="next"
              />
            </AuthField>
            <AuthField label="Password" required error={fieldErrors.password}>
              <View className="relative justify-center">
                <TextInput
                  className="auth-input pr-12"
                  accessibilityLabel="Password"
                  value={password}
                  placeholder="Create a password"
                  placeholderTextColor={colors.mutedForeground}
                  onChangeText={setPassword}
                  secureTextEntry={!isPasswordVisible}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="next"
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
              <Text className="auth-helper">Use at least 15 characters.</Text>
            </AuthField>
            <AuthField label="Confirm password" required error={fieldErrors.confirmPassword}>
              <View className="relative justify-center">
                <TextInput
                  className="auth-input pr-12"
                  accessibilityLabel="Confirm password"
                  value={confirmPassword}
                  placeholder="Enter your password again"
                  placeholderTextColor={colors.mutedForeground}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!isConfirmationVisible}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={handleSignUp}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isConfirmationVisible ? 'Hide confirmation password' : 'Show confirmation password'}
                  accessibilityState={{ selected: isConfirmationVisible }}
                  hitSlop={10}
                  onPress={() => setIsConfirmationVisible((visible) => !visible)}
                  className="absolute right-4 h-full items-center justify-center"
                >
                  <Feather
                    name={isConfirmationVisible ? 'eye-off' : 'eye'}
                    size={20}
                    color={colors.mutedForeground}
                  />
                </Pressable>
              </View>
            </AuthField>
            {errorMessage ? <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text> : null}
            <AuthButton
              label="Create account"
              loading={fetchStatus === 'fetching'}
              onPress={handleSignUp}
            />
          </>
        )}
        {errorMessage && step === 'verification' ? (
          <Text accessibilityRole="alert" className="auth-error">{errorMessage}</Text>
        ) : null}
        <View nativeID="clerk-captcha" />
      </View>
    </AuthScreen>
  )
}
