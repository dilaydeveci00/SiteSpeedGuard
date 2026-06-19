import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ImageBackground,
  Image,
  Modal,
  Alert,
  RefreshControl,
  TouchableOpacity,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useTranslation } from "react-i18next";
import { useSelector, useDispatch } from "react-redux";
import resilientStorage from "../utils/resilientStorage";
import { WELCOME_KEY } from "../constants/storageKeys";
import { setHasSeenWelcome } from "../store/settingsSlice";

import LoadingSpinner from "../components/LoadingSpinner";
import MeasurementCard from "../components/MeasurementCard";
import PrimaryButton from "../components/PrimaryButton";
import { measurementService } from "../services/measurementService";
import colors from "../constants/colors";
import { fonts } from "../constants/fonts";
import { siteLogo } from "../assets/images";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import { shadows } from "../constants/theme";
import { radius, spacing } from "../constants/layout";

const BG_URI =
  "https://images.unsplash.com/photo-1541888946425-d81bb19480c5?q=80&w=2070&auto=format&fit=crop";

export default function HomeScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const user = useSelector((s) => s.auth.user);
  const hasSeenWelcome = useSelector((s) => s.settings.hasSeenWelcome);
  const { isLandscape, contentMaxWidth, horizontalPadding } = useResponsiveLayout();
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [newSpeed, setNewSpeed] = useState("");
  const [newVehicle, setNewVehicle] = useState("");

  const contentStyle = {
    paddingHorizontal: horizontalPadding,
    maxWidth: contentMaxWidth,
    width: "100%",
    alignSelf: "center",
    paddingBottom: verticalScale(isLandscape ? 80 : 100),
  };

  const fetchMeasurements = async () => {
    if (!user?.uid) return;
    if (!refreshing) setLoading(true);
    try {
      const list = await measurementService.getAll(user.uid);
      setMeasurements(list);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (!user?.uid) return;
    void fetchMeasurements();
  }, [user?.uid]);

  const openVideoAnalysis = () => {
    navigation.getParent()?.navigate("VideoAnalysis");
  };

  const handleSave = async () => {
    if (!newSpeed || !newVehicle) {
      Alert.alert(t("common.error"), t("home.fillFields"));
      return;
    }
    setLoading(true);
    try {
      const payload = {
        speed: parseFloat(newSpeed),
        vehicleType: newVehicle,
        date: new Date().toISOString(),
      };
      if (isEditing && selectedItem) {
        await measurementService.update(
          user.uid,
          selectedItem.id,
          payload,
          selectedItem.localId
        );
      } else {
        await measurementService.create(user.uid, payload);
      }
      setModalVisible(false);
      setNewSpeed("");
      setNewVehicle("");
      setIsEditing(false);
      setSelectedItem(null);
      fetchMeasurements();
    } catch (e) {
      Alert.alert(t("common.error"), t("home.saveFailed"));
    } finally {
      setLoading(false);
    }
  };

  const dismissWelcome = async () => {
    dispatch(setHasSeenWelcome(true));
    try {
      await resilientStorage.setItem(WELCOME_KEY, "1");
    } catch (e) {
      console.warn("[Home] welcome:", e?.message);
    }
  };

  const avgSpeed = measurements.length
    ? (
        measurements.reduce((acc, curr) => acc + curr.speed, 0) /
        measurements.length
      ).toFixed(1)
    : "0.0";

  return (
    <View style={styles.mainContainer}>
      <ImageBackground
        source={{ uri: BG_URI }}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      >
        <View style={styles.gradientOverlay} />
      </ImageBackground>

      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={!!refreshing}
              onRefresh={() => {
                setRefreshing(true);
                fetchMeasurements();
              }}
              tintColor={colors.textPrimary}
            />
          }
          contentContainerStyle={[styles.scrollContent, contentStyle]}
        >
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Image source={siteLogo} style={styles.logo} />
              <View>
                <Text style={[styles.brandName, { fontFamily: fonts.heading }]}>
                  {t("brandName")}
                  <Text style={{ color: colors.accent }}>{t("brandSuffix")}</Text>
                </Text>
                <Text style={styles.statusText}>{t("home.systemActiveLabel")}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.roundBtn}
              onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
              accessibilityLabel={t("home.openMenu")}
            >
              <MaterialCommunityIcons
                name="menu"
                size={scale(24)}
                color={colors.textPrimary}
              />
            </TouchableOpacity>
          </View>

          {!hasSeenWelcome ? (
            <View style={styles.welcomeBanner}>
              <Text style={styles.welcomeTitle}>{t("home.welcomeTitle")}</Text>
              <Text style={styles.welcomeText}>{t("home.welcomeMessage")}</Text>
              <TouchableOpacity style={styles.welcomeBtn} onPress={dismissWelcome}>
                <Text style={styles.welcomeBtnText}>{t("home.welcomeDismiss")}</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.glassCard}>
            <View style={styles.statLine}>
              <View style={styles.statItem}>
                <Text style={styles.statNum}>{measurements.length}</Text>
                <Text style={styles.statDesc}>{t("home.totalRecords")}</Text>
              </View>
              <View style={styles.vDivider} />
              <View style={styles.statItem}>
                <Text style={[styles.statNum, { color: colors.accent }]}>
                  {avgSpeed}
                </Text>
                <Text style={styles.statDesc}>{t("home.avgSpeed")}</Text>
              </View>
            </View>
          </View>

          <View style={[styles.buttonRow, isLandscape && { flexWrap: "wrap" }]}>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.success }]}
              onPress={openVideoAnalysis}
            >
              <Ionicons name="videocam" size={scale(20)} color={colors.white} />
              <Text style={styles.actionBtnText}>{t("home.videoScan")}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.info }]}
              onPress={() => {
                setIsEditing(false);
                setModalVisible(true);
              }}
            >
              <Ionicons name="add-circle" size={scale(20)} color={colors.white} />
              <Text style={styles.actionBtnText}>{t("home.manual")}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.sectionTitle}>{t("home.recent")}</Text>
          {loading && !refreshing && <LoadingSpinner />}

          {measurements.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialCommunityIcons
                name="clipboard-off-outline"
                size={scale(50)}
                color={colors.textMuted}
              />
              <Text style={styles.emptyText}>{t("home.empty")}</Text>
              <Text style={styles.emptyHint}>{t("home.emptyHint")}</Text>
            </View>
          ) : (
            measurements.slice(0, 8).map((item) => (
              <MeasurementCard
                key={item.id}
                item={item}
                onPress={() =>
                  navigation.navigate("Result", {
                    speed: item.speed,
                    vehicleType: item.vehicleType,
                  })
                }
                onDelete={() => {
                  Alert.alert(t("home.deleteTitle"), t("home.deleteConfirm"), [
                    { text: t("common.cancel"), style: "cancel" },
                    {
                      text: t("common.delete"),
                      style: "destructive",
                      onPress: async () => {
                        try {
                          await measurementService.remove(
                            user.uid,
                            item.id,
                            item.localId
                          );
                          fetchMeasurements();
                        } catch {
                          Alert.alert(t("common.error"), t("home.deleteFailed"));
                        }
                      },
                    },
                  ]);
                }}
                onUpdate={() => {
                  setSelectedItem(item);
                  setNewSpeed(item.speed.toString());
                  setNewVehicle(item.vehicleType);
                  setIsEditing(true);
                  setModalVisible(true);
                }}
              />
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal visible={!!modalVisible} transparent animationType="fade">
        <View style={styles.mOverlay}>
          <View style={[styles.mContainer, shadows.strong, { maxWidth: contentMaxWidth - 48 }]}>
            <Text style={styles.mTitle}>
              {isEditing ? t("home.editTitle") : t("home.newTitle")}
            </Text>
            <TextInput
              style={styles.mInput}
              placeholder={t("home.speedPlaceholder")}
              placeholderTextColor={colors.textMuted}
              keyboardType="numeric"
              value={newSpeed}
              onChangeText={setNewSpeed}
            />
            <TextInput
              style={styles.mInput}
              placeholder={t("home.vehiclePlaceholder")}
              placeholderTextColor={colors.textMuted}
              value={newVehicle}
              onChangeText={setNewVehicle}
            />
            <View style={styles.mBtnRow}>
              <View style={styles.mBtnHalf}>
                <PrimaryButton
                  title={t("common.cancel")}
                  variant="outline"
                  onPress={() => setModalVisible(false)}
                />
              </View>
              <View style={styles.mBtnHalf}>
                <PrimaryButton
                  title={isEditing ? t("common.update") : t("home.save")}
                  variant="accent"
                  onPress={handleSave}
                  loading={loading}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: colors.primary },
  safeArea: { flex: 1 },
  gradientOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.glassOverlay,
  },
  scrollContent: { paddingTop: verticalScale(8) },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(24),
  },
  headerLeft: { flexDirection: "row", alignItems: "center", gap: scale(10), flex: 1 },
  logo: { width: scale(44), height: scale(44), borderRadius: scale(10) },
  brandName: {
    fontSize: moderateScale(24),
    fontWeight: "900",
    color: colors.textPrimary,
    letterSpacing: 0.5,
  },
  statusText: {
    color: colors.success,
    fontSize: moderateScale(11),
    fontWeight: "bold",
    marginTop: verticalScale(2),
  },
  roundBtn: {
    padding: scale(10),
    backgroundColor: colors.glassHighlight,
    borderRadius: scale(15),
  },
  welcomeBanner: {
    backgroundColor: colors.card,
    borderRadius: scale(16),
    padding: scale(16),
    marginBottom: verticalScale(16),
    borderWidth: 1,
    borderColor: colors.accent,
  },
  welcomeTitle: {
    color: colors.accent,
    fontSize: moderateScale(16),
    fontWeight: "800",
    marginBottom: verticalScale(6),
  },
  welcomeText: {
    color: colors.textSecondary,
    fontSize: moderateScale(13),
    lineHeight: moderateScale(20),
    marginBottom: verticalScale(12),
  },
  welcomeBtn: {
    alignSelf: "flex-start",
    backgroundColor: colors.accent,
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(10),
  },
  welcomeBtnText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: moderateScale(13),
  },
  glassCard: {
    backgroundColor: colors.card,
    borderRadius: scale(20),
    padding: scale(20),
    borderWidth: 1,
    borderColor: colors.glassBorder,
    marginBottom: verticalScale(20),
  },
  statLine: { flexDirection: "row", alignItems: "center" },
  statItem: { flex: 1, alignItems: "center" },
  statNum: {
    fontSize: moderateScale(28),
    fontWeight: "bold",
    color: colors.textPrimary,
  },
  statDesc: {
    fontSize: moderateScale(11),
    color: colors.textSecondary,
    marginTop: verticalScale(4),
    fontWeight: "600",
  },
  vDivider: {
    width: 1,
    height: "70%",
    backgroundColor: colors.glassHighlight,
    marginHorizontal: scale(10),
  },
  buttonRow: { flexDirection: "row", gap: scale(10), marginBottom: verticalScale(24) },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(15),
    borderRadius: scale(15),
    ...shadows.soft,
  },
  actionBtnText: {
    color: colors.textPrimary,
    fontWeight: "bold",
    marginLeft: scale(8),
    fontSize: moderateScale(12),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "bold",
    color: colors.textPrimary,
    marginBottom: verticalScale(15),
    letterSpacing: 0.5,
  },
  emptyBox: {
    paddingVertical: verticalScale(40),
    alignItems: "center",
    opacity: 0.7,
  },
  emptyText: {
    color: colors.textPrimary,
    fontSize: moderateScale(13),
    marginTop: verticalScale(15),
    fontWeight: "600",
  },
  emptyHint: {
    color: colors.textSecondary,
    fontSize: moderateScale(12),
    marginTop: scale(6),
    textAlign: "center",
  },
  mOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    padding: spacing.lg,
  },
  mContainer: {
    backgroundColor: colors.modalBg,
    borderRadius: radius.xl,
    padding: spacing.lg,
    width: "100%",
    alignSelf: "center",
  },
  mTitle: {
    fontSize: moderateScale(20),
    fontWeight: "800",
    color: colors.modalText,
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
  mInput: {
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: radius.md,
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(12),
    marginBottom: verticalScale(12),
    fontSize: moderateScale(16),
    color: colors.inputText,
    backgroundColor: colors.sheetBg,
  },
  mBtnRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  mBtnHalf: { flex: 1 },
});
