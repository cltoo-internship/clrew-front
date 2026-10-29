import { MyCertification } from "@/core/challenge/types";
import { pad2 } from "@/util/date-util";

// "28:51" | "1:08:40" → 초. 형식이 틀리면 null
export const parseDuration = (value: string): number | null => {
  if (!/^\d{1,2}(:\d{1,2}){1,2}$/.test(value)) return null;
  const parts = value.split(":").map(Number);
  if (parts.slice(1).some(part => part >= 60)) return null;
  const seconds = parts.reduce((total, part) => total * 60 + part, 0);
  return seconds > 0 ? seconds : null;
};

// 1788 → "29:48", 4120 → "1:08:40"
export const formatDuration = (totalSeconds: number) => {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${minutes}:${pad2(seconds)}`;
};

// 평균 페이스(1km 당). 5.2km, 1788초 → `5'44"`
export const formatPace = (distanceKm: number, durationSeconds: number) => {
  if (!(distanceKm > 0) || !(durationSeconds > 0)) return "";
  const secondsPerKm = Math.round(durationSeconds / distanceKm);
  return `${Math.floor(secondsPerKm / 60)}'${pad2(secondsPerKm % 60)}"`;
};

export const formatDistance = (distanceKm: number) => distanceKm.toFixed(2);

// 미션까지 남은 거리. 4.6km / 5km 미션 → "0.4"
export const formatRemainingDistance = (
  distanceKm: number,
  missionDistanceKm: number,
) =>
  String(Math.max(0, Math.round((missionDistanceKm - distanceKm) * 10) / 10));

export const summarizeMyCertifications = (
  certifications: MyCertification[],
) => {
  const results = certifications.flatMap(c => c.results);
  return {
    totalCount: certifications.length,
    successCount: results.filter(r => r.succeeded).length,
    shortfallCount: results.filter(r => !r.succeeded).length,
  };
};
