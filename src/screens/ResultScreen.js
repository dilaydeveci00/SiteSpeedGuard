import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { scale, moderateScale, verticalScale } from "react-native-size-matters";
import { useRoute } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import SpeedDisplay from "../components/SpeedDisplay";
import CameraPreview from "../components/CameraPreview";
import ScreenHeader from "../components/ScreenHeader";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { getSafetyVerdictLocalized } from "../utils/verdict";
import colors from "../constants/colors";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";

export default function ResultScreen() {
  const route = useRoute();
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith("tr") ? "tr-TR" : "en-US";
  const { horizontalPadding, contentMaxWidth, insets, isLandscape } =
    useResponsiveLayout();
  const params = route.params || {};
  const speed = params.speed ?? 0;
  const vehicleType = params.vehicleType ?? t("result.unknown");
  const { imageUri, videoUri, analysis } = params;
  const verdict = getSafetyVerdictLocalized(speed, t);

  return (
    <View style={styles.container}>
      <ScreenHeader title={t("result.title")} />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: contentMaxWidth,
            alignSelf: "center",
            width: "100%",
            paddingBottom:
              Math.max(insets.bottom, 12) + (isLandscape ? 72 : 88),
          },
        ]}
      >
        {analysis?.method ? (
          <Text style={styles.method}>
            {t("result.method", { name: analysis.method })}
          </Text>
        ) : null}

        <View style={styles.analysisContainer}>
          <CameraPreview
            imageUri={imageUri}
            videoUri={videoUri}
            posterUri={analysis?.previewThumbUri}
          />
          <View style={styles.scanLine} />
        </View>

        <SpeedDisplay speed={speed} vehicleType={vehicleType} />

        {analysis ? (
          <View style={styles.metaCard}>
            <Text style={styles.metaText}>
              {t("result.meta", {
                confidence: (analysis.confidence * 100).toFixed(0),
                transit: analysis.transitSeconds,
                distance: analysis.referenceDistanceMeters,
              })}
            </Text>
            <Text style={styles.metaSub}>{t("result.metaSub")}</Text>
            {analysis.reliable === false ? (
              <Text style={styles.metaWarn}>{t("result.lowConfidence")}</Text>
            ) : null}
          </View>
        ) : null}

        <View style={[styles.verdictCard, { borderColor: verdict.color }]}>
          <View style={[styles.verdictHeader, { backgroundColor: verdict.color }]}>
            <MaterialCommunityIcons
              name={verdict.icon}
              size={scale(20)}
              color={colors.white}
            />
            <Text style={styles.verdictTitle}>{verdict.title}</Text>
          </View>
          <View style={styles.verdictBody}>
            <Text style={styles.verdictDesc}>{verdict.desc}</Text>
            <Text style={styles.timestamp}>
              {new Date().toLocaleTimeString(locale, {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.primary },
  scrollContent: { paddingBottom: verticalScale(32) },
  method: {
    fontSize: moderateScale(11),
    color: colors.textMuted,
    marginBottom: verticalScale(12),
  },
  analysisContainer: { position: "relative", marginBottom: verticalScale(10) },
  scanLine: {
    position: "absolute",
    top: "50%",
    left: 10,
    right: 10,
    height: 2,
    backgroundColor: colors.success + "88",
  },
  metaCard: {
    backgroundColor: colors.secondary,
    padding: scale(12),
    borderRadius: scale(10),
    marginTop: verticalScale(12),
  },
  metaText: { color: colors.textPrimary, fontSize: moderateScale(12) },
  metaSub: { color: colors.textMuted, fontSize: moderateScale(11), marginTop: scale(6) },
  metaWarn: {
    color: colors.warning,
    fontSize: moderateScale(11),
    marginTop: scale(8),
    fontWeight: "700",
  },
  verdictCard: {
    backgroundColor: colors.secondary,
    borderRadius: scale(15),
    borderWidth: 1,
    overflow: "hidden",
    marginTop: verticalScale(20),
  },
  verdictHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(15),
    gap: scale(10),
  },
  verdictTitle: { color: colors.white, fontWeight: "bold", fontSize: moderateScale(14) },
  verdictBody: { padding: scale(15) },
  verdictDesc: {
    color: colors.textSecondary,
    fontSize: moderateScale(13),
    lineHeight: verticalScale(20),
  },
  timestamp: {
    color: colors.textMuted,
    fontSize: moderateScale(11),
    marginTop: verticalScale(12),
    fontStyle: "italic",
  },
});
