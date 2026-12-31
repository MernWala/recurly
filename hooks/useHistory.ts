import { getHistory, historyToHistories } from "@/store/history";
import { useSyncExternalStore } from "react";

export function useHistory() {
  return useSyncExternalStore(
    historyToHistories,
    getHistory,
  );
}
