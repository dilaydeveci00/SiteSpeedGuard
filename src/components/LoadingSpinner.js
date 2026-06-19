import React from "react";
import { View, ActivityIndicator, StyleSheet } from "react-native";
import { scale } from "react-native-size-matters";
import colors from "../constants/colors";

const LoadingSpinner = () => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.success} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});

export default LoadingSpinner;
