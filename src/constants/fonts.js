import { Platform } from "react-native";

/** Rubrik: en az iki farklı font */
export const fonts = {
  heading: Platform.select({
    ios: "Helvetica Neue",
    android: "sans-serif-medium",
    default: "System",
  }),
  body: Platform.select({
    ios: "Georgia",
    android: "serif",
    default: "System",
  }),
};
