import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { CameraView } from "expo-camera";
import { useVideoCapturePermissions } from "../hooks/useVideoCapturePermissions";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { useNavigation } from "@react-navigation/native";
import { moderateScale, verticalScale } from "react-native-size-matters";
import colors from "../constants/colors";
import { analyzeVideoSpeed } from "../services/speedAnalysis";
import { measurementService } from "../services/measurementService";
import ScreenHeader from "../components/ScreenHeader";
import ScreenLayout from "../components/ScreenLayout";
import PrimaryButton from "../components/PrimaryButton";
import CameraPermissionGate from "../components/CameraPermissionGate";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import {
  showAppToast,
  resolveVideoRecordError,
  resolveVideoAnalysisError,
} from "../utils/showAppToast";
import { sharedStyles } from "../constants/theme";
import { radius } from "../constants/layout";

export default function VideoAnalysisScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const user = useSelector((s) => s.auth.user);
  const refDistance = useSelector((s) => s.settings.referenceDistanceMeters);
  const { height, isLandscape, stackGap } = useResponsiveLayout();
  const cameraHeight = isLandscape
    ? Math.min(height * 0.45, verticalScale(220))
    : Math.min(height * 0.38, verticalScale(280));
  const {
    camera: cameraPerm,
    mic: micPerm,
    loading: permLoading,
    ready: permReady,
    refresh: refreshPermissions,
    requestAll,
  } = useVideoCapturePermissions();
  const [recording, setRecording] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeProgress, setAnalyzeProgress] = useState(null);
  const [videoUri, setVideoUri] = useState(null);
  const cameraRef = useRef(null);
  const recordPromiseRef = useRef(null);

  const ensureCamera = async () => {
    if (permReady) return true;
    const res = await requestAll();
    return res.camera?.granted && res.mic?.granted;
  };

  const startRecord = async () => {
    if (!(await ensureCamera()) || !cameraRef.current) {
      showAppToast(t, "cameraUnavailable", "warning");
      return;
    }
    if (recording) {
      showAppToast(t, "recordingInProgress", "warning");
      return;
    }
    try {
      setRecording(true);
      recordPromiseRef.current = cameraRef.current.recordAsync({
        maxDuration: 8,
      });
    } catch (e) {
      setRecording(false);
      showAppToast(t, resolveVideoRecordError(e), "danger");
    }
  };

  const stopRecord = async () => {
    if (!cameraRef.current || !recording) {
      showAppToast(t, "recordingInProgress", "warning");
      return;
    }
    try {
      cameraRef.current.stopRecording();
      const video = await recordPromiseRef.current;
      if (video?.uri) {
        setVideoUri(video.uri);
        showAppToast(t, "videoSaved", "success");
      }
    } catch (e) {
      showAppToast(t, resolveVideoRecordError(e), "danger");
    } finally {
      setRecording(false);
      recordPromiseRef.current = null;
    }
  };

  const runAnalysis = async () => {
    if (!videoUri || !user?.uid) return;
    setAnalyzing(true);
    setAnalyzeProgress(0);
    try {
      const analysis = await analyzeVideoSpeed(videoUri, refDistance, (pct) =>
        setAnalyzeProgress(pct)
      );
      const payload = {
        speed: analysis.speedKmh,
        vehicleType: t("video.title"),
        date: new Date().toISOString(),
        videoUri,
        analysis,
      };
      await measurementService.create(user.uid, payload);
      navigation.navigate("Result", {
        speed: analysis.speedKmh,
        vehicleType: t("video.title"),
        videoUri,
        analysis,
      });
    } catch (e) {
      showAppToast(t, resolveVideoAnalysisError(e), "danger");
    } finally {
      setAnalyzing(false);
      setAnalyzeProgress(null);
    }
  };

  if (permLoading) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t("video.title")} />
        <ActivityIndicator color={colors.accent} style={styles.loader} />
      </View>
    );
  }

  if (!permReady) {
    return (
      <View style={styles.root}>
        <ScreenHeader title={t("video.title")} />
        <CameraPermissionGate
          cameraGranted={cameraPerm?.granted}
          micGranted={micPerm?.granted}
          cameraCanAskAgain={cameraPerm?.canAskAgain}
          micCanAskAgain={micPerm?.canAskAgain}
          onRequest={async () => {
            await requestAll();
            await refreshPermissions();
          }}
          onRefresh={refreshPermissions}
        />
      </View>
    );
  }

  return (
    <View style={styles.root}>
      <ScreenHeader title={t("video.title")} subtitle={t("video.hint", { m: refDistance })} />
      <ScreenLayout scroll={isLandscape}>
        <View
          style={[
            sharedStyles.card,
            styles.cameraWrap,
            { height: cameraHeight },
          ]}
        >
          <CameraView ref={cameraRef} style={styles.camera} facing="back" mode="video" />
        </View>

        {videoUri ? (
          <Text style={styles.ready}>{t("video.ready")}</Text>
        ) : null}

        <View style={[styles.actions, { gap: stackGap }]}>
          {!recording ? (
            <PrimaryButton
              title={t("video.record")}
              iconName="videocam"
              variant="danger"
              onPress={startRecord}
            />
          ) : (
            <PrimaryButton
              title={t("video.stop")}
              iconName="stop-circle"
              variant="danger"
              onPress={stopRecord}
            />
          )}

          <PrimaryButton
            title={t("video.analyze")}
            iconName="speedometer-outline"
            variant="primary"
            onPress={runAnalysis}
            disabled={!videoUri || analyzing}
            loading={analyzing}
          />
        </View>

        {analyzing ? (
          <View style={styles.analyzingWrap}>
            <ActivityIndicator color={colors.accent} size="small" />
            <Text style={styles.analyzing}>
              {analyzeProgress != null
                ? t("video.analyzingProgress", { pct: analyzeProgress })
                : t("video.analyzing")}
            </Text>
            <Text style={styles.analyzingHint}>{t("video.analyzingHint")}</Text>
          </View>
        ) : null}
      </ScreenLayout>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  loader: { marginTop: verticalScale(40) },
  cameraWrap: {
    padding: 0,
    overflow: "hidden",
    marginBottom: verticalScale(12),
  },
  camera: { flex: 1, borderRadius: radius.md },
  ready: {
    color: colors.success,
    marginBottom: verticalScale(10),
    fontSize: moderateScale(13),
    fontWeight: "600",
    textAlign: "center",
  },
  actions: {},
  analyzingWrap: {
    alignItems: "center",
    marginTop: verticalScale(12),
    gap: verticalScale(6),
  },
  analyzing: {
    color: colors.accent,
    textAlign: "center",
    fontSize: moderateScale(13),
    fontWeight: "600",
  },
  analyzingHint: {
    color: colors.textMuted,
    textAlign: "center",
    fontSize: moderateScale(11),
    paddingHorizontal: moderateScale(12),
  },
});
