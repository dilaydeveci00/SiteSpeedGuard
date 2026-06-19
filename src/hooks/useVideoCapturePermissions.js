import { useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  useCameraPermissions,
  useMicrophonePermissions,
} from "expo-camera";

/**
 * Kamera + mikrofon (video kaydı). Ekrana dönünce OS izinlerini yeniden okur —
 * Expo Go'da ayarlardan açılmış izinler bazen hook'ta gecikmeli görünür.
 */
export function useVideoCapturePermissions() {
  const [camera, requestCamera, refreshCamera] = useCameraPermissions();
  const [mic, requestMic, refreshMic] = useMicrophonePermissions();

  const refresh = useCallback(async () => {
    await Promise.all([refreshCamera(), refreshMic()]);
  }, [refreshCamera, refreshMic]);

  const requestAll = useCallback(async () => {
    let cam = camera;
    if (!cam?.granted) {
      cam = await requestCamera();
    }
    let microphone = mic;
    if (!microphone?.granted) {
      microphone = await requestMic();
    }
    return {
      camera: cam,
      mic: microphone,
      granted: Boolean(cam?.granted && microphone?.granted),
    };
  }, [camera, mic, requestCamera, requestMic]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const loading = camera === null || mic === null;
  const ready = Boolean(camera?.granted && mic?.granted);

  return {
    camera,
    mic,
    loading,
    ready,
    refresh,
    requestAll,
  };
}
