/**
 * Harita önizlemesini dosya URI olarak yakalar (rubrik: konum görseli saklama).
 */
export async function captureMapPreview(mapRef, region) {
  if (!mapRef?.current?.takeSnapshot) return null;
  try {
    const uri = await mapRef.current.takeSnapshot({
      width: 400,
      height: 280,
      region,
      format: "jpg",
      quality: 0.85,
      result: "file",
    });
    return uri || null;
  } catch (e) {
    console.warn("[captureMapPreview]", e?.message);
    return null;
  }
}
