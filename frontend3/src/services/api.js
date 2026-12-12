import axios from 'axios'

const api = axios.create({
  baseURL: 'https://fish-chill-eta.vercel.app/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
})

export default api

// ── Health ──────────────────────────────────────────────────────────────────
export const getHealth = () => api.get('/health')

// ── Vessels ─────────────────────────────────────────────────────────────────
export const getVessels = (params = {}) => api.get('/vessels', { params })
export const getVessel = (id) => api.get(`/vessels/${id}`)
export const getVesselDashboard = (id) => api.get(`/vessels/${id}/dashboard`)
export const createVessel = (payload) => api.post('/vessels', payload)
export const updateVessel = (id, payload) => api.patch(`/vessels/${id}`, payload)
export const syncVesselAis = (id) => api.post(`/vessels/${id}/sync-ais`)
export const syncAllVesselsAis = () => api.post('/vessels/sync-ais-all')
export const getVesselApiStatus = () => api.get('/vessels/external/status')
export const searchExternalVessels = (params = {}) => api.get('/vessels/external/search', { params })
export const getLiveAisVessels = (params = {}) => api.get('/vessels/external/live', { params })
export const importExternalVessel = (payload) => api.post('/vessels/external/import', payload)

// ── Catches ─────────────────────────────────────────────────────────────────
export const getCatches = (params = {}) => api.get('/catches', { params })
export const getCatchStats = (params = {}) => api.get('/catches/stats', { params })
export const createCatch = (payload) => api.post('/catches', payload)

// ── Nets ────────────────────────────────────────────────────────────────────
export const getNets = (params = {}) => api.get('/nets', { params })
export const createNet = (payload) => api.post('/nets', payload)
export const updateNet = (id, payload) => api.patch(`/nets/${id}`, payload)
export const acknowledgeAlert = (netId, alertId) =>
  api.post(`/nets/${netId}/alerts/${alertId}/ack`)

// ── Fuel ────────────────────────────────────────────────────────────────────
export const getFuelLogs = (params = {}) => api.get('/fuel', { params })
export const createFuelLog = (payload) => api.post('/fuel', payload)

// ── Licenses ────────────────────────────────────────────────────────────────
export const getLicenses = (params = {}) => api.get('/licenses', { params })
export const createLicense = (payload) => api.post('/licenses', payload)
export const updateLicense = (id, payload) => api.patch(`/licenses/${id}`, payload)

// ── AI ──────────────────────────────────────────────────────────────────────
export const getAiInsights = () => api.get('/ai/insights')
export const aiChat = (message, lang = 'fr') => api.post('/ai/chat', { message, lang })
