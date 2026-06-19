import React from "react";
import { View, StyleSheet, useWindowDimensions } from "react-native";
import { BottomTabBar } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import colors from "../constants/colors";

export default function CustomTabBar(props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const compact = width < 380;
  const tabHeight = (compact ? 50 : 56) + insets.bottom;

  return (
    <View style={styles.shell}>
      <BottomTabBar
        {...props}
        safeAreaInsets={{ bottom: insets.bottom, top: 0, left: 0, right: 0 }}
        style={[
          styles.bar,
          {
            height: tabHeight,
            paddingBottom: insets.bottom,
            paddingTop: compact ? 6 : 8,
          },
        ]}
        labelStyle={[styles.label, compact && styles.labelCompact]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    backgroundColor: colors.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  bar: {
    backgroundColor: colors.secondary,
    borderTopWidth: 0,
    elevation: 0,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    marginBottom: 0,
  },
  labelCompact: {
    fontSize: 9,
  },
});
