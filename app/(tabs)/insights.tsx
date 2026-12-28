import { KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import React from 'react'
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from 'nativewind';
import ScreenTitle from '@/components/ScreenTitle';
const SafeAreaView = styled(RNSafeAreaView)

const Insights = () => {
  return (
    <SafeAreaView className='flex-1 bg-background p-5'>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        <View>
          <ScreenTitle title='Insights' key={'3'} />

          
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default Insights