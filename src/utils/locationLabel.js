import * as Location from "expo-location";

/** İnsan okunur şantiye / konum metni */
export async function resolveLocationLabel(coord, t, customLabel) {
  if (customLabel?.trim()) {
    return t("media.locationValue", { place: customLabel.trim() });
  }
  if (!coord?.latitude || !coord?.longitude) return null;

  try {
    const places = await Location.reverseGeocodeAsync({
      latitude: coord.latitude,
      longitude: coord.longitude,
    });
    const place = places?.[0];
    if (place) {
      const parts = [
        place.name,
        place.street,
        place.district || place.subregion,
        place.city || place.region,
      ].filter(Boolean);
      const unique = [...new Set(parts)];
      if (unique.length) {
        return t("media.locationValue", {
          place: unique.slice(0, 3).join(", "),
        });
      }
    }
  } catch {
    /* ağ / izin yoksa koordinata düş */
  }

  return t("media.locationCoords", {
    lat: coord.latitude.toFixed(5),
    lng: coord.longitude.toFixed(5),
  });
}
