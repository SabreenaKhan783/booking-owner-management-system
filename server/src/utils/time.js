// Shared helpers for converting "HH:MM" slot labels into minutes and back.

export const SLOT_MINUTES = 120; // default reservation window

export const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm).split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
};

export const formatTime = (minutes) => {
  const h = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
};

// True when booking window [bStart,bEnd) overlaps [start,end).
export const windowsOverlap = (b, startMin, endMin) => {
  const bStart = b.startTime ? toMinutes(b.startTime) : toMinutes(b.time);
  const bEnd = b.endTime ? toMinutes(b.endTime) : bStart + SLOT_MINUTES;
  return bStart < endMin && bEnd > startMin;
};
