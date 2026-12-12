const FuelLog = require('../models/FuelLog');
const Vessel = require('../models/Vessel');

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.vessel) filter.vessel = req.query.vessel;
    if (req.query.type) filter.type = req.query.type;
    if (req.query.from || req.query.to) {
      filter.timestamp = {};
      if (req.query.from) filter.timestamp.$gte = new Date(req.query.from);
      if (req.query.to) filter.timestamp.$lte = new Date(req.query.to);
    }

    const logs = await FuelLog.find(filter)
      .populate('vessel', 'name')
      .sort({ timestamp: -1 })
      .limit(parseInt(req.query.limit) || 100);

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { vessel, type, quantityLiters, remainingLiters, position, notes, timestamp } = req.body;

    if (!vessel || !type || quantityLiters == null) {
      return res.status(400).json({ error: 'vessel, type et quantityLiters sont requis' });
    }

    const log = await FuelLog.create({
      vessel,
      type,
      quantityLiters,
      remainingLiters,
      position,
      notes,
      timestamp: timestamp || new Date(),
    });

    // Mettre à jour le niveau de carburant du navire si remainingLiters fourni
    if (remainingLiters !== undefined && remainingLiters !== null) {
      await Vessel.findByIdAndUpdate(vessel, { currentFuel: remainingLiters });
    } else if (type === 'ravitaillement') {
      // Ajouter au stock actuel
      const v = await Vessel.findById(vessel);
      if (v) {
        const newFuel = (v.currentFuel || 0) + quantityLiters;
        await Vessel.findByIdAndUpdate(vessel, { currentFuel: newFuel });
        log.remainingLiters = newFuel;
        await log.save();
      }
    } else if (type === 'consommation') {
      const v = await Vessel.findById(vessel);
      if (v) {
        const newFuel = Math.max(0, (v.currentFuel || 0) - quantityLiters);
        await Vessel.findByIdAndUpdate(vessel, { currentFuel: newFuel });
        log.remainingLiters = newFuel;
        await log.save();
      }
    }

    const populated = await FuelLog.findById(log._id).populate('vessel', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
