const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

// 1. Augmenter le timeout global de Jest (ex: 60 secondes)
jest.setTimeout(60000);

beforeAll(async () => {
  // 2. Augmenter le délai de démarrage de l'instance MongoDB (ex: 60000 ms)
  mongoServer = await MongoMemoryServer.create({
    instance: {
      launchTimeout: 60000,
    },
  });

  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;
  process.env.JWT_SECRET = 'test-secret-fishchill';

  await mongoose.connect(uri);
}, 60000); // Timeout explicite de 60s pour le hook beforeAll

afterEach(async () => {
  // 3. Vérifier que la connexion est bien active (readyState === 1) avant de vider les collections
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;
    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongoServer) {
    await mongoServer.stop();
  }
});
