import React from "react";
import { Text, StyleSheet, Pressable, View } from "react-native";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import {
  createUserWithEmailAndPassword,
  signOut,
} from "firebase/auth";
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
    confirmPassword: yup
      .string()
      .oneOf([yup.ref("password")], t("validation.passwordMatch"))
      .required(t("validation.required")),
  });

export default function RegisterScreen({ navigation }) {
  const { t } = useTranslation();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(schema(t)),
    defaultValues: { email: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (data) => {
    try {
      await createUserWithEmailAndPassword(
        auth,
        data.email.trim(),
        data.password
      );
      await signOut(auth);
      showAppMessage({
        message: t("auth.registerSuccess"),
        description: t("auth.registerSuccessHint"),
        type: "success",
        duration: 3600,
      });
      navigation.navigate("Login");
    } catch (e) {
      showAppError(t, e);
    }
  };

  const footer = (
    <View style={styles.footerRow}>
      <Text style={styles.footerMuted}>{t("auth.hasAccount")} </Text>
      <Pressable onPress={() => navigation.navigate("Login")}>
        <Text style={styles.footerLink}>{t("auth.login")}</Text>
      </Pressable>
    </View>
  );

  return (
    <AuthLayout
      title={t("auth.register")}
      subtitle={t("auth.registerHint")}
      showBack
      onBack={() => navigation.navigate("Login")}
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
            autoComplete="new-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, value, onBlur } }) => (
          <AuthTextField
            label={t("auth.confirmPassword")}
            iconName="shield-checkmark-outline"
            placeholder={t("auth.confirmPasswordPlaceholder")}
            secureTextEntry
            autoComplete="new-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <View style={styles.btnWrap}>
        <PrimaryButton
          title={t("auth.register")}
          iconName="person-add-outline"
          variant="accent"
          onPress={handleSubmit(onSubmit)}
          loading={isSubmitting}
        />
      </View>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  btnWrap: { marginTop: verticalScale(4) },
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
