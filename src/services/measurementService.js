import {
  firestoreCreateMeasurement,
  firestoreGetMeasurements,
  firestoreUpdateMeasurement,
  firestoreDeleteMeasurement,
} from "./firestoreService";
import {
  sqliteCreateMeasurement,
  sqliteGetMeasurements,
  sqliteUpdateMeasurement,
  sqliteDeleteMeasurement,
  sqliteFindMeasurementByFirestoreId,
} from "./sqliteDb";

function mapLocalRow(r) {
  let analysis = null;
  if (r.analysis_json) {
    try {
      analysis = JSON.parse(r.analysis_json);
    } catch {
      analysis = null;
    }
  }
  return {
    id: r.firestore_id || String(r.id),
    localId: r.id,
    firestoreId: r.firestore_id,
    speed: r.speed,
    vehicleType: r.vehicle_type,
    date: r.date,
    imageUri: r.image_uri,
    videoUri: r.video_uri,
    analysis,
  };
}

function mapRemoteRow(r, localRow) {
  return {
    id: r.id,
    localId: localRow?.id,
    firestoreId: r.id,
    speed: r.speed,
    vehicleType: r.vehicleType,
    date: r.date,
    imageUri: r.imageUri,
    videoUri: r.videoUri,
    analysis: r.analysis,
  };
}

async function resolveLocalId(userId, firestoreId, localId) {
  if (localId) return localId;
  const row = await sqliteFindMeasurementByFirestoreId(userId, firestoreId);
  return row?.id ?? null;
}

/** Firestore + SQLite birlikte — final rubriği */
export const measurementService = {
  async getAll(userId) {
    let remote = [];
    let remoteOk = true;
    try {
      remote = await firestoreGetMeasurements(userId);
    } catch (remoteErr) {
      remoteOk = false;
      console.warn("Firestore list:", remoteErr?.message);
    }

    let local = [];
    try {
      local = await sqliteGetMeasurements(userId);
    } catch (localErr) {
      console.warn("SQLite list:", localErr?.message);
    }

    if (!remoteOk) {
      return local.map(mapLocalRow);
    }

    const localByFirestoreId = new Map();
    for (const row of local) {
      if (row.firestore_id) localByFirestoreId.set(row.firestore_id, row);
    }

    return remote.map((r) =>
      mapRemoteRow(r, localByFirestoreId.get(r.id))
    );
  },

  async create(userId, payload) {
    let firestoreId = null;
    try {
      firestoreId = await firestoreCreateMeasurement(userId, payload);
    } catch (e) {
      console.warn("Firestore create:", e.message);
    }
    try {
      await sqliteCreateMeasurement({
        firestoreId,
        userId,
        speed: payload.speed,
        vehicleType: payload.vehicleType,
        date: payload.date,
        imageUri: payload.imageUri,
        videoUri: payload.videoUri,
        analysisJson: payload.analysis,
      });
    } catch (e) {
      console.warn("SQLite create:", e?.message);
      throw e;
    }
    return firestoreId;
  },

  async update(userId, id, payload, localId) {
    try {
      await firestoreUpdateMeasurement(userId, id, payload);
    } catch (e) {
      console.warn("Firestore update:", e.message);
    }
    const lid = await resolveLocalId(userId, id, localId);
    if (lid) {
      await sqliteUpdateMeasurement(lid, {
        speed: payload.speed,
        vehicleType: payload.vehicleType,
        date: payload.date,
        analysisJson: payload.analysis,
      });
    } else {
      await sqliteCreateMeasurement({
        firestoreId: id,
        userId,
        speed: payload.speed,
        vehicleType: payload.vehicleType,
        date: payload.date,
        imageUri: payload.imageUri,
        videoUri: payload.videoUri,
        analysisJson: payload.analysis,
      });
    }
  },

  async remove(userId, id, localId) {
    try {
      await firestoreDeleteMeasurement(userId, id);
    } catch (e) {
      console.warn("Firestore delete:", e.message);
    }
    const lid = await resolveLocalId(userId, id, localId);
    if (lid) await sqliteDeleteMeasurement(lid);
  },
};
