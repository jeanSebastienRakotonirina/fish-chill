/**
 * Positions navires en mémoire uniquement (pas de persistance MongoDB).
 * Sources : MQTT, AIS live, simulateur de démo.
 * MongoDB ne stocke que les produits de pêche (captures) + métadonnées navire.
 */

const store = new Map(); // key: vesselId (string) -> position payload

function setPosition(vesselId, data = {}) {
  const id = String(vesselId);
  const prev = store.get(id) || {};
  const next = {
    lat: data.lat != null ? Number(data.lat) : prev.lat,
    lng: data.lng != null ? Number(data.lng) : prev.lng,
    heading: data.heading != null ? Number(data.heading) : prev.heading ?? 0,
    speed: data.speed != null ? Number(data.speed) : prev.speed ?? 0,
    updatedAt: data.timestamp ? new Date(data.timestamp) : new Date(),
    source: data.source || prev.source || 'live',
  };
  if (!Number.isFinite(next.lat) || !Number.isFinite(next.lng)) return null;
  store.set(id, next);
  return next;
}

function getPosition(vesselId) {
  return store.get(String(vesselId)) || null;
}

function getAllPositions() {
  const out = {};
  for (const [id, pos] of store) out[id] = pos;
  return out;
}

function removePosition(vesselId) {
  store.delete(String(vesselId));
}

function clear() {
  store.clear();
}

/** Applique la position live sur un document navire (objet plain ou lean) */
function attachPosition(vessel) {
  if (!vessel) return vessel;
  const obj = typeof vessel.toObject === 'function' ? vessel.toObject() : { ...vessel };
  const id = String(obj._id || obj.id);
  const live = store.get(id);
  if (live) {
    obj.position = { ...live };
    obj.isOnline = true;
    obj.lastSyncAt = live.updatedAt;
  } else {
    delete obj.position;
  }
  return obj;
}

function attachMany(vessels) {
  return (vessels || []).map(attachPosition);
}

module.exports = {
  setPosition,
  getPosition,
  getAllPositions,
  removePosition,
  clear,
  attachPosition,
  attachMany,
};