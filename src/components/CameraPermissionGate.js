import React from "react";
import { View, Text, StyleSheet, Platform, Linking } from "react-native";
import { useTranslation } from "react-i18next";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { scale, moderateScale, verticalScale } from "react-native-size-matters";
import colors from "../constants/colors";
import PrimaryButton from "./PrimaryButton";
import { sharedStyles } from "../constants/theme";
import { spacing } from "../constants/layout";

/**
 * Expo Go'da kamera izni telefon ayarlarından Expo Go uygulamasına verilir.
 */
export default function CameraPermissionGate({
  cameraGranted,
  micGranted,
  onRequest,
  onRefresh,
  cameraCanAskAgain,
  micCanAskAgain,
}) {
  const { t } = useTranslation();

  const openSettings = () => {
    Linking.openSettings();
  };

  const needCamera = !cameraGranted;
  const needMic = !micGranted;
  const canAsk =
    (needCamera && cameraCanAskAgain !== false) ||
    (needMic && micCanAskAgain !== false);

  return (
    <View style={[sharedStyles.card, styles.box]}>
      <MaterialCommunityIcons
        name={needMic && !needCamera ? "microphone-off" : "camera-off"}
        size={scale(48)}
        color={colors.accent}
        style={styles.icon}
      />
      <Text style={styles.title}>
        {needMic && !needCamera
          ? t("permissions.micTitle")
          : t("permissions.cameraTitle")}
      </Text>
      {needCamera && needMic ? (
        <Text style={styles.missing}>{t("permissions.needBoth")}</Text>
      ) : needMic ? (
        <Text style={styles.missing}>{t("permissions.needMicOnly")}</Text>
      ) : null}
      <Text style={styles.body}>{t("permissions.expoGoHint")}</Text>
      <Text style={styles.steps}>
        {Platform.OS === "ios"
          ? t("permissions.expoGoStepsIos")
          : t("permissions.expoGoStepsAndroid")}
      </Text>

      {canAsk ? (
        <PrimaryButton
          title={t("permissions.allowCamera")}
          iconName="camera"
          variant="primary"
          onPress={onRequest}
        />
      ) : null}

      <View style={styles.gap} />

      <PrimaryButton
        title={t("permissions.refreshStatus")}
        iconName="refresh"
        variant="secondary"
        onPress={onRefresh}
      />

      <View style={styles.gap} />

      <PrimaryButton
        title={t("permissions.openSettings")}
        iconName="settings-outline"
        variant="ghost"
        onPress={openSettings}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    margin: spacing.md,
    alignItems: "center",
    paddingVertical: verticalScale(24),
  },
  icon: { marginBottom: verticalScale(12) },
  title: {
    fontSize: moderateScale(18),
    fontWeight: "800",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: verticalScale(8),
  },
  missing: {
    fontSize: moderateScale(12),
    color: colors.warning,
    textAlign: "center",
    fontWeight: "700",
    marginBottom: verticalScale(8),
  },
  body: {
    fontSize: moderateScale(13),
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(12),
  },
  steps: {
    fontSize: moderateScale(12),
    color: colors.textMuted,
    textAlign: "center",
    lineHeight: moderateScale(18),
    marginBottom: verticalScale(20),
  },
  gap: { height: verticalScale(8) },
});
