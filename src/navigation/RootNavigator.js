import React from "react";
import { ActivityIndicator, View, StyleSheet } from "react-native";
import { NavigationContainer, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSelector } from "react-redux";
import { useTranslation } from "react-i18next";

import LoginScreen from "../screens/auth/LoginScreen";
import RegisterScreen from "../screens/auth/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import HistoryScreen from "../screens/HistoryScreen";
import SettingsScreen from "../screens/SettingsScreen";
import ResultScreen from "../screens/ResultScreen";
import CameraLocationScreen from "../screens/CameraLocationScreen";
import VideoAnalysisScreen from "../screens/VideoAnalysisScreen";
import MapPickerScreen from "../screens/MapPickerScreen";
import colors from "../constants/colors";
import { useAuthListener } from "../hooks/useAuthListener";
import CustomTabBar from "../components/CustomTabBar";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const navigationTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.primary,
    card: colors.primary,
    text: colors.textPrimary,
    border: colors.border,
    notification: colors.danger,
  },
};

function MainTabs() {
  const { t } = useTranslation();
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      sceneContainerStyle={navStyles.scene}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = "home-outline";
          if (route.name === "History") {
            iconName = focused ? "history" : "history";
          } else if (route.name === "Settings") {
            iconName = focused ? "cog" : "cog-outline";
          } else {
            iconName = focused ? "home" : "home-outline";
          }
          return (
            <MaterialCommunityIcons
              name={iconName}
              size={focused ? size + 2 : size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarItemStyle: { flex: 1, paddingVertical: 4 },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarLabel: t("tabs.home") }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ tabBarLabel: t("tabs.history") }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarLabel: t("tabs.settings") }} />
    </Tab.Navigator>
  );
}

function DrawerRoot() {
  const { t } = useTranslation();
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.textPrimary,
        drawerStyle: { backgroundColor: colors.secondary, width: "78%" },
        drawerActiveTintColor: colors.accent,
        drawerInactiveTintColor: colors.textSecondary,
        sceneContainerStyle: navStyles.scene,
        drawerContentContainerStyle: navStyles.scene,
      }}
    >
      <Drawer.Screen
        name="MainTabs"
        component={MainTabs}
        options={{
          title: t("appName"),
          drawerItemStyle: { display: "none" },
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="CameraLocation"
        component={CameraLocationScreen}
        options={{ title: t("drawer.media"), headerShown: false }}
      />
      <Drawer.Screen
        name="VideoAnalysis"
        component={VideoAnalysisScreen}
        options={{ title: t("drawer.video"), headerShown: false }}
      />
    </Drawer.Navigator>
  );
}

function AppStack() {
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: navStyles.scene,
      }}
    >
      <Stack.Screen name="DrawerRoot" component={DrawerRoot} />
      <Stack.Screen
        name="Result"
        component={ResultScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="MapPicker"
        component={MapPickerScreen}
        options={{ headerShown: false, presentation: "modal" }}
      />
    </Stack.Navigator>
  );
}

function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        contentStyle: navStyles.scene,
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  useAuthListener();
  const { isAuthenticated, authLoading } = useSelector((s) => s.auth);

  if (authLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: colors.primary }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <View style={navStyles.root}>
      <NavigationContainer theme={navigationTheme}>
        {isAuthenticated ? <AppStack /> : <AuthStack />}
      </NavigationContainer>
    </View>
  );
}

const navStyles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  scene: { flex: 1, backgroundColor: colors.primary },
});
