import { icons } from "@/constants/Icons";

const initialHistory: SubscriptionHistory[] = [
  {
    icon: icons.spotify,
    name: "Spotify Premium",
    category: "Entertainment",
    eventDate: "2026-12-20T10:00:00.000Z",
    price: 10.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.notion,
    name: "Notion Plus",
    category: "Productivity",
    eventDate: "2026-12-18T10:00:00.000Z",
    price: 10.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.claude,
    name: "Claude Pro",
    category: "AI Tools",
    eventDate: "2026-12-15T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.github,
    name: "GitHub Pro",
    category: "Developer Tools",
    eventDate: "2026-12-12T10:00:00.000Z",
    price: 9.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.openai,
    name: "ChatGPT Plus",
    category: "AI Tools",
    eventDate: "2026-11-27T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.canva,
    name: "Canva Pro",
    category: "Design",
    eventDate: "2026-11-24T10:00:00.000Z",
    price: 119.99,
    currency: "USD",
    frequency: "Yearly",
    color: "#b8e8d0"
  },
  {
    icon: icons.dropbox,
    name: "Dropbox Plus",
    category: "Cloud Storage",
    eventDate: "2026-11-20T10:00:00.000Z",
    price: 11.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.figma,
    name: "Figma Professional",
    category: "Design",
    eventDate: "2026-11-16T10:00:00.000Z",
    price: 15.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#f5c542"
  },
  {
    icon: icons.adobe,
    name: "Adobe Creative Cloud",
    category: "Design",
    eventDate: "2026-10-25T10:00:00.000Z",
    price: 77.49,
    currency: "USD",
    frequency: "Monthly",
    color: "#f5c542"
  },
  {
    icon: icons.medium,
    name: "Medium Membership",
    category: "Reading",
    eventDate: "2026-10-22T10:00:00.000Z",
    price: 5.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.spotify,
    name: "Spotify Premium",
    category: "Entertainment",
    eventDate: "2026-10-18T10:00:00.000Z",
    price: 10.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.notion,
    name: "Notion Plus",
    category: "Productivity",
    eventDate: "2026-09-27T10:00:00.000Z",
    price: 10.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.claude,
    name: "Claude Pro",
    category: "AI Tools",
    eventDate: "2026-09-24T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.github,
    name: "GitHub Pro",
    category: "Developer Tools",
    eventDate: "2026-09-20T10:00:00.000Z",
    price: 9.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.openai,
    name: "ChatGPT Plus",
    category: "AI Tools",
    eventDate: "2026-08-27T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.dropbox,
    name: "Dropbox Plus",
    category: "Cloud Storage",
    eventDate: "2026-08-20T10:00:00.000Z",
    price: 11.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.canva,
    name: "Canva Pro",
    category: "Design",
    eventDate: "2026-07-26T10:00:00.000Z",
    price: 119.99,
    currency: "USD",
    frequency: "Yearly",
    color: "#b8e8d0"
  },
  {
    icon: icons.figma,
    name: "Figma Professional",
    category: "Design",
    eventDate: "2026-07-22T10:00:00.000Z",
    price: 15.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#f5c542"
  },
  {
    icon: icons.spotify,
    name: "Spotify Premium",
    category: "Entertainment",
    eventDate: "2026-07-18T10:00:00.000Z",
    price: 10.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.openai,
    name: "ChatGPT Plus",
    category: "AI Tools",
    eventDate: "2026-06-27T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8e8d0"
  },
  {
    icon: icons.notion,
    name: "Notion Plus",
    category: "Productivity",
    eventDate: "2026-06-24T10:00:00.000Z",
    price: 10.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.github,
    name: "GitHub Pro",
    category: "Developer Tools",
    eventDate: "2026-06-20T10:00:00.000Z",
    price: 9.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.dropbox,
    name: "Dropbox Plus",
    category: "Cloud Storage",
    eventDate: "2026-05-27T10:00:00.000Z",
    price: 11.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.medium,
    name: "Medium Membership",
    category: "Reading",
    eventDate: "2026-05-22T10:00:00.000Z",
    price: 5.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.claude,
    name: "Claude Pro",
    category: "AI Tools",
    eventDate: "2025-06-27T10:00:00.000Z",
    price: 20.0,
    currency: "USD",
    frequency: "Monthly",
    color: "#b8d4e3"
  },
  {
    icon: icons.adobe,
    name: "Adobe Creative Cloud",
    category: "Design",
    eventDate: "2025-03-20T10:00:00.000Z",
    price: 77.49,
    currency: "USD",
    frequency: "Monthly",
    color: "#f5c542"
  },
  {
    icon: icons.github,
    name: "GitHub Pro",
    category: "Developer Tools",
    eventDate: "2024-11-24T10:00:00.000Z",
    price: 9.99,
    currency: "USD",
    frequency: "Monthly",
    color: "#e8def8"
  },
  {
    icon: icons.canva,
    name: "Canva Pro",
    category: "Design",
    eventDate: "2024-04-02T10:00:00.000Z",
    price: 119.99,
    currency: "USD",
    frequency: "Yearly",
    color: "#b8e8d0"
  },
  {
    icon: icons.canva,
    name: "Canva Pro",
    category: "Design",
    eventDate: "2024-04-02T10:00:00.000Z",
    price: 119.99,
    currency: "USD",
    frequency: "Yearly",
    color: "#b8e8d0"
  },
];

let histories = initialHistory;
const listeners = new Set<() => void>();

export const getHistory = () => histories

export const historyToHistories = (listner: () => void) => {
  listeners.add(listner);
  return () => {
    listeners.delete(listner);
  };
};

export const addHistory = (history: SubscriptionHistory) => {
  histories = [history, ...histories];
  listeners.forEach(listener => listener());
}