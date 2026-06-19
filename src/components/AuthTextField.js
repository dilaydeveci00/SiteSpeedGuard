import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import colors from "../constants/colors";
import { radius } from "../constants/layout";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";

export default function AuthTextField({
  label,
  iconName,
  error,
  secureTextEntry,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(!!secureTextEntry);
  const { height, isLandscape } = useResponsiveLayout();
  const compact = height < 740 || isLandscape;

  const sizes = useMemo(
    () => ({
      label: moderateScale(compact ? 11 : 12),
      input: moderateScale(compact ? 14 : 15),
      icon: scale(compact ? 17 : 18),
      minH: verticalScale(compact ? 42 : 46),
      mb: verticalScale(compact ? 8 : 10),
    }),
    [compact]
  );

  return (
    <View style={[styles.wrap, { marginBottom: sizes.mb }]}>
      {label ? (
        <Text style={[styles.label, { fontSize: sizes.label }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.field,
          { minHeight: sizes.minH, paddingHorizontal: scale(compact ? 12 : 14) },
          focused && styles.fieldFocused,
          error && styles.fieldError,
        ]}
      >
        {iconName ? (
          <Ionicons
            name={iconName}
            size={sizes.icon}
            color={focused ? colors.accent : colors.textMuted}
            style={styles.icon}
          />
        ) : null}
        <TextInput
          {...inputProps}
          style={[styles.input, { fontSize: sizes.input }]}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={secureTextEntry && hidden}
          onFocus={(e) => {
            setFocused(true);
            inputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            inputProps.onBlur?.(e);
          }}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setHidden((v) => !v)}
            hitSlop={8}
            accessibilityRole="button"
          >
            <Ionicons
              name={hidden ? "eye-outline" : "eye-off-outline"}
              size={sizes.icon}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={[styles.err, { fontSize: moderateScale(compact ? 10 : 11) }]}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {},
  label: {
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: verticalScale(4),
    letterSpacing: 0.3,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fieldFocused: {
    borderColor: colors.accent,
    backgroundColor: colors.card,
  },
  fieldError: { borderColor: colors.danger },
  icon: { marginRight: scale(8) },
  input: {
    flex: 1,
    color: colors.textPrimary,
    paddingVertical: verticalScale(8),
  },
  err: {
    color: colors.danger,
    marginTop: verticalScale(3),
    marginLeft: scale(4),
  },
});
