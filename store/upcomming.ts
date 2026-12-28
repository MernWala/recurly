import { icons } from "@/constants/Icons";

const initialUpcomingSubscriptions: UpcomingSubscription[] = [
  {
    id: "spotify",
    icon: icons.spotify,
    name: "Spotify",
    price: 5.99,
    currency: "USD",
    daysLeft: 2,
  },
  {
    id: "notion",
    icon: icons.notion,
    name: "Notion",
    price: 12.0,
    currency: "USD",
    daysLeft: 4,
  },
  {
    id: "figma",
    icon: icons.figma,
    name: "Figma",
    price: 15.0,
    currency: "USD",
    daysLeft: 6,
  },
];

let upcomingSubscriptions = initialUpcomingSubscriptions;
const listeners = new Set<() => void>();

export const getUpcomingSubscriptions = () => upcomingSubscriptions;

export const subscribeToUpcomingSubscriptions = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const addUpcomingSubscription = (subscription: UpcomingSubscription) => {
  upcomingSubscriptions = [subscription, ...upcomingSubscriptions];
  listeners.forEach((listener) => listener());
};