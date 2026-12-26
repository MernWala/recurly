import { useSignIn } from '@clerk/expo'
import { Link, router } from 'expo-router'
import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context'
import { styled } from 'nativewind'
import { colors } from '@/constants/theme'
import Feather from '@react-native-vector-icons/feather'

const SafeAreaView = styled(RNSafeAreaView)

export default function SignInScreen() {
  const { signIn, fetchStatus } = useSignIn()
  const [emailAddress, setEmailAddress] = useState('')
  const [password, setPassword] = useState('')
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const [code, setCode] = useState('')
  const [isVerifying, setIsVerifying] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const finalizeSignIn = async () => {
    const { error } = await signIn.finalize()
    if (error) {
      setErrorMessage(error.message)
      return
    }

    router.replace('/(tabs)')
  }

  const handleSignIn = async () => {
    setErrorMessage(null)
    if (!emailAddress.trim() || !password) {
      setErrorMessage('Enter your email address and password.')
      return
    }

    try {
      const { error } = await signIn.password({
        emailAddress: emailAddress.trim(),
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

      if (signIn.status === 'needs_second_factor' || signIn.status === 'needs_client_trust') {
        const supportsEmailCode = signIn.supportedSecondFactors?.some(
          (factor) => factor.strategy === 'email_code'
        )
        if (!supportsEmailCode) {
          setErrorMessage('This account requires a verification method not supported by this screen.')
          return
        }

        const { error: codeError } = await signIn.mfa.sendEmailCode()
        if (codeError) {
          setErrorMessage(codeError.message)
          return
        }

        setIsVerifying(true)
        return
      }

      setErrorMessage(`Sign-in could not be completed (${signIn.status}).`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Sign-in failed. Please try again.')
    }
  }

  const handleVerify = async () => {
    setErrorMessage(null)
    if (!code.trim()) {
      setErrorMessage('Enter the verification code sent to your email.')
      return
    }

    try {
      const { error } = await signIn.mfa.verifyEmailCode({ code: code.trim() })
      if (error) {
        setErrorMessage(error.message)
        return
      }

      if (signIn.status !== 'complete') {
        setErrorMessage(`Sign-in could not be completed (${signIn.status}).`)
        return
      }

      await finalizeSignIn()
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
            <Text className="auth-title">{isVerifying ? 'Check your email' : 'Welcome back'}</Text>
            <Text className="auth-subtitle">
              {isVerifying
                ? 'Enter the verification code we sent to your email.'
                : 'Sign in to keep all your subscriptions in one place.'}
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
                    <Text className="auth-label">
                      Username / Email
                      <Text className='text-red-600'>*</Text>
                    </Text>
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
                    <Text className="auth-label">
                      Password
                      <Text className='text-red-600'>*</Text>
                    </Text>
                    
                    <View style={{ position: 'relative' }}>
                      <TextInput
                        className="auth-input"
                        value={password}
                        placeholder="Enter your password"
                        placeholderTextColor={colors.mutedForeground}
                        onChangeText={setPassword}
                        secureTextEntry={!isPasswordVisible}
                        autoComplete="current-password"
                        style={{ paddingRight: 52 }}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
                        accessibilityState={{ selected: isPasswordVisible }}
                        hitSlop={10}
                        onPress={() => setIsPasswordVisible((visible) => !visible)}
                        style={{
                          position: 'absolute',
                          right: 16,
                          top: 0,
                          bottom: 0,
                          justifyContent: 'center',
                        }}
                      >
                        <Feather
                          name={isPasswordVisible ? 'eye-off' : 'eye'}
                          size={20}
                          color={colors.mutedForeground}
                        />
                      </Pressable>
                    </View>
                  </View>
                </>
              )}
              {errorMessage ? <Text className="auth-error">{errorMessage}</Text> : null}
              <Pressable
                accessibilityRole="button"
                onPress={isVerifying ? handleVerify : handleSignIn}
                disabled={fetchStatus === 'fetching'}
                className={`auth-button ${fetchStatus === 'fetching' ? 'auth-button-disabled' : ''}`}
              >
                <Text className="auth-button-text">
                  {fetchStatus === 'fetching' ? 'Please wait...' : isVerifying ? 'Verify email' : 'Sign in'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View className="auth-link-row">
            <Text className="auth-link-copy">New to Recurly?</Text>
            <Link href="/(auth)/sign-up">
              <Text className="auth-link">Create an account</Text>
            </Link>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
