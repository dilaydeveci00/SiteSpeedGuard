import React from "react";
import { Pressable, Text, StyleSheet, View, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale, scale } from "react-native-size-matters";
import colors from "../constants/colors";
import { shadows } from "../constants/theme";
import { radius } from "../constants/layout";

export default function PrimaryButton({
  title,
  onPress,
  iconName,
  variant = "primary",
  loading = false,
  disabled = false,
  fullWidth = true,
}) {
  const palette = {
    primary: { bg: colors.success, text: colors.white, border: null },
    secondary: { bg: colors.info, text: colors.white, border: null },
    danger: { bg: colors.danger, text: colors.white, border: null },
    ghost: { bg: colors.glassHighlight, text: colors.textPrimary, border: null },
    accent: { bg: colors.accent, text: colors.primary, border: null },
    outline: {
      bg: colors.sheetBg,
      text: colors.modalText,
      border: colors.inputBorder,
    },
  }[variant] || { bg: colors.success, text: colors.white, border: null };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.btn,
        fullWidth && styles.full,
        {
          backgroundColor: palette.bg,
          borderWidth: palette.border ? 1 : 0,
          borderColor: palette.border ?? "transparent",
          opacity: pressed ? 0.88 : disabled || loading ? 0.5 : 1,
        },
        shadows.soft,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <View style={styles.row}>
          {iconName ? (
            <Ionicons name={iconName} size={scale(20)} color={palette.text} />
          ) : null}
          <Text style={[styles.text, { color: palette.text }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: moderateScale(12),
    paddingHorizontal: scale(20),
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    minHeight: moderateScale(44),
  },
  full: { width: "100%" },
  row: { flexDirection: "row", alignItems: "center", gap: scale(8) },
  text: { fontSize: moderateScale(14), fontWeight: "700" },
});
