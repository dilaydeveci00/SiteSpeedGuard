import { showMessage } from "react-native-flash-message";
import { moderateScale } from "react-native-size-matters";

export const FLASH_DEFAULTS = {
  duration: 2600,
  floating: true,
  position: "bottom",
  style: {
    borderRadius: 10,
    marginHorizontal: 14,
    paddingVertical: 8,
    paddingHorizontal: 12,
    minHeight: 42,
    maxHeight: 88,
  },
  titleStyle: {
    fontSize: moderateScale(13),
    fontWeight: "700",
    lineHeight: moderateScale(17),
  },
  textStyle: {
    fontSize: moderateScale(11),
    lineHeight: moderateScale(15),
    marginTop: 2,
  },
};

/** Kullanıcıya gösterilecek kısa hata metni (ham stack değil) */
export function formatErrorDetail(error) {
  if (!error) return "";
  if (typeof error === "string") return error.trim();
  const parts = [error.message, error.code].filter(Boolean);
  const unique = [...new Set(parts)];
  return unique.join(" · ").trim();
}

export function showAppMessage({
  message,
  description,
  type = "info",
  duration = FLASH_DEFAULTS.duration,
}) {
  showMessage({
    message,
    description: description?.trim() || undefined,
    type,
    duration,
    position: FLASH_DEFAULTS.position,
    floating: FLASH_DEFAULTS.floating,
    style: FLASH_DEFAULTS.style,
    titleStyle: FLASH_DEFAULTS.titleStyle,
    textStyle: FLASH_DEFAULTS.textStyle,
    hideOnPress: true,
  });
}

export function showAppSuccess(t, description) {
  showAppMessage({
    message: t("common.success"),
    description,
    type: "success",
  });
}

export function showAppWarning(t, messageKey, description) {
  showAppMessage({
    message: t(messageKey),
    description,
    type: "warning",
  });
}

export function showAppError(t, error, titleKey = "common.error") {
  const detail = formatErrorDetail(error);
  showAppMessage({
    message: t(titleKey),
    description: detail || t("common.errorUnknown"),
    type: "danger",
  });
}

export function showAppPhotoSaveError(t, error) {
  const detail = formatErrorDetail(error);
  showAppMessage({
    message: t("errors.photoSaveFailed.title"),
    description: detail || t("errors.photoSaveFailed.body"),
    type: "danger",
  });
}
