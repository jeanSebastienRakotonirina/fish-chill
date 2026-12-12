/**
 * Point d'entrée Vercel (serverless).
 * Exporte l'app Express sans app.listen().
 * MQTT + liveSimulator sont désactivés sur Vercel (pas de process long-lived).
 */
require('dotenv').config();

const connectDB = require('../src/config/db');

// Connexion MongoDB au cold start (réutilisée entre invocations warm)
let dbPromise = null;
function ensureDB() {
  if (!dbPromise) {
    dbPromise = connectDB().catch((err) => {
      dbPromise = null; // permet un nouvel essai au prochain appel
      throw err;
    });
  }
  return dbPromise;
}

// Lancer la connexion dès le chargement du module
ensureDB().catch((err) => {
  console.error('Initial DB connection failed:', err.message);
});

const app = require('../src/app');

// Wrapper pour Vercel : attendre la DB avant de traiter la requête
module.exports = async (req, res) => {
  try {
    await ensureDB();
  } catch (err) {
    console.error('DB connection failed:', err.message);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        error: 'Database unavailable',
        message: err.message,
        hint: 'Vérifiez MONGODB_URI dans Vercel → Settings → Environment Variables (URI Atlas mongodb+srv://...)',
      })
    );
    return;
  }

  return app(req, res);
};