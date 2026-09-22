type Hold = {
  barberoId: string;
  fecha: string;
  startMin: number;
  endMin: number;
  expiresAt: number;
};

const holds = new Map<string, Hold>();

function holdKey(barberoId: string, fecha: string, startMin: number) {
  return `${barberoId}|${fecha}|${startMin}`;
}

export function purgeExpiredHolds(now = Date.now()) {
  for (const [key, hold] of holds) {
    if (hold.expiresAt <= now) {
      holds.delete(key);
    }
  }
}

export function createHold(params: {
  barberoId: string;
  fecha: string;
  startMin: number;
  endMin: number;
  ttlMs?: number;
}) {
  purgeExpiredHolds();
  const key = holdKey(params.barberoId, params.fecha, params.startMin);
  holds.set(key, {
    barberoId: params.barberoId,
    fecha: params.fecha,
    startMin: params.startMin,
    endMin: params.endMin,
    expiresAt: Date.now() + (params.ttlMs ?? 5 * 60 * 1000),
  });
  return key;
}

export function releaseHold(barberoId: string, fecha: string, startMin: number) {
  holds.delete(holdKey(barberoId, fecha, startMin));
}

export function hasHoldConflict(barberoId: string, fecha: string, startMin: number, endMin: number) {
  purgeExpiredHolds();
  for (const hold of holds.values()) {
    if (hold.barberoId !== barberoId || hold.fecha !== fecha) continue;
    const overlaps = startMin < hold.endMin && endMin > hold.startMin;
    if (overlaps) return true;
  }
  return false;
}

export function listActiveHolds() {
  purgeExpiredHolds();
  return [...holds.values()];
}
