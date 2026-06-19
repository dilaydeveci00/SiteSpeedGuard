import React, { useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Pressable,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import colors from "../constants/colors";
import { fonts } from "../constants/fonts";
import { siteLogo } from "../assets/images";
import { useTranslation } from "react-i18next";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { shadows } from "../constants/theme";
import { radius, spacing } from "../constants/layout";

const KEYBOARD_EXTRA = 72;

export default function AuthLayout({
  title,
  subtitle,
  children,
  footer,
  showBack = false,
  onBack,
}) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { contentMaxWidth, height, isLandscape, isTablet } = useResponsiveLayout();

  const compact = height < 740 || isLandscape;

  const sizes = useMemo(
    () => ({
      logoRing: scale(compact ? 58 : 68),
      logo: scale(compact ? 38 : 44),
      brand: moderateScale(compact ? 19 : 22),
      formTitle: moderateScale(compact ? 17 : 19),
      formSub: moderateScale(compact ? 11 : 12),
      badge: moderateScale(compact ? 10 : 11),
      pad: compact ? spacing.md : spacing.lg,
      heroMb: verticalScale(compact ? 10 : 14),
      dividerMv: verticalScale(compact ? 10 : 14),
      footerMt: verticalScale(compact ? 12 : 16),
    }),
    [compact]
  );

  const scrollEnabled = compact || showBack;

  return (
    <SafeAreaView style={styles.safe} edges={["left", "right", "bottom"]}>
      <View style={styles.glowTop} pointerEvents="none" />
      <View style={styles.glowAccent} pointerEvents="none" />

      {showBack ? (
        <Pressable
          style={[
            styles.backBtn,
            {
              top: insets.top + verticalScale(4),
              left: Math.max(insets.left, scale(8)),
            },
          ]}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          hitSlop={12}
        >
          <Ionicons
            name="chevron-back"
            size={scale(compact ? 22 : 24)}
            color={colors.textPrimary}
          />
        </Pressable>
      ) : null}

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? insets.top + 8 : 0}
      >
        <ScrollView
          style={styles.scroll}
          scrollEnabled={scrollEnabled}
          bounces={scrollEnabled}
          contentContainerStyle={[
            styles.scrollContent,
            {
              maxWidth: Math.min(contentMaxWidth, isTablet ? 400 : 380),
              alignSelf: "center",
              width: "100%",
              paddingHorizontal: sizes.pad,
              paddingTop: (showBack ? insets.top + verticalScale(40) : insets.top) + verticalScale(6),
              paddingBottom: insets.bottom + KEYBOARD_EXTRA,
              flexGrow: scrollEnabled ? undefined : 1,
              justifyContent: scrollEnabled ? "flex-start" : "center",
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.hero, { marginBottom: sizes.heroMb }]}>
            <View
              style={[
                styles.logoRing,
                {
                  width: sizes.logoRing,
                  height: sizes.logoRing,
                  marginBottom: verticalScale(compact ? 6 : 8),
                },
              ]}
            >
              <Image
                source={siteLogo}
                style={{
                  width: sizes.logo,
                  height: sizes.logo,
                  borderRadius: radius.md,
                }}
              />
            </View>
            <Text
              style={[styles.brand, { fontFamily: fonts.heading, fontSize: sizes.brand }]}
            >
              {t("brandName")}
              <Text style={styles.accent}>{t("brandSuffix")}</Text>
            </Text>
            <View style={styles.badge}>
              <MaterialCommunityIcons
                name="hard-hat"
                size={scale(compact ? 12 : 13)}
                color={colors.accent}
              />
              <Text style={[styles.badgeText, { fontSize: sizes.badge }]}>
                {t("auth.badge")}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.formCard,
              shadows.soft,
              { padding: sizes.pad },
            ]}
          >
            <Text
              style={[
                styles.formTitle,
                { fontFamily: fonts.heading, fontSize: sizes.formTitle },
              ]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text style={[styles.formSub, { fontSize: sizes.formSub }]}>
                {subtitle}
              </Text>
            ) : null}

            <View style={[styles.divider, { marginVertical: sizes.dividerMv }]} />

            {children}
          </View>

          {footer ? (
            <View style={[styles.footer, { marginTop: sizes.footerMt }]}>
              {footer}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  flex: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: {},
  backBtn: {
    position: "absolute",
    zIndex: 20,
    width: scale(40),
    height: scale(40),
    borderRadius: radius.md,
    backgroundColor: colors.glassHighlight,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  glowTop: {
    position: "absolute",
    top: -100,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.accent,
    opacity: 0.07,
  },
  glowAccent: {
    position: "absolute",
    top: 100,
    left: -80,
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.success,
    opacity: 0.06,
  },
  hero: { alignItems: "center" },
  logoRing: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.accent + "55",
    alignItems: "center",
    justifyContent: "center",
  },
  brand: {
    fontWeight: "900",
    color: colors.textPrimary,
  },
  accent: { color: colors.accent },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(5),
    marginTop: verticalScale(6),
    paddingHorizontal: scale(10),
    paddingVertical: scale(4),
    borderRadius: radius.full,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    color: colors.textSecondary,
    fontWeight: "600",
  },
  formCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  formTitle: {
    fontWeight: "800",
    color: colors.textPrimary,
    textAlign: "center",
  },
  formSub: {
    color: colors.textMuted,
    textAlign: "center",
    marginTop: verticalScale(4),
    lineHeight: moderateScale(16),
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  footer: {
    alignItems: "center",
  },
});
