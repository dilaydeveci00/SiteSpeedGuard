import * as VideoThumbnails from "expo-video-thumbnails";
import * as FileSystem from "expo-file-system/legacy";
import jpeg from "jpeg-js";
import { decode as base64Decode } from "base-64";

const FRAME_COUNT = 8;
const SAMPLE_MS = 4000;
const MIN_MOTION_RATIO = 1.85;
const MIN_TRANSIT_FRAMES = 2;
const MAX_SITE_SPEED_KMH = 90;

function base64ToUint8Array(base64) {
  const binary = base64Decode(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function loadGrayscaleSmall(uri, targetW = 48) {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const raw = jpeg.decode(base64ToUint8Array(base64), { useTArray: true });
  const { width, height, data } = raw;
  const step = Math.max(1, Math.floor(width / targetW));
  const outW = Math.floor(width / step);
  const gray = new Float32Array(outW * Math.floor(height / step));
  let idx = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const i = (y * width + x) * 4;
      gray[idx++] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }
  }
  return gray;
}

function frameDifference(a, b) {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) {
    sum += Math.abs(a[i] - b[i]);
  }
  return sum / len;
}

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/**
 * Video kareleri arası hareket farkına göre geçiş süresi tahmini.
 * referenceDistanceMeters: şantiyede işaretli sabit mesafe (kalibrasyon).
 */
export async function analyzeVideoSpeed(
  videoUri,
  referenceDistanceMeters = 15,
  onProgress
) {
  const times = Array.from({ length: FRAME_COUNT }, (_, i) =>
    Math.floor((i / (FRAME_COUNT - 1)) * SAMPLE_MS)
  );

  onProgress?.(0, FRAME_COUNT + 1);
  const thumbs = await Promise.all(
    times.map((time) =>
      VideoThumbnails.getThumbnailAsync(videoUri, {
        time,
        quality: 0.25,
      })
    )
  );
  onProgress?.(1, FRAME_COUNT + 1);

  const grays = [];
  for (let i = 0; i < thumbs.length; i++) {
    grays.push(await loadGrayscaleSmall(thumbs[i].uri));
    onProgress?.(i + 2, FRAME_COUNT + 1);
  }

  const diffs = [];
  for (let i = 1; i < grays.length; i++) {
    diffs.push(frameDifference(grays[i - 1], grays[i]));
  }

  const avg = diffs.reduce((a, b) => a + b, 0) / Math.max(diffs.length, 1);
  const med = median(diffs);
  const threshold = Math.max(med * 2.4, avg * 1.65, 2.5);

  let startIdx = -1;
  let endIdx = -1;
  let peak = 0;
  diffs.forEach((d, i) => {
    if (d > threshold) {
      if (startIdx === -1) startIdx = i;
      endIdx = i;
      peak = Math.max(peak, d);
    }
  });

  const motionRatio = peak / Math.max(avg, 0.01);

  if (startIdx === -1 || motionRatio < MIN_MOTION_RATIO) {
    throw new Error("VIDEO_NO_MOTION");
  }

  const transitFrames = endIdx - startIdx;
  if (transitFrames < 1) {
    throw new Error("VIDEO_UNRELIABLE");
  }

  const intervalSec = SAMPLE_MS / 1000 / (FRAME_COUNT - 1);
  const transitSec = Math.max(
    (transitFrames + 1) * intervalSec,
    intervalSec * MIN_TRANSIT_FRAMES
  );

  const speedMs = referenceDistanceMeters / transitSec;
  let speedKmh = Math.round(speedMs * 3.6);

  const confidence = Math.min(
    0.92,
    Math.max(0.2, (motionRatio / 4) * (transitFrames / 4))
  );

  if (confidence < 0.42 || (speedKmh > 70 && motionRatio < 2.4)) {
    throw new Error("VIDEO_UNRELIABLE");
  }

  speedKmh = Math.max(5, Math.min(speedKmh, MAX_SITE_SPEED_KMH));

  const previewThumbUri = thumbs[Math.floor(thumbs.length / 2)]?.uri;

  return {
    speedKmh,
    confidence: Number(confidence.toFixed(2)),
    reliable: confidence >= 0.5 && motionRatio >= MIN_MOTION_RATIO,
    method: "frame-difference-motion",
    framesAnalyzed: FRAME_COUNT,
    transitSeconds: Number(transitSec.toFixed(2)),
    referenceDistanceMeters,
    motionRatio: Number(motionRatio.toFixed(2)),
    previewThumbUri,
    interpretation:
      speedKmh > 50 ? "high" : speedKmh > 30 ? "warning" : "safe",
  };
}
