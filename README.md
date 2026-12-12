# Fish&Chill (CFTO)

Application de suivi de flotte de pêche : navires, captures, filets, carburant, licences, AIS et assistant IA.

## Stack

| Service | Techno | Port hôte |
|---------|--------|-----------|
| Frontend | Vue 3 + Vite + Leaflet + vue-i18n | **5180** |
| Backend | Node.js / Express / Mongoose | **3100** |
| MongoDB | mongo:7 | **27019** |
| MQTT | Mosquitto 2 | **1884** / WS **9002** |

## Démarrage rapide (Docker)

```bash
cd docker
cp .env.example .env   # optionnel : JWT_SECRET, clés AIS
docker compose up -d --build
docker compose exec fishchill-backend npm run seed
```

Ouvrir : **http://localhost:5180**

### Comptes démo (mot de passe : `demo123`)

| Email | Rôle |
|-------|------|
| admin@cfto.fr | admin |
| terre@cfto.fr | terre |
| embarque@cfto.fr | embarqué |
| client@externe.fr | client |

### Commandes utiles

```bash
docker compose ps
docker compose logs -f fishchill-backend
docker compose logs -f fishchill-mqtt
curl http://localhost:3100/api/health
```

## Développement local

```bash
# Infra + backend
cd docker && docker compose up -d fishchill-mongo fishchill-mqtt fishchill-backend

# Frontend hors Docker
cd ../frontend3
npm install
npm run dev
# → http://localhost:5173 (proxy /api → localhost:3100)
```

## Variables d’environnement

- Backend : voir `backend3/.env.example`
- Docker : `docker/.env` (JWT_SECRET, VESSELAPI_API_KEY, GFW_API_KEY)

## Carte

Aucun API key Leaflet requis. Fonds disponibles :

- OpenStreetMap (street / sombre)
- Esri Satellite
- OpenSeaMap (balisage maritime)
- Optionnel : `VITE_MAP_TILE_URL` + `VITE_MAP_TILE_ATTRIBUTION`

En cas d’échec des tuiles, bascule automatique vers un autre fond.

## Structure

```
backend3/     API Express + tests Jest
frontend3/    SPA Vue 3
docker/       compose + Dockerfiles + mosquitto.conf
docs/         notes tests / VesselAPI
```

## Tests backend

```bash
cd backend3
npm test
npm run test:unit
npm run test:integration
```

