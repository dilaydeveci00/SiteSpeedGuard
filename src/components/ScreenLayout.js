import React from "react";
import {
  View,
  ScrollView,
  StyleSheet,
  RefreshControl,
} from "react-native";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import colors from "../constants/colors";
import { spacing } from "../constants/layout";

/**
 * Tam ekran, responsive padding ve tab bar alt boşluğu.
 */
export default function ScreenLayout({
  children,
  scroll = true,
  refreshing,
  onRefresh,
  contentContainerStyle,
  style,
}) {
  const { horizontalPadding, contentMaxWidth, insets, isLandscape } =
    useResponsiveLayout();

  const padH = horizontalPadding;
  const padBottom = Math.max(insets.bottom, 12) + (isLandscape ? 72 : 88);

  const containerStyle = [
    styles.content,
    {
      paddingHorizontal: padH,
      paddingBottom: padBottom,
      maxWidth: contentMaxWidth,
      width: "100%",
      alignSelf: "center",
    },
    contentContainerStyle,
  ];

  const body = (
    <>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowAccent} pointerEvents="none" />
      {children}
    </>
  );

  if (!scroll) {
    return (
      <View style={[styles.root, style]}>
        <View style={[styles.inner, containerStyle]}>{body}</View>
      </View>
    );
  }

  return (
    <View style={[styles.root, style]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={containerStyle}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={onRefresh}
              tintColor={colors.accent}
              colors={[colors.accent]}
            />
          ) : undefined
        }
      >
        {body}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scroll: { flex: 1 },
  content: {
    paddingTop: spacing.md,
    flexGrow: 1,
  },
  inner: {
    flex: 1,
    paddingTop: spacing.md,
  },
  glowTop: {
    position: "absolute",
    top: -120,
    right: -80,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.accent,
    opacity: 0.06,
  },
  glowAccent: {
    position: "absolute",
    top: 80,
    left: -100,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.success,
    opacity: 0.05,
  },
});
