import ListHeadings from "@/components/ListHeadings";
import SubscriptionCard from "@/components/SubscriptionCard";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import { HOME_BALANCE, HOME_SUBSCRIPTIONS, HOME_USER, UPCOMING_SUBSCRIPTIONS } from "@/constants/data";
import { icons } from "@/constants/Icons";
import images from "@/constants/images";
import { formatCurrency } from "@/libs/util";
import dayjs from "dayjs";
import { styled } from 'nativewind';
import React, { useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
const SafeAreaView = styled(RNSafeAreaView)

export default function Index() {
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <View>
        <FlatList
          data={HOME_SUBSCRIPTIONS}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          extraData={expandedSubscriptionId}
          ItemSeparatorComponent={() => <View className="h-4"></View>}
          ListEmptyComponent={<Text className="home-empty-state">No Subscrition yet.</Text>}
          contentContainerClassName="pb-30"
          ListHeaderComponent={() => (
            <React.Fragment>
              <View className="home-header">
                <View className="home-user">
                  <Image source={images.avatar} className="home-avatar" />
                  <Text className="home-user-name">{HOME_USER.name}</Text>
                </View>
                <Image source={icons.add} className="home-add-icon" />
              </View>

              <View className="home-balance-card">
                <Text className="home-balance-label">Balance</Text>
                <View className="home-balance-row">
                  <Text className="home-balance-amount">{formatCurrency(HOME_BALANCE.amount)}</Text>
                  <Text className="home-balance-date">{dayjs(HOME_BALANCE.nextRenewalDate).format('MM/DD')}</Text>
                </View>
              </View>

              <View className="mb-5">
                <ListHeadings title="Upcoming" />
                <FlatList
                  data={UPCOMING_SUBSCRIPTIONS}
                  keyExtractor={(item) => item.id}
                  horizontal={true}
                  showsHorizontalScrollIndicator={false}
                  ListEmptyComponent={
                    <Text className="home-empty-state">No upcoming renewals yet.</Text>
                  }
                  renderItem={({ item }) => (
                    <UpcomingSubscriptionCard {...item} />
                  )}
                />
              </View>

              <ListHeadings title="All Subscriptions" />
            </React.Fragment>
          )}
          renderItem={({ item }) => (
            <SubscriptionCard
              {...item}
              expanded={expandedSubscriptionId === item.id}
              onPress={() => setExpandedSubscriptionId((currentId) => currentId === item.id ? null : item.id)}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}
