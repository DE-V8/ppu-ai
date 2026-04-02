const Service = require('../models/Service');

const getServices = async (req, res) => {
  try {
    // Return all services excluding the system prompt
    const services = await Service.find({}, '-systemPrompt');
    res.json(services);
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching services' });
  }
};

const createService = async (req, res) => {
  try {
    const service = await Service.create(req.body);
    res.status(201).json(service);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getServiceStats = async (req, res) => {
  try {
    const service = await Service.findOne({ serviceId: req.params.serviceId }, 'usageCount totalEarnings');
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json(service);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getServices, createService, getServiceStats };
