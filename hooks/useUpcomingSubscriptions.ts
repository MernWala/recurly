import { getUpcomingSubscriptions, subscribeToUpcomingSubscriptions } from "@/store/upcomming";
import { useSyncExternalStore } from "react";

export function useUpcomingSubscriptions() {
  return useSyncExternalStore(
    subscribeToUpcomingSubscriptions,
    getUpcomingSubscriptions,
    getUpcomingSubscriptions,
  );
}
