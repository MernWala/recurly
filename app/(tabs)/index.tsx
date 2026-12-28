import ListHeadings from "@/components/ListHeadings";
import SubscriptionCard from "@/components/SubscriptionCard";
import UpcomingSubscriptionCard from "@/components/UpcomingSubscriptionCard";
import { HOME_BALANCE, HOME_SUBSCRIPTIONS, UPCOMING_SUBSCRIPTIONS } from "@/constants/data";
import { icons } from "@/constants/Icons";
import images from "@/constants/images";
import { formatCurrency } from "@/libs/util";
import { useUser } from "@clerk/expo";
import dayjs from "dayjs";
import { styled } from 'nativewind';
import React, { useState } from "react";
import { FlatList, Image, Pressable, Text, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import CreateSubscriptionModal from "@/components/CreateSubscriptionModal";
const SafeAreaView = styled(RNSafeAreaView)

export default function Index() {
  const { isLoaded, user } = useUser();
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(HOME_SUBSCRIPTIONS);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const displayName = user?.fullName || user?.username || user?.primaryEmailAddress?.emailAddress || (isLoaded ? "My account" : "Loading profile...");
  const avatarSource = user?.imageUrl ? { uri: user.imageUrl } : images.avatar;

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <FlatList
        data={subscriptions}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        extraData={expandedSubscriptionId}
        ItemSeparatorComponent={() => <View className="h-4"></View>}
        ListEmptyComponent={<Text className="home-empty-state">No Subscrition yet.</Text>}
        contentContainerClassName="pb-30"
        ListHeaderComponent={() => (
          <React.Fragment>
            <View className="home-header">
              <View className="home-user flex-1">
                <Image source={avatarSource} className="home-avatar" />
                <Text className="home-user-name min-w-0 flex-1">{displayName}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Create subscription"
                onPress={() => setIsCreateModalVisible(true)}
                hitSlop={8}
              >
                <Image source={icons.add} className="home-add-icon" />
              </Pressable>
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
      <CreateSubscriptionModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
        onCreate={(subscription) => {
          setSubscriptions((current) => [subscription, ...current]);
        }}
      />
    </SafeAreaView>
  );
}
