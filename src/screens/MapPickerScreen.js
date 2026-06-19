import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Keyboard,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useTranslation } from "react-i18next";
import { SafeAreaView } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { showAppMessage } from "../utils/showAppMessage";
import { FACULTY_REGION } from "../constants/map";
import colors from "../constants/colors";
import ScreenHeader from "../components/ScreenHeader";
import PrimaryButton from "../components/PrimaryButton";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { geocodeAddress } from "../utils/geocode";
import { radius, spacing } from "../constants/layout";

export default function MapPickerScreen({ navigation, route }) {
  const { t } = useTranslation();
  const { horizontalPadding, compact } = useResponsiveLayout();
  const onPick = route.params?.onPick;
  const mapRef = useRef(null);
  const [addressInput, setAddressInput] = useState("");
  const [searching, setSearching] = useState(false);
  const [coord, setCoord] = useState({
    latitude: FACULTY_REGION.latitude,
    longitude: FACULTY_REGION.longitude,
  });

  const focusMap = (nextCoord, delta = 0.012) => {
    const region = {
      ...nextCoord,
      latitudeDelta: delta,
      longitudeDelta: delta,
    };
    mapRef.current?.animateToRegion(region, 400);
  };

  const searchAddress = async () => {
    Keyboard.dismiss();
    if (!addressInput.trim()) {
      showAppMessage({ message: t("media.addressRequired"), type: "warning" });
      return;
    }
    setSearching(true);
    const found = await geocodeAddress(addressInput);
    if (!found) {
      showAppMessage({ message: t("media.addressNotFound"), type: "warning" });
    } else {
      setCoord(found);
      focusMap(found);
      setAddressInput("");
      showAppMessage({ message: t("media.addressFound"), type: "success" });
    }
    setSearching(false);
  };

  const confirm = () => {
    onPick?.(coord, addressInput.trim() || null);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScreenHeader title={t("map.title")} />
      <View style={[styles.searchBar, { paddingHorizontal: horizontalPadding }]}>
        <Text style={styles.searchLabel}>{t("media.addressLabel")}</Text>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.addressInput}
            value={addressInput}
            onChangeText={setAddressInput}
            placeholder={t("media.addressPlaceholder")}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            onSubmitEditing={searchAddress}
          />
          {searching ? (
            <ActivityIndicator color={colors.accent} style={styles.spinner} />
          ) : (
            <PrimaryButton
              title={t("media.addressSearch")}
              iconName="search"
              variant="secondary"
              onPress={searchAddress}
            />
          )}
        </View>
        <Text style={styles.mapTip}>{t("map.pickHint")}</Text>
      </View>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={FACULTY_REGION}
        onPress={(e) => setCoord(e.nativeEvent.coordinate)}
      >
        <Marker coordinate={coord} />
      </MapView>
      <View
        style={[
          styles.bar,
          {
            paddingHorizontal: horizontalPadding,
            paddingBottom: compact ? spacing.sm : spacing.md,
          },
        ]}
      >
        <Text style={styles.hint}>{t("media.confirmLocation")}</Text>
        <Text style={styles.coords}>
          {coord.latitude.toFixed(5)}, {coord.longitude.toFixed(5)}
        </Text>
        <PrimaryButton
          title={t("common.save")}
          iconName="checkmark"
          variant="primary"
          onPress={confirm}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.primary },
  searchBar: {
    paddingTop: verticalScale(4),
    paddingBottom: verticalScale(8),
    backgroundColor: colors.secondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  searchLabel: {
    color: colors.textSecondary,
    fontSize: moderateScale(12),
    marginBottom: verticalScale(6),
  },
  searchRow: { gap: verticalScale(8) },
  addressInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.textPrimary,
    fontSize: moderateScale(15),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
    backgroundColor: colors.primary,
  },
  spinner: { alignSelf: "center", marginVertical: verticalScale(8) },
  mapTip: {
    color: colors.textMuted,
    fontSize: moderateScale(11),
    marginTop: verticalScale(8),
    lineHeight: moderateScale(16),
  },
  map: { flex: 1 },
  bar: {
    paddingTop: spacing.md,
    backgroundColor: colors.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  hint: {
    color: colors.textSecondary,
    marginBottom: verticalScale(4),
    fontSize: moderateScale(12),
  },
  coords: {
    color: colors.accent,
    fontSize: moderateScale(11),
    fontWeight: "600",
    marginBottom: verticalScale(10),
  },
});
