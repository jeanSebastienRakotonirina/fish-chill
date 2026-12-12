const app = require('./app');
const connectDB = require('./config/db');
const { connectMQTT } = require('./services/mqttService');
const liveSimulator = require('./services/liveSimulator');

const PORT = process.env.PORT || 3000;

const start = async () => {
  await connectDB();
  if (process.env.NODE_ENV !== 'test') {
    connectMQTT();
    if (process.env.LIVE_SIMULATOR !== 'false') {
      liveSimulator.start(Number(process.env.LIVE_SIM_INTERVAL_MS) || 12000);
    }
  }

  app.listen(PORT, () => {
    console.log(`Fish&Chill backend démarré sur le port ${PORT}`);
    console.log(`Environnement: ${process.env.NODE_ENV || 'development'}`);
  });
};

if (require.main === module) {
  start();
}

module.exports = app;