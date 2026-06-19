import {
  firestoreSaveUserMedia,
  firestoreGetUserMedia,
} from "./firestoreService";
import { sqliteUpsertUserMedia, sqliteGetUserMedia } from "./sqliteDb";

export const mediaService = {
  async save(userId, media) {
    try {
      await firestoreSaveUserMedia(userId, media);
    } catch (e) {
      console.warn("Firestore media:", e.message);
    }
    try {
      await sqliteUpsertUserMedia(userId, {
        photoUri: media.photoUri,
        locationLat: media.locationLat,
        locationLng: media.locationLng,
        mapPreviewUri: media.mapPreviewUri,
        mapPreviewNote: media.locationLabel ?? media.mapPreviewNote,
      });
    } catch (e) {
      console.warn("SQLite media:", e?.message);
      throw e;
    }
  },

  async load(userId) {
    try {
      const remote = await firestoreGetUserMedia(userId);
      if (remote) return remote;
    } catch (e) {
      console.warn("Firestore media load:", e?.message);
    }
    try {
      const local = await sqliteGetUserMedia(userId);
      if (!local) return null;
      return {
        photoUri: local.photo_uri,
        locationLat: local.location_lat,
        locationLng: local.location_lng,
        mapPreviewUri: local.map_preview_uri,
        locationLabel: local.map_preview_note,
      };
    } catch (e) {
      console.warn("SQLite media load:", e?.message);
      return null;
    }
  },
};
