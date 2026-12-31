import { ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Text, View } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { styled } from 'nativewind';
import ScreenTitle from '@/components/ScreenTitle';
import ListHeadings from '@/components/ListHeadings';
import { BarChart } from "react-native-gifted-charts";
import { colors } from '@/constants/theme';
import { HistoryCard } from '@/components/HistoryCard';
import { useHistory } from '@/hooks/useHistory';

const SafeAreaView = styled(RNSafeAreaView)
const PAGE_SIZE = 4;

const Insights = () => {
  const barData = [
    { value: 33.84, label: 'Mon' },
    { value: 28.87, label: 'Tue' },
    { value: 19.88, label: 'Wed' },
    {
      value: 40,
      label: 'Thr',
      frontColor: colors.accent,
      topLabelComponent: () => (
        <View className='bg-background w-10 h-8 rounded-xl mb-1 items-center justify-center'>
          <Text className='text-accent font-sans-bold'>$40</Text>
        </View>
      ),
    },
    { value: 32.189, label: 'Fri' },
    { value: 28.46, label: 'Sat' },
    { value: 21.065, label: 'Sun' },
  ];

  const history = useHistory();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const loadingRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const loadMore = () => {
    const hasMore = visibleCount < history.length;
    if (!hasMore || loadingRef.current) return;

    loadingRef.current = true;
    setIsLoadingMore(true);

    timerRef.current = setTimeout(() => {
      setVisibleCount(prev => prev + PAGE_SIZE);
      setIsLoadingMore(false);
      loadingRef.current = false;
    }, 800); // demo delay only
  };

  return (
    <SafeAreaView className='flex-1 bg-background p-5'>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' ? 'height' : undefined}>
        <ScreenTitle title='Insights' key={'3'} />
        <FlatList
          data={history.slice(0, visibleCount)}
          ItemSeparatorComponent={() => <View className="h-4" />}
          contentContainerClassName="pb-20"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View>
              <View>
                <ListHeadings title='Stats' />
                <View className='py-5 px-2 rounded-2xl bg-[#f3f3c7]'>
                  <BarChart noOfSections={4} barBorderRadius={10} frontColor={colors.primary} data={barData} barWidth={14}
                    spacing={28} yAxisThickness={0} xAxisThickness={0} rulesThickness={2} rulesColor={"#dedeb2"} rulesType='line'
                    horizontalRulesStyle={{ position: "realtive", display: "flex", overflow: "hidden" }} />
                </View>
                <View className='border mt-4 border-neutral-300 rounded-xl px-3 py-4'>
                  <View className='flex-row'>
                    <View className='w-1/2'><Text className='text-neutral-800 text-2xl font-semibold'>Expenses</Text></View>
                    <View className='w-1/2 items-end'><Text className='text-neutral-800 text-2xl font-semibold'>-$424.63</Text>
                    </View>
                  </View>
                  <View className='flex-row mt-1'>
                    <View className='w-1/2'><Text className='text-neutral-500'>March 2026</Text></View>
                    <View className='w-1/2 items-end'><Text className='text-neutral-500'>+12%</Text></View>
                  </View>
                </View>
              </View>
              <View className='mt-5'>
                <ListHeadings title="History" />
              </View>
            </View>
          }
          ListEmptyComponent={
            <Text className="home-empty-state"> No history yet. </Text>
          }
          renderItem={({ item }) => (
            <HistoryCard {...item} />
          )}
          onEndReached={loadMore}
          onEndReachedThreshold={0.3}
          ListFooterComponent={
            isLoadingMore ? (
              <View className='flex-row items-center justify-center gap-2 py-4'>
                <ActivityIndicator color={colors.accent} />
                <Text className='text-neutral-500'>Loading...</Text>
              </View>
            ) : null
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView >
  )
}

export default Insights