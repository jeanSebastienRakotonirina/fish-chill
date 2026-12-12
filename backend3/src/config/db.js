const mongoose = require('mongoose');

/**
 * Connexion MongoDB compatible serverless (Vercel) et classique.
 * - Réutilise la connexion existante (readyState >= 1)
 * - Ne fait pas process.exit() (dangereux en serverless)
 * - Timeout plus court pour échouer vite sur Vercel
 */
const connectDB = async () => {
  // Déjà connecté
  if (mongoose.connection.readyState >= 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      'MONGODB_URI manquant. Sur Vercel : Settings → Environment Variables. ' +
        'Utilisez une URI MongoDB Atlas (mongodb+srv://...).'
    );
  }

  // Évite le buffering timeout silencieux de 10s
  mongoose.set('bufferCommands', false);

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      maxPoolSize: 10,
    });
    console.log(`MongoDB connecté: ${conn.connection.host}`);
    return conn.connection;
  } catch (error) {
    console.error(`Erreur MongoDB: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;