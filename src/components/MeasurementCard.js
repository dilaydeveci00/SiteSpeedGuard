import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { scale, moderateScale, verticalScale } from "react-native-size-matters";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import colors from "../constants/colors";
import { shadows } from "../constants/theme";
import { radius } from "../constants/layout";
import { getSpeedBadgeLocalized } from "../utils/verdict";

const MeasurementCard = ({ item, onPress, onDelete, onUpdate }) => {
  const { t, i18n } = useTranslation();
  const status = getSpeedBadgeLocalized(item.speed, t);
  const locale = i18n.language?.startsWith("tr") ? "tr-TR" : "en-US";

  return (
    <TouchableOpacity
      style={[styles.card, shadows.soft]}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={[styles.strip, { backgroundColor: status.color }]} />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.titleBlock}>
            <MaterialCommunityIcons
              name={status.icon}
              size={scale(18)}
              color={status.color}
            />
            <Text style={styles.vehicleType} numberOfLines={1}>
              {item.vehicleType}
            </Text>
          </View>
          <View style={[styles.badge, { borderColor: status.color }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.speedRow}>
          <Text style={styles.speedNum}>{item.speed}</Text>
          <Text style={styles.speedUnit}>{t("common.speedUnit")}</Text>
          <Text style={styles.dateText}>
            {new Date(item.date).toLocaleString(locale, {
              day: "2-digit",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={onUpdate} style={styles.iconBtn}>
          <MaterialCommunityIcons name="pencil" size={scale(18)} color={colors.info} />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.iconBtn}>
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={scale(18)}
            color={colors.danger}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    marginBottom: verticalScale(12),
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  strip: { width: scale(4) },
  body: { flex: 1, padding: scale(14) },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
  },
  titleBlock: { flexDirection: "row", alignItems: "center", gap: scale(6), flex: 1 },
  vehicleType: {
    color: colors.textPrimary,
    fontSize: moderateScale(15),
    fontWeight: "700",
    flex: 1,
  },
  badge: {
    borderWidth: 1,
    paddingHorizontal: scale(8),
    paddingVertical: scale(3),
    borderRadius: radius.sm,
  },
  badgeText: { fontSize: moderateScale(9), fontWeight: "800" },
  speedRow: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: scale(6) },
  speedNum: {
    fontSize: moderateScale(24),
    fontWeight: "800",
    color: colors.textPrimary,
  },
  speedUnit: {
    fontSize: moderateScale(12),
    color: colors.textSecondary,
    marginRight: scale(8),
  },
  dateText: { fontSize: moderateScale(11), color: colors.textMuted },
  actions: {
    justifyContent: "center",
    paddingRight: scale(8),
    gap: verticalScale(6),
  },
  iconBtn: {
    padding: scale(8),
    backgroundColor: colors.glassHighlight,
    borderRadius: radius.sm,
  },
});

export default MeasurementCard;
