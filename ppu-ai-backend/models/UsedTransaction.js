const mongoose = require('mongoose');

const usedTransactionSchema = new mongoose.Schema({
  type: { type: String, enum: ['DEPOSIT', 'USAGE'], required: true },
  
  // For Deposits
  txId: { type: String, unique: true, sparse: true }, 

  // For both
  walletAddress: { type: String, required: true },
  amountMicroAlgo: { type: Number, required: true },

  // For AI Usage
  serviceId: { type: String, required: false },
}, { timestamps: true });

module.exports = mongoose.model('UsedTransaction', usedTransactionSchema);
