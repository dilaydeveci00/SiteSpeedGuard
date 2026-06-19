import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  StyleSheet,
  Image,
  Text,
  TextInput,
  ActivityIndicator,
  Keyboard,
  Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import {
  showAppMessage,
  showAppSuccess,
  showAppPhotoSaveError,
  showAppError,
} from "../utils/showAppMessage";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import ScreenLayout from "../components/ScreenLayout";
import ScreenHeader from "../components/ScreenHeader";
import SectionHeader from "../components/SectionHeader";
import PrimaryButton from "../components/PrimaryButton";
import StatusCard from "../components/StatusCard";
import colors from "../constants/colors";
import { FACULTY_REGION } from "../constants/map";
import { mediaService } from "../services/mediaService";
import { captureMapPreview } from "../utils/captureMapPreview";
import { geocodeAddress } from "../utils/geocode";
import { resolveLocationLabel } from "../utils/locationLabel";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { radius } from "../constants/layout";

export default function CameraLocationScreen({ navigation }) {
  const { t } = useTranslation();
  const {
    cardWidth,
    mapPreviewHeight,
    photoPreviewHeight,
    stackGap,
  } = useResponsiveLayout();
  const user = useSelector((s) => s.auth.user);
  const [photoUri, setPhotoUri] = useState(null);
  const [location, setLocation] = useState(null);
  const [locationLabel, setLocationLabel] = useState(null);
  const [addressInput, setAddressInput] = useState("");
  const [addressSearching, setAddressSearching] = useState(false);
  const [mapPreviewUri, setMapPreviewUri] = useState(null);
  const mapRef = useRef(null);

  const previewRegion = location
    ? { ...location, latitudeDelta: 0.006, longitudeDelta: 0.006 }
    : FACULTY_REGION;

  const persist = useCallback(
    async (patch) => {
      if (!user?.uid) return;
      try {
        await mediaService.save(user.uid, {
          photoUri:
            patch.photoUri !== undefined ? patch.photoUri : photoUri,
          locationLat: patch.location?.latitude ?? location?.latitude,
          locationLng: patch.location?.longitude ?? location?.longitude,
          mapPreviewUri:
            patch.mapPreviewUri !== undefined
              ? patch.mapPreviewUri
              : mapPreviewUri,
          locationLabel: patch.locationLabel ?? locationLabel,
        });
        showAppSuccess(t);
      } catch (e) {
        showAppPhotoSaveError(t, e);
      }
    },
    [user?.uid, photoUri, location, mapPreviewUri, locationLabel, t]
  );

  const saveMapSnapshot = useCallback(
    async (coord, label, currentPhoto) => {
      if (!coord || !user?.uid) return false;
      const region = {
        ...coord,
        latitudeDelta: 0.006,
        longitudeDelta: 0.006,
      };
      let previewUri = mapPreviewUri;
      try {
        await new Promise((r) => setTimeout(r, 400));
        const captured = await captureMapPreview(mapRef, region);
        if (captured) {
          previewUri = captured;
          setMapPreviewUri(captured);
        }
      } catch (e) {
        console.warn("[CameraLocation] snapshot:", e?.message);
      }
      try {
        await mediaService.save(user.uid, {
          photoUri: currentPhoto ?? photoUri,
          locationLat: coord.latitude,
          locationLng: coord.longitude,
          mapPreviewUri: previewUri ?? null,
          locationLabel: label,
        });
        return true;
      } catch (e) {
        console.warn("[CameraLocation] save:", e?.message);
        return false;
      }
    },
    [user?.uid, photoUri, mapPreviewUri]
  );

  useEffect(() => {
    if (!user?.uid) return;
    let active = true;
    (async () => {
      try {
        const saved = await mediaService.load(user.uid);
        if (!active) return;
        if (saved?.photoUri) setPhotoUri(saved.photoUri);
        if (saved?.locationLat != null) {
          const coord = {
            latitude: saved.locationLat,
            longitude: saved.locationLng,
          };
          setLocation(coord);
          if (saved.locationLabel) {
            setLocationLabel(saved.locationLabel);
          } else {
            const label = await resolveLocationLabel(coord, t);
            if (active) setLocationLabel(label);
          }
        }
        if (saved?.mapPreviewUri) setMapPreviewUri(saved.mapPreviewUri);
      } catch (e) {
        console.warn("[CameraLocation] load:", e?.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [user?.uid, t]);

  const takePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        showAppMessage({
          message: t("video.permission"),
          type: "warning",
        });
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
      if (!result.canceled) {
        const uri = result.assets[0].uri;
        setPhotoUri(uri);
        await persist({ photoUri: uri });
      }
    } catch (e) {
      console.warn("[CameraLocation] photo:", e?.message);
      showAppPhotoSaveError(t, e);
    }
  };

  const applyLocation = async (coord, customLabel, { clearAddress } = {}) => {
    const label = await resolveLocationLabel(coord, t, customLabel);
    setLocation(coord);
    setLocationLabel(label);
    if (clearAddress) setAddressInput("");
    const persisted = await saveMapSnapshot(coord, label, photoUri);
    showAppMessage({
      message: persisted ? t("common.success") : t("media.locationSaveWarn"),
      type: persisted ? "success" : "warning",
    });
  };

  const searchByAddress = async () => {
    Keyboard.dismiss();
    if (!addressInput.trim()) {
      showAppMessage({ message: t("media.addressRequired"), type: "warning" });
      return;
    }
    setAddressSearching(true);
    const query = addressInput.trim();
    const found = await geocodeAddress(query);
    if (!found) {
      showAppMessage({ message: t("media.addressNotFound"), type: "warning" });
      setAddressSearching(false);
      return;
    }
    await applyLocation(found, query, { clearAddress: true });
    setAddressSearching(false);
  };

  const removePhoto = () => {
    Alert.alert(t("media.removePhotoTitle"), t("media.removePhotoConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("media.removePhoto"),
        style: "destructive",
        onPress: async () => {
          if (!user?.uid) return;
          const previous = photoUri;
          setPhotoUri(null);
          try {
            await mediaService.save(user.uid, {
              photoUri: null,
              locationLat: location?.latitude ?? null,
              locationLng: location?.longitude ?? null,
              mapPreviewUri: mapPreviewUri ?? null,
              locationLabel: locationLabel ?? null,
            });
            showAppMessage({ message: t("media.photoRemoved"), type: "success" });
          } catch (e) {
            setPhotoUri(previous);
            showAppPhotoSaveError(t, e);
          }
        },
      },
    ]);
  };

  const openMap = () => {
    navigation.getParent()?.navigate("MapPicker", {
      onPick: async (coord, addressLabel) => {
        await applyLocation(coord, addressLabel);
      },
    });
  };

  const useGps = async () => {
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return;
      const pos = await Location.getCurrentPositionAsync({});
      await applyLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
    } catch (e) {
      showAppError(t, e);
    }
  };

  return (
    <View style={styles.root}>
      <ScreenHeader title={t("drawer.media")} subtitle={t("media.screenHint")} />
      <View style={styles.flex}>
        <ScreenLayout>
          <SectionHeader
            title={t("media.photoSection")}
            subtitle={t("media.photoSectionHint")}
          />

          <StatusCard
            icon="camera"
            title={t("media.photoInfoTitle")}
            description={t("media.photoInfoDesc")}
            value={photoUri ? t("media.photoSaved") : t("media.photoEmpty")}
            active={!!photoUri}
          />

          {photoUri ? (
            <>
              <View
                style={[
                  styles.photoBox,
                  {
                    width: cardWidth,
                    height: photoPreviewHeight,
                    alignSelf: "center",
                  },
                ]}
              >
                <Image source={{ uri: photoUri }} style={styles.photo} />
              </View>
              <View style={[styles.photoActions, { gap: stackGap }]}>
                <PrimaryButton
                  title={t("media.updatePhoto")}
                  iconName="camera"
                  onPress={takePhoto}
                />
                <PrimaryButton
                  title={t("media.removePhoto")}
                  iconName="trash-outline"
                  variant="danger"
                  onPress={removePhoto}
                />
              </View>
            </>
          ) : (
            <PrimaryButton
              title={t("media.newPhoto")}
              iconName="camera"
              onPress={takePhoto}
            />
          )}

          <View style={styles.divider} />

          <SectionHeader
            title={t("media.locationSection")}
            subtitle={t("media.locationSectionHint")}
          />

          <StatusCard
            icon="map-marker-radius"
            title={t("media.locationInfoTitle")}
            description={t("media.locationInfoDesc")}
            value={locationLabel ?? t("media.locationEmpty")}
            active={!!location}
          />

          <View
            style={[
              styles.mapWrap,
              {
                width: cardWidth,
                height: mapPreviewHeight,
                alignSelf: "center",
              },
            ]}
          >
            {mapPreviewUri ? (
              <Image source={{ uri: mapPreviewUri }} style={styles.mapImage} />
            ) : (
              <MapView
                style={styles.map}
                region={previewRegion}
                scrollEnabled={false}
                zoomEnabled={false}
                pitchEnabled={false}
                rotateEnabled={false}
              >
                {location && <Marker coordinate={location} />}
              </MapView>
            )}
            <MapView
              ref={mapRef}
              style={styles.mapCapture}
              region={previewRegion}
              pointerEvents="none"
            >
              {location && <Marker coordinate={location} />}
            </MapView>
          </View>

          {!location ? (
            <Text style={styles.mapHint}>{t("media.mapHint")}</Text>
          ) : null}

          <Text style={styles.fieldLabel}>{t("media.addressLabel")}</Text>
          <TextInput
            style={styles.addressInput}
            value={addressInput}
            onChangeText={setAddressInput}
            placeholder={t("media.addressPlaceholder")}
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            onSubmitEditing={searchByAddress}
          />
          {addressSearching ? (
            <ActivityIndicator
              color={colors.accent}
              style={styles.addressSpinner}
            />
          ) : (
            <PrimaryButton
              title={t("media.addressSearch")}
              iconName="search"
              variant="primary"
              onPress={searchByAddress}
            />
          )}

          <View style={[styles.actionsColumn, { gap: stackGap }]}>
            <PrimaryButton
              title={t("media.mapPick")}
              iconName="map"
              variant="secondary"
              onPress={openMap}
            />
            <PrimaryButton
              title={t("media.gpsLocation")}
              iconName="locate"
              variant="secondary"
              onPress={useGps}
            />
          </View>
        </ScreenLayout>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  flex: { flex: 1 },
  photoBox: {
    overflow: "hidden",
    marginBottom: verticalScale(12),
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  photo: { width: "100%", height: "100%" },
  photoActions: {
    width: "100%",
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: verticalScale(16),
  },
  mapWrap: {
    borderRadius: radius.lg,
    overflow: "hidden",
    marginBottom: verticalScale(10),
    borderWidth: 1,
    borderColor: colors.border,
  },
  map: { flex: 1 },
  mapImage: { width: "100%", height: "100%" },
  mapCapture: {
    position: "absolute",
    width: 400,
    height: 280,
    left: -9999,
    opacity: 0,
  },
  mapHint: {
    color: colors.textMuted,
    fontSize: moderateScale(11),
    textAlign: "center",
    marginBottom: verticalScale(12),
    lineHeight: moderateScale(16),
  },
  fieldLabel: {
    color: colors.textSecondary,
    fontSize: moderateScale(12),
    marginBottom: verticalScale(6),
  },
  addressInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    color: colors.textPrimary,
    fontSize: moderateScale(15),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(14),
    backgroundColor: colors.secondary,
    marginBottom: verticalScale(10),
  },
  addressSpinner: { marginBottom: verticalScale(12) },
  actionsColumn: {
    marginTop: verticalScale(8),
    flexDirection: "column",
    width: "100%",
  },
});
