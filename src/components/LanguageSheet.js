import React, { useRef, useCallback } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import ActionSheet from "react-native-actions-sheet";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import resilientStorage from "../utils/resilientStorage";
import { LANG_KEY } from "../constants/storageKeys";
import { i18nReady } from "../i18n";
import { setLanguage } from "../store/settingsSlice";
import colors from "../constants/colors";
import { scale, moderateScale } from "react-native-size-matters";

export default function LanguageSheet() {
  const sheetRef = useRef(null);
  const { i18n, t } = useTranslation();
  const dispatch = useDispatch();
  const current = useSelector((s) => s.settings.language);

  const open = useCallback(() => sheetRef.current?.show(), []);

  React.useEffect(() => {
    LanguageSheet.open = open;
  }, [open]);

  const pick = async (lng) => {
    try {
      await i18nReady;
      await i18n.changeLanguage(lng);
      dispatch(setLanguage(lng));
      await resilientStorage.setItem(LANG_KEY, lng);
      sheetRef.current?.hide();
    } catch (e) {
      console.warn("[LanguageSheet]", e?.message);
    }
  };

  return (
    <ActionSheet ref={sheetRef} gestureEnabled useBottomSafeAreaPadding>
      <View style={styles.container}>
        <Text style={styles.title}>{t("settings.language")}</Text>
        {["tr", "en"].map((lng) => (
          <TouchableOpacity
            key={lng}
            style={[styles.row, current === lng && styles.rowActive]}
            onPress={() => pick(lng)}
          >
            <Text style={styles.rowText}>
              {lng === "tr" ? t("settings.langTr") : t("settings.langEn")}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ActionSheet>
  );
}

LanguageSheet.open = () => {};

const styles = StyleSheet.create({
  container: { padding: scale(20), paddingBottom: scale(36) },
  title: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: colors.primary,
    marginBottom: scale(16),
    textAlign: "center",
  },
  row: {
    padding: scale(14),
    borderRadius: scale(10),
    marginBottom: scale(8),
    backgroundColor: colors.sheetBg,
  },
  rowActive: { borderWidth: 2, borderColor: colors.accent },
  rowText: { fontSize: moderateScale(16), color: colors.modalText },
});
