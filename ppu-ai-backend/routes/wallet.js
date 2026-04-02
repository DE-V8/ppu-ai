const express = require('express');
const router = express.Router();
const { getWalletInfo, depositAlgos } = require('../controllers/walletController');

router.get('/:address', getWalletInfo); // Returns balance and history
router.post('/deposit', depositAlgos);

module.exports = router;
