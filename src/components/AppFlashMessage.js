import React from "react";
import FlashMessage from "react-native-flash-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FLASH_DEFAULTS } from "../utils/showAppMessage";

export default function AppFlashMessage() {
  const insets = useSafeAreaInsets();
  const bottomOffset = Math.max(insets.bottom, 8) + 72;

  return (
    <FlashMessage
      position={FLASH_DEFAULTS.position}
      floating={FLASH_DEFAULTS.floating}
      style={{ paddingBottom: bottomOffset }}
      titleStyle={FLASH_DEFAULTS.titleStyle}
      textStyle={FLASH_DEFAULTS.textStyle}
      renderFlashMessageIcon={() => null}
    />
  );
}
