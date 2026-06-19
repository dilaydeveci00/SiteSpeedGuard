import { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scale, verticalScale } from "react-native-size-matters";

/**
 * Rubrik: Dimensions / useWindowDimensions ile responsive düzen.
 */
export function useResponsiveLayout() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  return useMemo(() => {
    const isLandscape = width > height;
    const isTablet = Math.min(width, height) >= 600;
    const compact = height < 740 || isLandscape;
    const horizontalPadding = isTablet ? 32 : scale(20);
    const contentMaxWidth = isTablet ? 560 : width;
    const cardWidth = Math.min(
      width - horizontalPadding * 2,
      contentMaxWidth - horizontalPadding
    );
    const tabBarOffset = insets.bottom + (isLandscape ? 8 : 0);
    const mapPreviewHeight = isLandscape
      ? Math.max(verticalScale(120), Math.min(verticalScale(150), height * 0.22))
      : Math.min(verticalScale(200), height * 0.26);
    const photoPreviewHeight = mapPreviewHeight;
    const stackGap = scale(compact ? 8 : 10);

    return {
      width,
      height,
      isLandscape,
      isTablet,
      compact,
      horizontalPadding,
      contentMaxWidth,
      cardWidth,
      mapPreviewHeight,
      photoPreviewHeight,
      stackGap,
      tabBarOffset,
      insets,
    };
  }, [width, height, insets.bottom, insets.top, insets.left, insets.right]);
}
