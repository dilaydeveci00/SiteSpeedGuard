import { showAppMessage } from "./showAppMessage";

/**
 * Kullanıcı dostu toast — başlık i18n, gövde açıklama veya hata detayı.
 */
export function showAppToast(t, key, type = "danger", errorDetail) {
  const title = t(`errors.${key}.title`, { defaultValue: t("common.error") });
  const body = t(`errors.${key}.body`, { defaultValue: "" });
  showAppMessage({
    message: title,
    description: errorDetail || body || undefined,
    type,
  });
}

export function resolveVideoRecordError(error) {
  const msg = String(error?.message ?? error ?? "").toLowerCase();
  const code = String(error?.code ?? "").toLowerCase();

  if (msg.includes("permission") || code.includes("permission")) {
    return "cameraPermission";
  }
  if (msg.includes("microphone") || msg.includes("audio")) {
    return "microphonePermission";
  }
  if (msg.includes("recording") && msg.includes("progress")) {
    return "recordingInProgress";
  }
  if (msg.includes("cancel") || msg.includes("abort")) {
    return "recordingCancelled";
  }
  if (msg.includes("not ready") || msg.includes("unavailable")) {
    return "cameraUnavailable";
  }
  return "videoRecordFailed";
}

export function resolveVideoAnalysisError(error) {
  const msg = String(error?.message ?? error ?? "");

  if (msg === "VIDEO_NO_MOTION" || msg.includes("VIDEO_NO_MOTION")) {
    return "videoNoMotion";
  }
  if (msg === "VIDEO_UNRELIABLE" || msg.includes("VIDEO_UNRELIABLE")) {
    return "videoUnreliable";
  }
  if (msg.includes("thumbnail") || msg.includes("video") && msg.includes("read")) {
    return "videoReadFailed";
  }
  if (msg.includes("decode") || msg.includes("jpeg")) {
    return "videoProcessFailed";
  }
  return "videoAnalyzeFailed";
}
