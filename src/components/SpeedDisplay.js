import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { scale } from "react-native-size-matters";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import colors from "../constants/colors";

const SpeedDisplay = ({ speed = 0, vehicleType }) => {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons
        name="speedometer"
        size={scale(60)}
        color={colors.success}
      />
      <Text style={styles.speedText}>
        {speed} {t("common.speedUnit")}
      </Text>
      <Text style={styles.vehicleText}>{vehicleType}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: scale(20),
    backgroundColor: colors.secondary,
    borderRadius: scale(15),
    margin: scale(10),
  },
  speedText: {
    fontSize: scale(48),
    fontWeight: "bold",
    color: colors.success,
    marginVertical: scale(5),
  },
  vehicleText: {
    fontSize: scale(18),
    color: colors.textLight,
  },
});

export default SpeedDisplay;
