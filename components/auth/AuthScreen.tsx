import { ReactNode } from 'react'
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from 'react-native-safe-area-context'
import { styled } from 'nativewind'
import { colors } from '@/constants/theme'

const SafeAreaView = styled(RNSafeAreaView)

type AuthScreenProps = {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

type AuthFieldProps = {
  label: string
  required?: boolean
  error?: string
  children: ReactNode
}

type AuthButtonProps = {
  label: string
  loading: boolean
  onPress: () => void
  disabled?: boolean
}

export function AuthScreen({ title, subtitle, children, footer }: AuthScreenProps) {
  return (
    <SafeAreaView className="auth-safe-area">
      <ScrollView
        className="auth-scroll"
        contentContainerClassName="auth-content"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <View className="flex-1 justify-center">
          <View className="auth-brand-block">
            <View className="auth-logo-wrap">
              <View className="auth-logo-mark">
                <Text className="auth-logo-mark-text">R</Text>
              </View>
              <View>
                <Text className="auth-wordmark">Recurly</Text>
                <Text className="auth-wordmark-sub">Subscriptions</Text>
              </View>
            </View>
            <Text className="auth-title">{title}</Text>
            <Text className="auth-subtitle">{subtitle}</Text>
          </View>

          <View className="auth-card">{children}</View>
          <View className="auth-link-row">{footer}</View>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

export function AuthField({ label, required = false, error, children }: AuthFieldProps) {
  return (
    <View className="auth-field">
      <Text className="auth-label">
        {label}
        {required ? <Text className="text-destructive"> *</Text> : null}
      </Text>
      {children}
      {error ? <Text className="auth-error">{error}</Text> : null}
    </View>
  )
}

export function AuthButton({ label, loading, onPress, disabled = false }: AuthButtonProps) {
  const isDisabled = loading || disabled

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      onPress={onPress}
      className={`auth-button ${isDisabled ? 'auth-button-disabled' : ''}`}
      style={({ pressed }) => (pressed && !isDisabled ? { opacity: 0.82 } : undefined)}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Text className="auth-button-text">{label}</Text>
      )}
    </Pressable>
  )
}
