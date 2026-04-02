const mongoose = require('mongoose');

const userWalletSchema = new mongoose.Schema({
  walletAddress: { type: String, required: true, unique: true },
  balanceMicroAlgo: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('UserWallet', userWalletSchema);
