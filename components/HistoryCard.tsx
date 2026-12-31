import { formatCurrency, formatHistoryDateTime } from "@/libs/util";
import React from 'react';
import { Image, Text, View } from 'react-native';

export const HistoryCard = ({ icon, name, eventDate, price, currency, frequency, color, category }: SubscriptionHistory) => {
  return (
    <View className="flex-row items-center py-5 px-4 rounded-bl-3xl rounded-tr-3xl" style={{ backgroundColor: color }}>
      <View className="sub-main">
        <Image source={icon} className="sub-icon" />
        <View className="sub-copy">
          <Text numberOfLines={1} className="sub-title">
            {name}
          </Text>
          <Text numberOfLines={1} ellipsizeMode="tail" className="sub-meta">
            {eventDate ? formatHistoryDateTime(eventDate) : ''}
          </Text>
        </View>
      </View>

      <View className="sub-price-box">
        <Text className="sub-price">{formatCurrency(price, currency)}</Text>
        <Text className="sub-billing">{frequency}</Text>
      </View>
    </View>
  )
}
