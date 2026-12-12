const License = require('../models/License');

exports.getAll = async (req, res) => {
  try {
    const filter = {};
    if (req.query.vessel) filter.vessel = req.query.vessel;
    if (req.query.status) filter.status = req.query.status;

    const licenses = await License.find(filter)
      .populate('vessel', 'name')
      .sort({ validTo: 1 });

    res.json(licenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const license = await License.create(req.body);
    const populated = await License.findById(license._id).populate('vessel', 'name');
    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const license = await License.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate('vessel', 'name');
    if (!license) return res.status(404).json({ error: 'Licence non trouvée' });
    res.json(license);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
