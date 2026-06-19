import * as SQLite from "expo-sqlite";

const DB_NAME = "sitespeedguard.db";
let db = null;

export async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS measurements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        firestore_id TEXT,
        user_id TEXT NOT NULL,
        speed REAL NOT NULL,
        vehicle_type TEXT,
        date TEXT,
        image_uri TEXT,
        video_uri TEXT,
        analysis_json TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS user_media (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        user_id TEXT NOT NULL,
        photo_uri TEXT,
        location_lat REAL,
        location_lng REAL,
        map_preview_uri TEXT,
        map_preview_note TEXT,
        updated_at TEXT
      );
    `);
    try {
      await db.execAsync(
        `ALTER TABLE user_media ADD COLUMN map_preview_uri TEXT`
      );
    } catch {
      /* sütun zaten var */
    }
  }
  return db;
}

export async function sqliteCreateMeasurement(row) {
  const database = await getDb();
  const result = await database.runAsync(
    `INSERT INTO measurements (firestore_id, user_id, speed, vehicle_type, date, image_uri, video_uri, analysis_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      row.firestoreId ?? null,
      row.userId,
      row.speed,
      row.vehicleType ?? "",
      row.date ?? new Date().toISOString(),
      row.imageUri ?? null,
      row.videoUri ?? null,
      row.analysisJson ? JSON.stringify(row.analysisJson) : null,
    ]
  );
  return result.lastInsertRowId;
}

export async function sqliteGetMeasurements(userId) {
  const database = await getDb();
  return database.getAllAsync(
    `SELECT * FROM measurements WHERE user_id = ? ORDER BY datetime(created_at) DESC`,
    [userId]
  );
}

export async function sqliteUpdateMeasurement(localId, data) {
  const database = await getDb();
  await database.runAsync(
    `UPDATE measurements SET speed = ?, vehicle_type = ?, date = ?, analysis_json = COALESCE(?, analysis_json)
     WHERE id = ?`,
    [
      data.speed,
      data.vehicleType,
      data.date ?? new Date().toISOString(),
      data.analysisJson ? JSON.stringify(data.analysisJson) : null,
      localId,
    ]
  );
}

export async function sqliteDeleteMeasurement(localId) {
  const database = await getDb();
  await database.runAsync(`DELETE FROM measurements WHERE id = ?`, [localId]);
}

export async function sqliteFindMeasurementByFirestoreId(userId, firestoreId) {
  const database = await getDb();
  return database.getFirstAsync(
    `SELECT id FROM measurements WHERE user_id = ? AND firestore_id = ?`,
    [userId, firestoreId]
  );
}

export async function sqliteUpsertUserMedia(userId, media) {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO user_media (id, user_id, photo_uri, location_lat, location_lng, map_preview_uri, map_preview_note, updated_at)
     VALUES (1, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(id) DO UPDATE SET
       user_id = excluded.user_id,
       photo_uri = excluded.photo_uri,
       location_lat = excluded.location_lat,
       location_lng = excluded.location_lng,
       map_preview_uri = excluded.map_preview_uri,
       map_preview_note = excluded.map_preview_note,
       updated_at = datetime('now')`,
    [
      userId,
      media.photoUri ?? null,
      media.locationLat ?? null,
      media.locationLng ?? null,
      media.mapPreviewUri ?? null,
      media.mapPreviewNote ?? null,
    ]
  );
}

export async function sqliteGetUserMedia(userId) {
  const database = await getDb();
  return database.getFirstAsync(`SELECT * FROM user_media WHERE user_id = ?`, [
    userId,
  ]);
}
