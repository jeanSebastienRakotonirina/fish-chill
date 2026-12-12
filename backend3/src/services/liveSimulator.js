/**
 * Simulateur de positions live pour les navires de démo.
 * Ne touche PAS MongoDB — uniquement positionStore.
 */
const positionStore = require('./positionStore');
const Vessel = require('../models/Vessel');

let timer = null;

const TRACKS = [
  { lat: 47.85, lng: -4.12, heading: 230, speed: 8.5 },
  { lat: 47.87, lng: -3.92, heading: 90, speed: 0 },
  { lat: 47.72, lng: -4.45, heading: 180, speed: 11.2 },
];

function step() {
  for (const [id, pos] of Object.entries(positionStore.getAllPositions())) {
    if ((pos.speed || 0) < 0.5) continue;
    const rad = ((pos.heading || 0) * Math.PI) / 180;
    const kn = pos.speed || 5;
    const dLat = kn * 0.0003 * Math.cos(rad) + (Math.random() - 0.5) * 0.002;
    const dLng = kn * 0.0003 * Math.sin(rad) + (Math.random() - 0.5) * 0.002;
    positionStore.setPosition(id, {
      lat: pos.lat + dLat,
      lng: pos.lng + dLng,
      heading: (pos.heading + (Math.random() - 0.5) * 8 + 360) % 360,
      speed: pos.speed,
      source: 'simulator',
    });
  }
}

async function seedFromFleet() {
  const vessels = await Vessel.find().select('_id name status').lean();
  vessels.forEach((v, i) => {
    const t = TRACKS[i % TRACKS.length];
    const atSea = v.status === 'en_mer';
    positionStore.setPosition(v._id, {
      lat: t.lat + (Math.random() - 0.5) * 0.05,
      lng: t.lng + (Math.random() - 0.5) * 0.05,
      heading: atSea ? t.heading : 0,
      speed: atSea ? t.speed : 0,
      source: 'simulator',
    });
  });
  console.log(`[liveSimulator] ${vessels.length} positions en mémoire (non persistées)`);
}

function start(intervalMs = 12000) {
  if (timer) return;
  seedFromFleet().catch((e) => console.warn('liveSimulator seed:', e.message));
  timer = setInterval(step, intervalMs);
  console.log('[liveSimulator] démarré — positions dynamiques hors MongoDB');
}

function stop() {
  if (timer) clearInterval(timer);
  timer = null;
}

module.exports = { start, stop, seedFromFleet };