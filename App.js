import React, { useEffect } from "react";
import { Provider, useDispatch } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import AppFlashMessage from "./src/components/AppFlashMessage";
import resilientStorage, {
  probeAsyncStorage,
} from "./src/utils/resilientStorage";
import { LANG_KEY, WELCOME_KEY } from "./src/constants/storageKeys";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet, View } from "react-native";
import colors from "./src/constants/colors";

import "./src/i18n";
import { store, persistor } from "./src/store";
import RootNavigator from "./src/navigation/RootNavigator";
import LanguageSheet from "./src/components/LanguageSheet";
import { setLanguage, setHasSeenWelcome } from "./src/store/settingsSlice";
import i18n, { i18nReady } from "./src/i18n";

function Bootstrap({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await i18nReady;
        await probeAsyncStorage();
        const lang = await resilientStorage.getItem(LANG_KEY);
        if (active && lang) {
          await i18n.changeLanguage(lang);
          dispatch(setLanguage(lang));
        }
        const welcome = await resilientStorage.getItem(WELCOME_KEY);
        if (active && welcome === "1") dispatch(setHasSeenWelcome(true));
      } catch (e) {
        console.warn("[Bootstrap]", e?.message ?? e);
      }
    })();
    return () => {
      active = false;
    };
  }, [dispatch]);

  return <View style={styles.bootstrap}>{children}</View>;
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <Bootstrap>
              <View style={styles.shell}>
                <RootNavigator />
              </View>
              <LanguageSheet />
              <AppFlashMessage />
            </Bootstrap>
          </PersistGate>
        </Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.primary },
  bootstrap: { flex: 1, backgroundColor: colors.primary },
  shell: { flex: 1 },
});
