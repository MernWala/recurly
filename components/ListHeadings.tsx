import { Link } from 'expo-router'
import React from 'react'
import { Text, TouchableOpacity, View } from 'react-native'

const ListHeadings = ({ title, href }: ListHeadingProps) => {
  return (
    <View className='list-head'>
      <Text className='list-title'>{title}</Text>
      <TouchableOpacity className='list-action'>
        {href ? (
          <Link href={href}>
            <Text className='list-action-text'>View all</Text>
          </Link>
        ) : (
          <Text className='list-action-text'>View all</Text>
        )}
      </TouchableOpacity>
    </View>
  )
}

export default ListHeadings;
