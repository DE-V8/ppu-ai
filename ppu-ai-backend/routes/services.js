const express = require('express');
const router = express.Router();
const { getServices, createService, getServiceStats } = require('../controllers/serviceController');

router.get('/', getServices);
router.post('/', createService);
router.get('/stats/:serviceId', getServiceStats);

module.exports = router;
