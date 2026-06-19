import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { moderateScale } from "react-native-size-matters";
import colors from "../constants/colors";
import { sharedStyles } from "../constants/theme";

export default function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.wrap}>
      <Text style={sharedStyles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sub}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: moderateScale(14), marginTop: moderateScale(4) },
  sub: { fontSize: moderateScale(13), color: colors.textMuted, marginTop: 4 },
});
