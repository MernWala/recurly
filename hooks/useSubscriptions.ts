import { getSubscriptions, subscribeToSubscriptions } from "@/store/subscription";
import { useSyncExternalStore } from "react";

export function useSubscriptions() {
  return useSyncExternalStore(
    subscribeToSubscriptions,
    getSubscriptions,
    getSubscriptions,
  );
}
