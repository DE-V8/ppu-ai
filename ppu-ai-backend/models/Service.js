const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema({
  serviceId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  priceInMicroAlgo: { type: Number, required: true },
  systemPrompt: { type: String, required: true }, // hidden from public API
  creatorWallet: { type: String, required: true },
  usageCount: { type: Number, default: 0 },
  totalEarnings: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Service', serviceSchema);
