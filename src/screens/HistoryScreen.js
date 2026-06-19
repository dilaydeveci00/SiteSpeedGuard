import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  Modal,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, moderateScale, verticalScale } from "react-native-size-matters";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import { measurementService } from "../services/measurementService";
import MeasurementCard from "../components/MeasurementCard";
import LoadingSpinner from "../components/LoadingSpinner";
import PrimaryButton from "../components/PrimaryButton";
import { useResponsiveLayout } from "../hooks/useResponsiveLayout";
import colors from "../constants/colors";
import { sharedStyles, shadows } from "../constants/theme";
import { radius, spacing } from "../constants/layout";

export default function HistoryScreen() {
  const navigation = useNavigation();
  const { t } = useTranslation();
  const { contentMaxWidth, horizontalPadding, insets, isLandscape } =
    useResponsiveLayout();
  const user = useSelector((s) => s.auth.user);
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editSpeed, setEditSpeed] = useState("");
  const [editVehicle, setEditVehicle] = useState("");

  const listPad = {
    paddingHorizontal: horizontalPadding,
    paddingBottom: Math.max(insets.bottom, 12) + (isLandscape ? 72 : 88),
    maxWidth: contentMaxWidth,
    width: "100%",
    alignSelf: "center",
  };

  const fetchData = async () => {
    if (!user?.uid) return;
    if (!refreshing) setLoading(true);
    try {
      const list = await measurementService.getAll(user.uid);
      setMeasurements(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, [user?.uid]);

  const deleteMeasurement = (item) => {
    Alert.alert(t("home.deleteTitle"), t("home.deleteConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await measurementService.remove(user.uid, item.id, item.localId);
            fetchData();
          } catch (e) {
            console.error(e);
          }
        },
      },
    ]);
  };

  const updateMeasurement = async () => {
    if (!selectedItem) return;
    try {
      await measurementService.update(
        user.uid,
        selectedItem.id,
        { speed: parseFloat(editSpeed), vehicleType: editVehicle },
        selectedItem.localId
      );
      setEditModalVisible(false);
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <SafeAreaView style={sharedStyles.screen} edges={["top"]}>
      <View
        style={[
          styles.header,
          {
            paddingHorizontal: horizontalPadding,
            paddingTop: verticalScale(8),
          },
        ]}
      >
        <Text style={styles.title}>{t("history.title")}</Text>
        <Text style={styles.subtitle}>
          {t("history.count", { count: measurements.length })}
        </Text>
      </View>

      {loading && !refreshing ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={measurements}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <MeasurementCard
              item={item}
              onPress={() =>
                navigation.navigate("Result", {
                  speed: item.speed,
                  vehicleType: item.vehicleType,
                })
              }
              onDelete={() => deleteMeasurement(item)}
              onUpdate={() => {
                setSelectedItem(item);
                setEditSpeed(item.speed.toString());
                setEditVehicle(item.vehicleType);
                setEditModalVisible(true);
              }}
            />
          )}
          contentContainerStyle={[styles.list, listPad]}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchData();
          }}
          ListEmptyComponent={
            <View style={[sharedStyles.card, styles.empty]}>
              <MaterialCommunityIcons
                name="database-off"
                size={scale(52)}
                color={colors.textMuted}
              />
              <Text style={styles.emptyText}>{t("home.empty")}</Text>
            </View>
          }
        />
      )}

      <Modal visible={!!editModalVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, shadows.strong, { maxWidth: contentMaxWidth - 48 }]}>
            <Text style={styles.modalTitle}>{t("home.editTitle")}</Text>
            <TextInput
              style={styles.input}
              value={editSpeed}
              onChangeText={setEditSpeed}
              keyboardType="numeric"
              placeholder={t("home.speedPlaceholder")}
              placeholderTextColor={colors.textMuted}
            />
            <TextInput
              style={styles.input}
              value={editVehicle}
              onChangeText={setEditVehicle}
              placeholder={t("home.vehiclePlaceholder")}
              placeholderTextColor={colors.textMuted}
            />
            <View style={styles.modalButtons}>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title={t("common.cancel")}
                  variant="outline"
                  onPress={() => setEditModalVisible(false)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <PrimaryButton
                  title={t("common.update")}
                  variant="accent"
                  onPress={updateMeasurement}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: "800",
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: moderateScale(13),
    color: colors.accent,
    marginTop: verticalScale(4),
    fontWeight: "600",
  },
  list: { paddingTop: spacing.md },
  empty: { alignItems: "center", paddingVertical: verticalScale(48), marginTop: verticalScale(40) },
  emptyText: {
    color: colors.textSecondary,
    fontSize: moderateScale(15),
    marginTop: verticalScale(12),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "center",
    padding: spacing.lg,
  },
  modalContent: {
    backgroundColor: colors.modalBg,
    borderRadius: radius.xl,
    padding: spacing.lg,
    width: "100%",
    alignSelf: "center",
  },
  modalTitle: {
    fontSize: moderateScale(20),
    fontWeight: "800",
    color: colors.modalText,
    textAlign: "center",
    marginBottom: verticalScale(20),
  },
  input: {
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
  modalButtons: { flexDirection: "row", gap: spacing.sm },
});
