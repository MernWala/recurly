import { View, Text, Pressable, Image } from 'react-native';
import { router } from 'expo-router';
import { icons } from "@/constants/Icons"

const ScreenTitle = ({ title }: { title: string }) => {
  return (
    <View className='flex gap-3 flex-row items-center mb-5'>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        className='ring-neutral-700 ring-1 m-1 rounded-full h-10 w-10 flex items-center justify-center'
        onPress={() => router.back()}
      >
        <Image source={icons.lessThan} className='h-full w-full' />
      </Pressable>

      <Text className="text-3xl font-sans-bold text-primary">{title}</Text>
    </View>
  )
}

export default ScreenTitle