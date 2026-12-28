import ScreenTitle from "@/components/ScreenTitle";
import SubscriptionCard from "@/components/SubscriptionCard";
import { useSubscriptions } from "@/hooks/useSubscriptions";
import { styled } from "nativewind";
import React, { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View, KeyboardAvoidingView, Platform } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";

const SafeAreaView = styled(RNSafeAreaView);

const Subscription = () => {
  const subscriptions = useSubscriptions();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<string | null>(null);

  const filteredSubscriptions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return subscriptions;

    return subscriptions.filter((subscription) =>
      [
        subscription.name,
        subscription.category,
        subscription.plan,
        subscription.status,
        subscription.paymentMethod,
        subscription.billing,
      ]
        .some((value) => value?.toLowerCase().includes(query) ?? false),
    );
  }, [searchQuery, subscriptions]);

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}
      >
        <FlatList
          data={filteredSubscriptions}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          extraData={expandedSubscriptionId}
          ItemSeparatorComponent={() => <View className="h-4" />}
          contentContainerClassName="pb-30"
          ListHeaderComponent={
            <View>
              <ScreenTitle title={"Subscriptions"} key={2} />
              <View className="mb-4 flex-row items-center rounded-2xl border border-border bg-card px-4">
                <TextInput
                  accessibilityLabel="Search subscriptions"
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="min-w-0 flex-1 py-4 text-base font-sans-medium text-primary"
                  onChangeText={setSearchQuery}
                  placeholder="Search subscriptions"
                  placeholderTextColor="rgba(0, 0, 0, 0.5)"
                  returnKeyType="search"
                  value={searchQuery}
                />
                {searchQuery.length > 0 && (
                  <Pressable
                    accessibilityLabel="Clear search"
                    accessibilityRole="button"
                    hitSlop={8}
                    onPress={() => setSearchQuery("")}
                  >
                    <Text className="font-sans-semibold text-accent">Clear</Text>
                  </Pressable>
                )}
              </View>
              <Text className="mb-4 text-sm font-sans-medium text-muted-foreground">
                {filteredSubscriptions.length} {filteredSubscriptions.length === 1 ? "subscription" : "subscriptions"}
              </Text>
            </View>
          }
          ListEmptyComponent={
            <Text className="home-empty-state">
              {subscriptions.length === 0
                ? "No subscriptions yet."
                : "No subscriptions match your search."}
            </Text>
          }
          renderItem={({ item }) => (
            <SubscriptionCard
              {...item}
              expanded={expandedSubscriptionId === item.id}
              onPress={() =>
                setExpandedSubscriptionId((currentId) => (currentId === item.id ? null : item.id))
              }
            />
          )}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default Subscription;
