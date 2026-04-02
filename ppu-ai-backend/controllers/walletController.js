const UsedTransaction = require('../models/UsedTransaction');
const UserWallet = require('../models/UserWallet');
const initAlgorand = require('../config/algorand');

const { indexerClient } = initAlgorand();

const getWalletInfo = async (req, res) => {
  try {
    const { address } = req.params;
    
    // Fetch or create wallet dummy
    let wallet = await UserWallet.findOne({ walletAddress: address });
    if (!wallet) {
      wallet = { walletAddress: address, balanceMicroAlgo: 0 };
    }

    const history = await UsedTransaction.find({ walletAddress: address }).sort({ createdAt: -1 });
    
    res.json({
      balance: wallet.balanceMicroAlgo,
      history
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error fetching wallet' });
  }
};

const depositAlgos = async (req, res) => {
  const { txId, walletAddress } = req.body;

  try {
    // 1. Check if txId is already used for deposit
    const existingTx = await UsedTransaction.findOne({ txId, type: 'DEPOSIT' });
    if (existingTx) return res.status(400).json({ error: 'Deposit transaction already processed' });

    // 2. Verify transaction on blockchain
    let txInfo;
    try {
      txInfo = await indexerClient.lookupTransactionByID(txId).do();
    } catch (error) {
      return res.status(402).json({ error: 'Transaction not found or not indexed yet.' });
    }

    const tx = txInfo.transaction;
    const txType = tx['tx-type'] ?? tx['txType'];
    const sender = tx['sender'] ?? tx['snd'];

    if (sender !== walletAddress) return res.status(402).json({ error: 'Sender wallet does not match' });
    if (txType !== 'pay') return res.status(402).json({ error: 'Transaction is not a payment.' });

    const payment = tx['payment-transaction'] ?? tx['paymentTransaction'];
    if (!payment) return res.status(402).json({ error: 'No payment details' });

    const paymentReceiver = payment['receiver'] ?? payment['rcv'];
    const paymentAmount = Number(payment['amount'] ?? payment['amt']);

    if (paymentReceiver !== process.env.RECEIVER_WALLET) {
      return res.status(402).json({ error: 'Payment was not sent to correct correct receiver' });
    }

    // 3. Mark transaction as DEPOSIT
    await UsedTransaction.create({
      type: 'DEPOSIT',
      txId,
      walletAddress,
      amountMicroAlgo: paymentAmount
    });

    // 4. Update the user's virtual balance
    const wallet = await UserWallet.findOneAndUpdate(
      { walletAddress },
      { $inc: { balanceMicroAlgo: paymentAmount } },
      { new: true, upsert: true }
    );

    res.json({ success: true, balance: wallet.balanceMicroAlgo, deposited: paymentAmount });
  } catch (error) {
    console.error("Deposit Error:", error);
    res.status(500).json({ error: 'Server error processing deposit' });
  }
};

module.exports = { getWalletInfo, depositAlgos };
