import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { Video } from "expo-av";
import { useTranslation } from "react-i18next";
import { scale } from "react-native-size-matters";
import colors from "../constants/colors";

export default function CameraPreview({ imageUri, videoUri, posterUri }) {
  const { t } = useTranslation();
  const thumb = posterUri || imageUri;

  return (
    <View style={styles.previewContainer}>
      {videoUri ? (
        <Video
          source={{ uri: videoUri }}
          style={styles.previewImage}
          resizeMode="cover"
          useNativeControls
          shouldPlay={false}
          isLooping={false}
          posterSource={thumb ? { uri: thumb } : undefined}
        />
      ) : thumb ? (
        <Image source={{ uri: thumb }} style={styles.previewImage} />
      ) : (
        <Text style={styles.noImageText}>{t("result.noPreview")}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  previewContainer: {
    height: scale(220),
    backgroundColor: colors.secondary,
    borderRadius: scale(15),
    overflow: "hidden",
    marginVertical: scale(15),
    justifyContent: "center",
    alignItems: "center",
  },
  previewImage: { width: "100%", height: "100%" },
  noImageText: {
    color: colors.textSecondary,
    fontSize: scale(14),
    textAlign: "center",
    padding: scale(16),
  },
});
