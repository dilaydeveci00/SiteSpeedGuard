import * as Location from "expo-location";

/** Adres veya yer adından koordinat (expo-location geocode) */
export async function geocodeAddress(address) {
  const query = address?.trim();
  if (!query) return null;
  try {
    const results = await Location.geocodeAsync(query);
    if (!results?.length) return null;
    const { latitude, longitude } = results[0];
    if (latitude == null || longitude == null) return null;
    return { latitude, longitude };
  } catch (e) {
    console.warn("[geocode]", e?.message);
    return null;
  }
}
