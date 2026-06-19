import React from "react";
import { Text, StyleSheet, Pressable, View } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useTranslation } from "react-i18next";
import { showAppMessage, showAppError } from "../../utils/showAppMessage";
import { moderateScale, verticalScale } from "react-native-size-matters";
import { auth } from "../../config/firebase";
import colors from "../../constants/colors";
import AuthLayout from "../../components/AuthLayout";
import AuthTextField from "../../components/AuthTextField";
import PrimaryButton from "../../components/PrimaryButton";

const schema = (t) =>
  yup.object({
    email: yup
      .string()
      .email(t("validation.email"))
      .required(t("validation.required")),
    password: yup
      .string()
      .min(6, t("validation.passwordMin"))
      .required(t("validation.required")),
  });

export default function LoginScreen({ navigation }) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema(t)),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (data) => {
    try {
      await signInWithEmailAndPassword(auth, data.email.trim(), data.password);
      showAppMessage({ message: t("auth.loginSuccess"), type: "success" });
    } catch (e) {
      showAppError(t, e);
    }
  };

  const footer = (
    <View style={styles.footerRow}>
      <Text style={styles.footerMuted}>{t("auth.noAccount")} </Text>
      <Pressable onPress={() => navigation.navigate("Register")}>
        <Text style={styles.footerLink}>{t("auth.register")}</Text>
      </Pressable>
    </View>
  );

  return (
    <AuthLayout
      title={t("auth.login")}
      subtitle={t("auth.loginHint")}
      footer={footer}
    >
      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, value, onBlur } }) => (
          <AuthTextField
            label={t("auth.email")}
            iconName="mail-outline"
            placeholder={t("auth.emailPlaceholder")}
            autoCapitalize="none"
            keyboardType="email-address"
            autoComplete="email"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, value, onBlur } }) => (
          <AuthTextField
            label={t("auth.password")}
            iconName="lock-closed-outline"
            placeholder={t("auth.passwordPlaceholder")}
            secureTextEntry
            autoComplete="password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <View style={styles.btnWrap}>
        <PrimaryButton
          title={t("auth.login")}
          iconName="log-in-outline"
          variant="accent"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  btnWrap: { marginTop: verticalScale(2) },
  footerRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center" },
  footerMuted: {
    color: colors.textSecondary,
    fontSize: moderateScale(12),
  },
  footerLink: {
    color: colors.accent,
    fontSize: moderateScale(12),
    fontWeight: "800",
  },
});
