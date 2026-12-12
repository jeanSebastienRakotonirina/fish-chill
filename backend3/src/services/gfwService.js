/**
 * Client Global Fishing Watch API v3
 * Clé : GFW_API_KEY dans .env
 */
const BASE_URL = process.env.GFW_BASE_URL || 'https://gateway.api.globalfishingwatch.org/v3';
const DATASET_IDENTITY = 'public-global-vessel-identity:latest';
const DATASET_FISHING = 'public-global-fishing-events:latest';

function getApiKey() {
  return process.env.GFW_API_KEY || '';
}

function isConfigured() {
  return Boolean(getApiKey());
}

async function request(path, { method = 'GET', params = {}, body } = {}) {
  const key = getApiKey();
  if (!key) {
    const err = new Error('GFW_API_KEY non configurée');
    err.code = 'GFW_NOT_CONFIGURED';
    err.status = 503;
    throw err;
  }

  const url = new URL(path.startsWith('http') ? path : `${BASE_URL}${path}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) {
      v.forEach((item, i) => url.searchParams.append(`${k}[${i}]`, String(item)));
    } else {
      url.searchParams.set(k, String(v));
    }
  });

  const headers = {
    Authorization: `Bearer ${key}`,
    Accept: 'application/json',
  };
  const opts = { method, headers };
  if (body) {
    headers['Content-Type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }

  const res = await fetch(url.toString(), opts);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { raw: text };
  }

  if (!res.ok) {
    const err = new Error(
      data?.message || data?.error?.message || data?.error || `GFW HTTP ${res.status}`
    );
    err.status = res.status;
    err.code = data?.code || 'GFW_ERROR';
    err.details = data;
    throw err;
  }
  return data;
}

async function searchVessels(query, limit = 20) {
  return request('/vessels/search', {
    params: {
      query,
      'datasets[0]': DATASET_IDENTITY,
      limit: Math.min(limit, 50),
      offset: 0,
    },
  });
}

async function getFishingEventsInBBox({
  latBottom = 47.6,
  latTop = 48.2,
  lonLeft = -4.8,
  lonRight = -3.6,
  days = 14,
  limit = 50,
  flag = 'FRA',
} = {}) {
  const end = new Date();
  const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const params = {
    'datasets[0]': DATASET_FISHING,
    'start-date': start.toISOString().slice(0, 10),
    'end-date': end.toISOString().slice(0, 10),
    limit: Math.min(limit, 50),
    offset: 0,
  };
  if (flag) params['flags[0]'] = flag;

  const data = await request('/events', { params });
  const entries = data?.entries || data?.data || [];

  const inBox = entries.filter((e) => {
    const lat = e.position?.lat ?? e.position?.latitude;
    const lon = e.position?.lon ?? e.position?.longitude ?? e.position?.lng;
    if (lat == null || lon == null) return false;
    return (
      Number(lat) >= Number(latBottom) &&
      Number(lat) <= Number(latTop) &&
      Number(lon) >= Number(lonLeft) &&
      Number(lon) <= Number(lonRight)
    );
  });

  return {
    entries: inBox,
    total: inBox.length,
    rawTotal: entries.length,
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}

function mapFromSearchEntry(entry) {
  if (!entry) return null;
  const self = entry.selfReportedInfo?.[0] || entry.selfReportedInfo || {};
  const reg = entry.registryInfo?.[0] || {};
  const mmsi = self.ssvid || self.mmsi || reg.ssvid || null;
  const imo = self.imo || reg.imo || null;
  const name =
    self.shipname ||
    self.nShipname ||
    reg.shipname ||
    entry.shipname ||
    (mmsi ? `MMSI ${mmsi}` : 'Unknown');

  return {
    externalId: String(entry.id || mmsi || imo || name),
    name,
    mmsi: mmsi != null ? String(mmsi) : null,
    imo: imo != null ? String(imo) : null,
    callSign: self.callsign || reg.callsign || null,
    type: self.geartype || self.shiptype || 'FISHING',
    position: null,
    source: 'gfw',
    gfwId: entry.id || null,
  };
}

function mapFromEvent(event) {
  if (!event) return null;
  const lat = event.position?.lat ?? event.position?.latitude;
  const lon = event.position?.lon ?? event.position?.longitude ?? event.position?.lng;
  const vesselId = event.vessel?.id || event.vessels?.[0]?.id || event.id;
  const name =
    event.vessel?.name ||
    event.vessel?.shipname ||
    event.vessel?.ssvid ||
    (vesselId ? `GFW ${String(vesselId).slice(0, 8)}` : 'Fishing event');

  return {
    externalId: String(vesselId || event.id || name),
    name,
    mmsi: event.vessel?.ssvid || event.vessel?.mmsi || null,
    imo: event.vessel?.imo || null,
    callSign: event.vessel?.callsign || null,
    type: 'FISHING',
    navStatus: event.type || 'fishing',
    position:
      lat != null && lon != null
        ? {
            lat: Number(lat),
            lng: Number(lon),
            speed: null,
            heading: null,
            updatedAt: event.end || event.start || new Date().toISOString(),
          }
        : null,
    source: 'gfw',
    gfwEventId: event.id,
    gfwVesselId: vesselId,
  };
}

async function getVesselsInArea(bbox = {}) {
  const { entries } = await getFishingEventsInBBox(bbox);
  const mapped = entries.map(mapFromEvent).filter((v) => v && v.position);

  const byKey = new Map();
  for (const v of mapped) {
    const key = v.mmsi || v.externalId;
    const prev = byKey.get(key);
    if (!prev || (v.position?.updatedAt || '') > (prev.position?.updatedAt || '')) {
      byKey.set(key, v);
    }
  }
  const vessels = [...byKey.values()];
  return { vessels, count: vessels.length, provider: 'gfw' };
}

module.exports = {
  isConfigured,
  searchVessels,
  getFishingEventsInBBox,
  getVesselsInArea,
  mapFromSearchEntry,
  mapFromEvent,
};