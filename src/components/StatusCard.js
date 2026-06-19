import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import colors from "../constants/colors";
import { radius } from "../constants/layout";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";

export default function StatusCard({
  icon,
  title,
  description,
  value,
  active = false,
}) {
  const { compact } = useResponsiveLayout();

  return (
    <View
      style={[
        styles.card,
        active ? styles.cardActive : null,
        compact && styles.cardCompact,
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={scale(compact ? 20 : 22)}
        color={active ? colors.accent : colors.textMuted}
        style={styles.icon}
      />
      <View style={styles.texts}>
        <Text style={[styles.title, compact && styles.titleCompact]}>{title}</Text>
        {description ? (
          <Text style={[styles.desc, compact && styles.descCompact]}>
            {description}
          </Text>
        ) : null}
        {value ? (
          <Text style={[styles.value, compact && styles.valueCompact]} numberOfLines={3}>
            {value}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: scale(12),
    marginBottom: verticalScale(12),
  },
  cardCompact: {
    padding: scale(10),
    marginBottom: verticalScale(8),
  },
  cardActive: {
    borderColor: colors.accent + "88",
    backgroundColor: colors.surface,
  },
  icon: { marginRight: scale(10), marginTop: scale(2) },
  texts: { flex: 1 },
  title: {
    fontSize: moderateScale(13),
    fontWeight: "800",
    color: colors.textPrimary,
  },
  titleCompact: { fontSize: moderateScale(12) },
  desc: {
    fontSize: moderateScale(11),
    color: colors.textMuted,
    marginTop: verticalScale(3),
    lineHeight: moderateScale(16),
  },
  descCompact: { fontSize: moderateScale(10) },
  value: {
    fontSize: moderateScale(13),
    color: colors.accent,
    fontWeight: "700",
    marginTop: verticalScale(6),
    lineHeight: moderateScale(18),
  },
  valueCompact: { fontSize: moderateScale(12), marginTop: verticalScale(4) },
});
