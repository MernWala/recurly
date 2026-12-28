import React from 'react'
import { clsx } from 'clsx';
import { Redirect, Tabs } from 'expo-router'
import { useAuth } from '@clerk/expo'
import { tabs } from '@/constants/data';
import { Image, View } from 'react-native';
import { colors, components } from '@/constants/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tabBar = components.tabBar;

const TabLayout = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const insets = useSafeAreaInsets();
  const TabIcon = ({ focused, icon }: TabIconProps) => {
    return (
      <View className='tabs-icon'>
        <View className={clsx('tabs-pill', focused && 'tabs-active')}>
          <Image source={icon} resizeMode='contain' className='tabs-glyph' />
        </View>
      </View>
    )
  }

  if (!isLoaded) return null;
  if (!isSignedIn) return <Redirect href="/(auth)/sign-in" />;

  return (
    <Tabs
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        tabBarLabelVisibilityMode: 'unlabeled',
        tabBarStyle: {
          position: 'absolute',
          bottom: Math.max(insets.bottom, tabBar.horizontalInset),
          height: tabBar.height,
          paddingBottom: 0,
          marginHorizontal: tabBar.horizontalInset,
          borderRadius: tabBar.radius,
          backgroundColor: colors.primary,
          borderTopWidth: 0,
          elevation: 0
        },
        tabBarItemStyle: {
          paddingVertical: tabBar.height / 2 - tabBar.iconFrame / 1.6,
          height: tabBar.height,
          borderRadius: tabBar.radius
        },
        tabBarIconStyle: {
          width: tabBar.iconFrame,
          height: tabBar.iconFrame,
          alignItems: 'center',
        }
      }}
    >
      {
        tabs.map((tab) => (
          <Tabs.Screen
            key={tab.name}
            name={tab.name}
            options={{
              title: tab.title,
              tabBarIcon: ({ focused }) => (
                <TabIcon focused={focused} icon={tab.icon} />
              )
            }}
          />
        ))
      }
    </Tabs >
  )
}

export default TabLayout;