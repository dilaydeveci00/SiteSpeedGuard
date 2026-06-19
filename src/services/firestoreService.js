import {
  collection,
  doc,
  addDoc,
  getDocs,
  getDoc,
  updateDoc,
  deleteDoc,
  setDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../config/firebase";

function measurementsCol(userId) {
  return collection(db, "users", userId, "measurements");
}

function mediaDoc(userId) {
  return doc(db, "users", userId, "profile", "media");
}

export async function firestoreCreateMeasurement(userId, data) {
  const ref = await addDoc(measurementsCol(userId), {
    speed: data.speed,
    vehicleType: data.vehicleType ?? "",
    date: data.date ?? new Date().toISOString(),
    imageUri: data.imageUri ?? null,
    videoUri: data.videoUri ?? null,
    analysis: data.analysis ?? null,
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function firestoreGetMeasurements(userId) {
  const q = query(measurementsCol(userId), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function firestoreUpdateMeasurement(userId, docId, data) {
  await updateDoc(doc(measurementsCol(userId), docId), {
    speed: data.speed,
    vehicleType: data.vehicleType,
    date: data.date,
    analysis: data.analysis ?? null,
    updatedAt: new Date().toISOString(),
  });
}

export async function firestoreDeleteMeasurement(userId, docId) {
  await deleteDoc(doc(measurementsCol(userId), docId));
}

export async function firestoreSaveUserMedia(userId, media) {
  await setDoc(
    mediaDoc(userId),
    {
      photoUri: media.photoUri ?? null,
      location: media.location ?? null,
      locationLat: media.locationLat ?? null,
      locationLng: media.locationLng ?? null,
      mapPreviewUri: media.mapPreviewUri ?? null,
      locationLabel: media.locationLabel ?? null,
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );
}

export async function firestoreGetUserMedia(userId) {
  const mediaSnap = await getDoc(mediaDoc(userId));
  if (!mediaSnap.exists()) return null;
  return mediaSnap.data();
}
