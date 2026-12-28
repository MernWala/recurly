import { useClerk } from '@clerk/expo'
import { router } from 'expo-router'
import { useState } from 'react'
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from 'nativewind';
import { colors } from '@/constants/theme'
import ScreenTitle from '@/components/ScreenTitle';
const SafeAreaView = styled(RNSafeAreaView)

const Settings = () => {
  const { signOut } = useClerk()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleSignOut = async () => {
    setIsSigningOut(true)
    setErrorMessage(null)
    try {
      await signOut()
      router.replace('/(auth)/sign-in')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Unable to sign out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <SafeAreaView className='bg-background flex-1 p-5'>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        <View>
          <ScreenTitle title='Settings' key={'3'} />
          <View style={styles.actions}>
            {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
            <Pressable
              accessibilityRole="button"
              disabled={isSigningOut}
              onPress={handleSignOut}
              style={({ pressed }) => [
                styles.signOutButton,
                pressed && styles.pressed,
                isSigningOut && styles.disabled,
              ]}
            >
              <Text style={styles.signOutText}>{isSigningOut ? 'Signing out...' : 'Log out'}</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  actions: {
    marginTop: 24,
    gap: 12,
  },
  signOutButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
  },
  signOutText: {
    color: colors.background,
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.8,
  },
  disabled: {
    opacity: 0.6,
  },
  error: {
    color: colors.destructive,
  },
})

export default Settings