import colors from "../constants/colors";

export const getSafetyVerdict = (speed) => {
  if (speed > 50) {
    return {
      colorKey: "danger",
      titleKey: "verdict.high",
      descKey: "verdict.highDesc",
      icon: "alert-decagram",
    };
  }
  if (speed > 30) {
    return {
      colorKey: "warning",
      titleKey: "verdict.warn",
      descKey: "verdict.warnDesc",
      icon: "alert-circle",
    };
  }
  return {
    colorKey: "success",
    titleKey: "verdict.safe",
    descKey: "verdict.safeDesc",
    icon: "check-decagram",
  };
};

export const getSafetyVerdictLocalized = (speed, t) => {
  const base = getSafetyVerdict(speed);
  return {
    color: colors[base.colorKey],
    title: t(base.titleKey),
    desc: t(base.descKey),
    icon: base.icon,
  };
};

/** Liste kartı için kısa durum etiketi */
export const getSpeedBadgeLocalized = (speed, t) => {
  const base = getSafetyVerdict(speed);
  return {
    color: colors[base.colorKey],
    label: t(`verdict.badge.${base.colorKey}`),
    icon:
      base.colorKey === "danger"
        ? "alert-octagon"
        : base.colorKey === "warning"
          ? "alert-circle"
          : "check-circle",
  };
};
