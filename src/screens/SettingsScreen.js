import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { signOut } from "firebase/auth";
import LanguageSheet from "../components/LanguageSheet";
import ScreenLayout from "../components/ScreenLayout";
import PrimaryButton from "../components/PrimaryButton";
import SectionHeader from "../components/SectionHeader";
import { auth } from "../config/firebase";
import { clearAuth } from "../store/authSlice";
import { setReferenceDistance } from "../store/settingsSlice";
import { sqliteGetMeasurements } from "../services/sqliteDb";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import colors from "../constants/colors";
import { fonts } from "../constants/fonts";
import { sharedStyles } from "../constants/theme";
import { radius, spacing } from "../constants/layout";

export default function SettingsScreen() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const refDistance = useSelector((s) => s.settings.referenceDistanceMeters);
  const { stackGap, compact } = useResponsiveLayout();
  const [distanceInput, setDistanceInput] = useState(String(refDistance));
  const [localMeasurementCount, setLocalMeasurementCount] = useState(null);

  const sectionGap = stackGap + verticalScale(compact ? 14 : 20);
  const logoutTop = verticalScale(compact ? 16 : 24);

  useEffect(() => {
    if (!user?.uid) {
      setLocalMeasurementCount(null);
      return;
    }
    let active = true;
    (async () => {
      try {
        const rows = await sqliteGetMeasurements(user.uid);
        if (active) setLocalMeasurementCount(rows.length);
      } catch {
        if (active) setLocalMeasurementCount(null);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const saveDistance = () => {
    const n = parseFloat(distanceInput);
    if (!Number.isNaN(n) && n > 0) dispatch(setReferenceDistance(n));
  };

  const logout = async () => {
    try {
      await signOut(auth);
      dispatch(clearAuth());
    } catch (e) {
      console.warn("[Settings] logout:", e?.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
    <ScreenLayout>
      <View style={styles.hero}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons
            name="shield-check"
            size={scale(40)}
            color={colors.accent}
          />
        </View>
        <Text style={[styles.title, { fontFamily: fonts.heading }]}>
          {t("tabs.settings")}
        </Text>
        <Text style={[styles.version, { fontFamily: fonts.body }]}>
          {t("settings.appVersion", { version: "2.0" })}
        </Text>
      </View>

      <View style={[sharedStyles.card, styles.block]}>
        <SectionHeader title={t("settings.language")} />
        <PrimaryButton
          title={t("settings.language")}
          iconName="language"
          variant="secondary"
          onPress={() => LanguageSheet.open?.()}
        />
      </View>

      <View style={[sharedStyles.card, styles.block, { marginBottom: sectionGap }]}>
        <SectionHeader title={t("settings.distance")} />
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={distanceInput}
          onChangeText={setDistanceInput}
          onBlur={saveDistance}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.hint}>{t("settings.distanceHint")}</Text>
      </View>

      <View
        style={[
          sharedStyles.card,
          styles.about,
          { marginBottom: logoutTop },
        ]}
      >
        <Text style={[styles.aboutTitle, { fontFamily: fonts.heading }]}>
          {t("settings.aboutTitle")}
        </Text>
        <Text style={[styles.aboutText, { fontFamily: fonts.body }]}>
          {t("settings.aboutText")}
        </Text>
        {user?.uid && localMeasurementCount != null ? (
          <Text style={[styles.sqliteHint, { fontFamily: fonts.body }]}>
            {t("settings.localDbCount", { count: localMeasurementCount })}
          </Text>
        ) : null}
      </View>

      <View style={[styles.logoutWrap, { marginBottom: sectionGap }]}>
        <PrimaryButton
          title={t("auth.logout")}
          iconName="log-out-outline"
          variant="danger"
          onPress={logout}
        />
      </View>
    </ScreenLayout>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  hero: { alignItems: "center", marginBottom: verticalScale(24) },
  iconCircle: {
    width: scale(72),
    height: scale(72),
    borderRadius: radius.xl,
    backgroundColor: colors.accent + "18",
    borderWidth: 1,
    borderColor: colors.accent + "44",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: verticalScale(12),
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "900",
    color: colors.textPrimary,
  },
  version: {
    fontSize: moderateScale(13),
    color: colors.textSecondary,
    marginTop: verticalScale(4),
  },
  block: { marginBottom: verticalScale(spacing.md) },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.textPrimary,
    fontSize: moderateScale(18),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
    backgroundColor: colors.primary,
  },
  hint: {
    color: colors.textMuted,
    fontSize: moderateScale(12),
    marginTop: scale(10),
    lineHeight: moderateScale(18),
  },
  about: {
    borderLeftWidth: 4,
    borderLeftColor: colors.accent,
  },
  aboutTitle: {
    color: colors.textPrimary,
    fontSize: moderateScale(17),
    fontWeight: "700",
    marginBottom: verticalScale(8),
  },
  aboutText: {
    color: colors.textSecondary,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(21),
  },
  sqliteHint: {
    color: colors.accent,
    fontSize: moderateScale(12),
    marginTop: verticalScale(12),
    lineHeight: moderateScale(18),
  },
  logoutWrap: {
    width: "100%",
  },
});
