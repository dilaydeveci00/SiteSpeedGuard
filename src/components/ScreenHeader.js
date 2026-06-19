import React from "react";
import { View, Text, StyleSheet, TouchableOpacity, Platform } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale, scale } from "react-native-size-matters";
import { useTranslation } from "react-i18next";
import colors from "../constants/colors";
import { radius } from "../constants/layout";

/**
 * Geri butonu + başlık. Drawer ekranları ve stack ekranları için.
 */
export default function ScreenHeader({
  title,
  subtitle,
  onBack,
  showMenu = false,
  onMenuPress,
}) {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate("MainTabs");
    }
  };

  return (
    <View style={[styles.wrap, { paddingTop: Math.max(insets.top, Platform.OS === "android" ? 8 : 0) }]}>
      <TouchableOpacity
        style={styles.iconBtn}
        onPress={handleBack}
        accessibilityRole="button"
        accessibilityLabel={t("common.back")}
      >
        <MaterialCommunityIcons
          name="arrow-left"
          size={scale(24)}
          color={colors.textPrimary}
        />
      </TouchableOpacity>

      <View style={styles.titles}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>

      {showMenu ? (
        <TouchableOpacity
          style={styles.iconBtn}
          onPress={onMenuPress}
          accessibilityRole="button"
        >
          <MaterialCommunityIcons name="menu" size={scale(24)} color={colors.textPrimary} />
        </TouchableOpacity>
      ) : (
        <View style={styles.iconSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: scale(12),
    paddingBottom: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.primary,
  },
  iconBtn: {
    width: scale(44),
    height: scale(44),
    borderRadius: radius.md,
    backgroundColor: colors.glassHighlight,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSpacer: { width: scale(44) },
  titles: { flex: 1, marginHorizontal: scale(10) },
  title: {
    fontSize: moderateScale(18),
    fontWeight: "800",
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: moderateScale(12),
    color: colors.textSecondary,
    marginTop: 2,
  },
});
