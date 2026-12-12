<template>
  <div>
    <div class="page-header">
      <h2>{{ t('entry.title') }}</h2>
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="['tab-btn', activeTab === tab.id ? 'active' : '']"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
      </div>
    </div>

    <!-- Captures -->
    <div v-if="activeTab === 'catch'" class="card form-card">
      <h3>{{ t('entry.newCatch') }}</h3>
      <form @submit.prevent="submitCatch" class="form-grid">
        <div class="form-group">
          <label>{{ t('catches.vessel') }} *</label>
          <select v-model="catchForm.vessel" required>
            <option value="">{{ t('entry.selectVessel') }}</option>
            <option v-for="v in vessels" :key="v._id" :value="v._id">{{ v.name }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('catches.species') }} *</label>
          <input v-model="catchForm.species" type="text" required placeholder="merlu, thon, sardine..." list="species-list" />
          <datalist id="species-list">
            <option value="merlu" /><option value="thon" /><option value="sardine" />
            <option value="maquereau" /><option value="bar" /><option value="lieu" /><option value="langoustine" />
          </datalist>
        </div>
        <div class="form-group">
          <label>{{ t('catches.quantity') }} (kg) *</label>
          <input v-model.number="catchForm.quantityKg" type="number" min="0.1" step="0.1" required />
        </div>
        <div class="form-group">
          <label>{{ t('catches.quality') }}</label>
          <select v-model="catchForm.quality">
            <option value="A">A</option><option value="B">B</option><option value="C">C</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('catches.date') }} *</label>
          <input v-model="catchForm.catchDate" type="datetime-local" required />
        </div>
        <div class="form-group">
          <label>{{ t('entry.conservationMethod') }}</label>
          <select v-model="catchForm.conservation.method">
            <option value="saumure">{{ t('entry.saumure') }}</option>
            <option value="glace">{{ t('entry.glace') }}</option>
            <option value="congelation">{{ t('entry.congelation') }}</option>
            <option value="frais">{{ t('entry.frais') }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('entry.temperature') }} (°C)</label>
          <input v-model.number="catchForm.conservation.temperature" type="number" step="0.1" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.holdId') }}</label>
          <input v-model="catchForm.conservation.holdId" type="text" placeholder="Cale 1..." />
        </div>
        <div class="form-group">
          <label>Lat</label>
          <input v-model.number="catchForm.position.lat" type="number" step="0.0001" />
        </div>
        <div class="form-group">
          <label>Lng</label>
          <input v-model.number="catchForm.position.lng" type="number" step="0.0001" />
        </div>
        <div class="form-group full">
          <label>{{ t('entry.notes') }}</label>
          <textarea v-model="catchForm.notes" rows="2"></textarea>
        </div>
        <div class="form-actions full">
          <button type="submit" class="btn btn-primary" :disabled="submitting">{{ submitting ? t('common.loading') : t('entry.submit') }}</button>
          <button type="button" class="btn" @click="resetCatchForm">{{ t('entry.reset') }}</button>
        </div>
      </form>
      <div v-if="catchMsg" :class="['msg', catchOk ? 'ok' : 'err']">{{ catchMsg }}</div>
    </div>

    <!-- Filets -->
    <div v-if="activeTab === 'net'" class="card form-card">
      <h3>{{ t('entry.newNet') }}</h3>
      <form @submit.prevent="submitNet" class="form-grid">
        <div class="form-group">
          <label>{{ t('nets.vessel') }} *</label>
          <select v-model="netForm.vessel" required>
            <option value="">{{ t('entry.selectVessel') }}</option>
            <option v-for="v in vessels" :key="v._id" :value="v._id">{{ v.name }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('nets.identifier') }} *</label>
          <input v-model="netForm.identifier" type="text" required placeholder="FILET-01" />
        </div>
        <div class="form-group">
          <label>{{ t('nets.type') }}</label>
          <select v-model="netForm.type">
            <option value="chalut">Chalut</option>
            <option value="senne">Senne</option>
            <option value="filet_maillant">Filet maillant</option>
            <option value="autre">Autre</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('entry.lengthM') }}</label>
          <input v-model.number="netForm.lengthM" type="number" min="0" step="0.1" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.meshSize') }} (mm)</label>
          <input v-model.number="netForm.meshSizeMm" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.installDate') }}</label>
          <input v-model="netForm.installDate" type="date" />
        </div>
        <div class="form-group">
          <label>{{ t('nets.wear') }} (%)</label>
          <input v-model.number="netForm.wearLevel" type="number" min="0" max="100" />
        </div>
        <div class="form-group">
          <label>{{ t('nets.status') }}</label>
          <select v-model="netForm.status">
            <option value="operationnel">{{ t('netStatus.operationnel') }}</option>
            <option value="a_inspecter">{{ t('netStatus.a_inspecter') }}</option>
            <option value="a_remplacer">{{ t('netStatus.a_remplacer') }}</option>
            <option value="hors_service">{{ t('netStatus.hors_service') }}</option>
          </select>
        </div>
        <div class="form-actions full">
          <button type="submit" class="btn btn-primary" :disabled="submitting">{{ submitting ? t('common.loading') : t('entry.submit') }}</button>
          <button type="button" class="btn" @click="resetNetForm">{{ t('entry.reset') }}</button>
        </div>
      </form>
      <div v-if="netMsg" :class="['msg', netOk ? 'ok' : 'err']">{{ netMsg }}</div>
    </div>

    <!-- Carburant -->
    <div v-if="activeTab === 'fuel'" class="card form-card">
      <h3>{{ t('entry.newFuel') }}</h3>
      <form @submit.prevent="submitFuel" class="form-grid">
        <div class="form-group">
          <label>{{ t('catches.vessel') }} *</label>
          <select v-model="fuelForm.vessel" required>
            <option value="">{{ t('entry.selectVessel') }}</option>
            <option v-for="v in vessels" :key="v._id" :value="v._id">{{ v.name }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('entry.fuelType') }} *</label>
          <select v-model="fuelForm.type" required>
            <option value="consommation">{{ t('entry.consommation') }}</option>
            <option value="ravitaillement">{{ t('entry.ravitaillement') }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('entry.quantityLiters') }} *</label>
          <input v-model.number="fuelForm.quantityLiters" type="number" min="0.1" step="0.1" required />
        </div>
        <div class="form-group">
          <label>{{ t('entry.remainingLiters') }}</label>
          <input v-model.number="fuelForm.remainingLiters" type="number" min="0" step="0.1" placeholder="Auto si vide" />
        </div>
        <div class="form-group">
          <label>{{ t('catches.date') }}</label>
          <input v-model="fuelForm.timestamp" type="datetime-local" />
        </div>
        <div class="form-group full">
          <label>{{ t('entry.notes') }}</label>
          <textarea v-model="fuelForm.notes" rows="2"></textarea>
        </div>
        <div class="form-actions full">
          <button type="submit" class="btn btn-primary" :disabled="submitting">{{ submitting ? t('common.loading') : t('entry.submit') }}</button>
          <button type="button" class="btn" @click="resetFuelForm">{{ t('entry.reset') }}</button>
        </div>
      </form>
      <div v-if="fuelMsg" :class="['msg', fuelOk ? 'ok' : 'err']">{{ fuelMsg }}</div>
    </div>

    <!-- Licences -->
    <div v-if="activeTab === 'license'" class="card form-card">
      <h3>{{ t('entry.newLicense') }}</h3>
      <form @submit.prevent="submitLicense" class="form-grid">
        <div class="form-group">
          <label>{{ t('catches.vessel') }}</label>
          <select v-model="licenseForm.vessel">
            <option value="">{{ t('entry.selectVessel') }}</option>
            <option v-for="v in vessels" :key="v._id" :value="v._id">{{ v.name }}</option>
          </select>
        </div>
        <div class="form-group">
          <label>{{ t('entry.licenseNumber') }} *</label>
          <input v-model="licenseForm.number" type="text" required placeholder="LIC-2026-001" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.licenseType') }}</label>
          <input v-model="licenseForm.type" type="text" placeholder="quota, zone, espèce..." />
        </div>
        <div class="form-group">
          <label>{{ t('entry.speciesList') }}</label>
          <input v-model="licenseForm.speciesStr" type="text" placeholder="merlu, thon" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.zones') }}</label>
          <input v-model="licenseForm.zonesStr" type="text" placeholder="VII, VIII..." />
        </div>
        <div class="form-group">
          <label>{{ t('entry.validFrom') }}</label>
          <input v-model="licenseForm.validFrom" type="date" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.validTo') }}</label>
          <input v-model="licenseForm.validTo" type="date" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.quotaKg') }}</label>
          <input v-model.number="licenseForm.quotaKg" type="number" min="0" />
        </div>
        <div class="form-group">
          <label>{{ t('entry.status') }}</label>
          <select v-model="licenseForm.status">
            <option value="active">Active</option>
            <option value="expiree">Expirée</option>
            <option value="suspendue">Suspendue</option>
          </select>
        </div>
        <div class="form-actions full">
          <button type="submit" class="btn btn-primary" :disabled="submitting">{{ submitting ? t('common.loading') : t('entry.submit') }}</button>
          <button type="button" class="btn" @click="resetLicenseForm">{{ t('entry.reset') }}</button>
        </div>
      </form>
      <div v-if="licenseMsg" :class="['msg', licenseOk ? 'ok' : 'err']">{{ licenseMsg }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getVessels, createCatch, createNet, createFuelLog, createLicense } from '../services/api'
import { getUser } from '../services/auth'

const { t } = useI18n()
const user = getUser()
const vessels = ref([])
const activeTab = ref('catch')
const submitting = ref(false)

const catchMsg = ref(''), catchOk = ref(false)
const netMsg = ref(''), netOk = ref(false)
const fuelMsg = ref(''), fuelOk = ref(false)
const licenseMsg = ref(''), licenseOk = ref(false)

const tabs = computed(() => [
  { id: 'catch', label: '🎣 ' + t('nav.catches') },
  { id: 'net', label: '🕸️ ' + t('nav.nets') },
  { id: 'fuel', label: '⛽ ' + t('entry.fuel') },
  { id: 'license', label: '📜 ' + t('entry.license') }
])

const nowLocal = () => {
  const d = new Date()
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

const catchForm = ref({
  vessel: '', species: '', quantityKg: null, quality: 'A', catchDate: nowLocal(),
  conservation: { method: 'saumure', temperature: null, holdId: '' },
  position: { lat: null, lng: null }, notes: ''
})
const netForm = ref({
  vessel: '', identifier: '', type: 'chalut', lengthM: null, meshSizeMm: null,
  installDate: '', wearLevel: 0, status: 'operationnel'
})
const fuelForm = ref({
  vessel: '', type: 'consommation', quantityLiters: null, remainingLiters: null,
  timestamp: nowLocal(), notes: ''
})
const licenseForm = ref({
  vessel: '', number: '', type: '', speciesStr: '', zonesStr: '',
  validFrom: '', validTo: '', quotaKg: null, status: 'active'
})

function resetCatchForm() {
  catchForm.value = { vessel: '', species: '', quantityKg: null, quality: 'A', catchDate: nowLocal(), conservation: { method: 'saumure', temperature: null, holdId: '' }, position: { lat: null, lng: null }, notes: '' }
  catchMsg.value = ''
}
function resetNetForm() {
  netForm.value = { vessel: '', identifier: '', type: 'chalut', lengthM: null, meshSizeMm: null, installDate: '', wearLevel: 0, status: 'operationnel' }
  netMsg.value = ''
}
function resetFuelForm() {
  fuelForm.value = { vessel: '', type: 'consommation', quantityLiters: null, remainingLiters: null, timestamp: nowLocal(), notes: '' }
  fuelMsg.value = ''
}
function resetLicenseForm() {
  licenseForm.value = { vessel: '', number: '', type: '', speciesStr: '', zonesStr: '', validFrom: '', validTo: '', quotaKg: null, status: 'active' }
  licenseMsg.value = ''
}

async function loadVessels() {
  try {
    const { data } = await getVessels()
    vessels.value = data
    if (user?.role === 'embarque' && user.vessels?.length) {
      const id = typeof user.vessels[0] === 'string' ? user.vessels[0] : user.vessels[0]._id
      catchForm.value.vessel = id
      netForm.value.vessel = id
      fuelForm.value.vessel = id
      licenseForm.value.vessel = id
    }
  } catch (e) { console.error(e) }
}

async function submitCatch() {
  submitting.value = true; catchMsg.value = ''
  try {
    const payload = {
      ...catchForm.value,
      catchDate: new Date(catchForm.value.catchDate).toISOString(),
      conservation: { ...catchForm.value.conservation },
      position: catchForm.value.position.lat != null ? { lat: catchForm.value.position.lat, lng: catchForm.value.position.lng } : undefined
    }
    await createCatch(payload)
    catchOk.value = true; catchMsg.value = t('entry.successCatch'); resetCatchForm()
  } catch (e) {
    catchOk.value = false; catchMsg.value = e.response?.data?.error || e.message || t('entry.error')
  } finally { submitting.value = false }
}

async function submitNet() {
  submitting.value = true; netMsg.value = ''
  try {
    const payload = { ...netForm.value }
    if (payload.installDate) payload.installDate = new Date(payload.installDate).toISOString()
    await createNet(payload)
    netOk.value = true; netMsg.value = t('entry.successNet'); resetNetForm()
  } catch (e) {
    netOk.value = false; netMsg.value = e.response?.data?.error || e.message || t('entry.error')
  } finally { submitting.value = false }
}

async function submitFuel() {
  submitting.value = true; fuelMsg.value = ''
  try {
    const payload = {
      ...fuelForm.value,
      timestamp: fuelForm.value.timestamp ? new Date(fuelForm.value.timestamp).toISOString() : new Date().toISOString()
    }
    await createFuelLog(payload)
    fuelOk.value = true; fuelMsg.value = t('entry.successFuel'); resetFuelForm()
  } catch (e) {
    fuelOk.value = false; fuelMsg.value = e.response?.data?.error || e.message || t('entry.error')
  } finally { submitting.value = false }
}

async function submitLicense() {
  submitting.value = true; licenseMsg.value = ''
  try {
    const payload = {
      vessel: licenseForm.value.vessel || undefined,
      number: licenseForm.value.number,
      type: licenseForm.value.type || undefined,
      species: licenseForm.value.speciesStr ? licenseForm.value.speciesStr.split(',').map(s => s.trim()).filter(Boolean) : [],
      zones: licenseForm.value.zonesStr ? licenseForm.value.zonesStr.split(',').map(s => s.trim()).filter(Boolean) : [],
      validFrom: licenseForm.value.validFrom ? new Date(licenseForm.value.validFrom).toISOString() : undefined,
      validTo: licenseForm.value.validTo ? new Date(licenseForm.value.validTo).toISOString() : undefined,
      quotaKg: licenseForm.value.quotaKg,
      status: licenseForm.value.status
    }
    await createLicense(payload)
    licenseOk.value = true; licenseMsg.value = t('entry.successLicense'); resetLicenseForm()
  } catch (e) {
    licenseOk.value = false; licenseMsg.value = e.response?.data?.error || e.message || t('entry.error')
  } finally { submitting.value = false }
}

onMounted(loadVessels)
</script>

<style scoped>
.tabs { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.tab-btn {
  padding: 0.45rem 0.9rem; border-radius: 8px; border: 1px solid var(--border);
  background: transparent; color: var(--text-muted); font-weight: 600; cursor: pointer; transition: all 0.15s;
}
.tab-btn:hover { border-color: var(--primary); color: var(--text); }
.tab-btn.active { background: var(--primary); border-color: var(--primary); color: white; }
.form-card h3 { margin-bottom: 1.25rem; }
.form-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; }
.form-group { display: flex; flex-direction: column; gap: 0.35rem; }
.form-group.full { grid-column: 1 / -1; }
.form-group label { font-size: 0.8rem; font-weight: 600; color: var(--text-muted); }
.form-group input, .form-group select, .form-group textarea {
  padding: 0.5rem 0.65rem; border-radius: 8px; border: 1px solid var(--border);
  background: var(--bg); color: var(--text); font-size: 0.95rem;
}
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  outline: none; border-color: var(--primary); box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}
.form-actions { display: flex; gap: 0.75rem; margin-top: 0.5rem; }
.msg { margin-top: 1rem; padding: 0.75rem 1rem; border-radius: 8px; font-size: 0.9rem; }
.msg.ok { background: rgba(34, 197, 94, 0.12); border: 1px solid var(--success); color: var(--success); }
.msg.err { background: rgba(239, 68, 68, 0.12); border: 1px solid var(--danger); color: var(--danger); }
</style>
