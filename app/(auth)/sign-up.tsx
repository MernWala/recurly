import { useSignUp } from '@clerk/expo'
import { Link, router } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context'
import { styled } from 'nativewind'
import { colors } from '@/constants/theme'

const SafeAreaView = styled(RNSafeAreaView)

export default function SignUpScreen() {
  const { signUp, fetchStatus } = useSignUp()
  const [emailAddress, setEmailAddress] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const finalizeSignUp = async () => {
    const { error } = await signUp.finalize()
    if (error) {
      setErrorMessage(error.message)
      return
    }

    router.replace('/(tabs)')
  }

  const handleSignUp = async () => {
    setErrorMessage(null)
    if (!emailAddress.trim() || !username.trim() || !password) {
      setErrorMessage('Enter your email address, username, and password.')
      return
    }

    try {
      const { error } = await signUp.password({
        emailAddress: emailAddress.trim(),
        username: username.trim(),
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

      if (!signUp.unverifiedFields.includes('email_address')) {
        setErrorMessage(`Additional information is required: ${signUp.missingFields.join(', ')}`)
        return
      }

      const { error: verificationError } = await signUp.verifications.sendEmailCode()
      if (verificationError) {
        setErrorMessage(verificationError.message)
        return
      }

      setIsVerifying(true)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Sign-up failed. Please try again.')
    }
  }

  const handleVerify = async () => {
    setErrorMessage(null)
    if (!code.trim()) {
      setErrorMessage('Enter the verification code sent to your email.')
      return
    }

    try {
      const { error } = await signUp.verifications.verifyEmailCode({ code: code.trim() })
      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (signUp.status !== 'complete') {
        setErrorMessage(`Additional information is required: ${signUp.missingFields.join(', ')}`)
        return
      }

      await finalizeSignUp()
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Verification failed. Please try again.')
    }
  }

  return (
    <SafeAreaView className="auth-safe-area">
      <ScrollView
        className="auth-scroll"
        contentContainerClassName="auth-content"
        keyboardShouldPersistTaps="handled"
      >
        <View className='flex-1 justify-center'>
          <View className="auth-brand-block">
            <Text className="auth-title">{isVerifying ? 'Check your email' : 'Get started'}</Text>
            <Text className="auth-subtitle">
              {isVerifying
                ? 'Enter the verification code we sent to your email.'
                : 'Create your account and take control of your subscriptions.'}
            </Text>
          </View>

          <View className="auth-card">
            <View className="auth-form">
              {isVerifying ? (
                <View className="auth-field">
                  <Text className="auth-label">Verification code</Text>
                  <TextInput
                    className="auth-input"
                    value={code}
                    placeholder="Enter code"
                    placeholderTextColor={colors.mutedForeground}
                    onChangeText={setCode}
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                  />
                </View>
              ) : (
                <>
                  <View className="auth-field">
                    <Text className="auth-label">Username</Text>
                    <TextInput
                      className="auth-input"
                      autoCapitalize="none"
                      autoComplete="username"
                      value={username}
                      placeholder="Choose a username"
                      placeholderTextColor={colors.mutedForeground}
                      onChangeText={setUsername}
                    />
                  </View>
                  <View className="auth-field">
                    <Text className="auth-label">Email address</Text>
                    <TextInput
                      className="auth-input"
                      autoCapitalize="none"
                      autoComplete="email"
                      value={emailAddress}
                      placeholder="you@example.com"
                      placeholderTextColor={colors.mutedForeground}
                      onChangeText={setEmailAddress}
                      keyboardType="email-address"
                    />
                  </View>
                  <View className="auth-field">
                    <Text className="auth-label">Password</Text>
                    <TextInput
                      className="auth-input"
                      value={password}
                      placeholder="Create a password"
                      placeholderTextColor={colors.mutedForeground}
                      onChangeText={setPassword}
                      secureTextEntry
                      autoComplete="new-password"
                    />
                  </View>
                </>
              )}
              {errorMessage ? <Text className="auth-error">{errorMessage}</Text> : null}
              <Pressable
                accessibilityRole="button"
                onPress={isVerifying ? handleVerify : handleSignUp}
                disabled={fetchStatus === 'fetching'}
                className={`auth-button ${fetchStatus === 'fetching' ? 'auth-button-disabled' : ''}`}
              >
                <Text className="auth-button-text">
                  {fetchStatus === 'fetching' ? 'Please wait...' : isVerifying ? 'Verify email' : 'Create account'}
                </Text>
              </Pressable>
              <View nativeID="clerk-captcha" />
            </View>
          </View>

          <View className="auth-link-row">
            <Text className="auth-link-copy">Already have an account?</Text>
            <Link href="/(auth)/sign-in">
              <Text className="auth-link">Sign in</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
