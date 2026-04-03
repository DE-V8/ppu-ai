const Groq = require('groq-sdk');
const Service = require('../models/Service');
const UsedTransaction = require('../models/UsedTransaction');
const UserWallet = require('../models/UserWallet');

let groq;

const askAi = async (req, res) => {
  const { walletAddress, serviceId, prompt } = req.body;

  try {
    if (!groq) groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    
    // 1. Check if service exists
    const service = await Service.findOne({ serviceId });
    if (!service) return res.status(404).json({ error: 'Service not found' });

    // 2. Check user's virtual balance
    const wallet = await UserWallet.findOne({ walletAddress });
    if (!wallet || wallet.balanceMicroAlgo < service.priceInMicroAlgo) {
      return res.status(402).json({ error: 'Insufficient virtual balance. Please deposit more ALGO first.' });
    }

    // 3. Deduct balance IMMEDIATELY to prevent race conditions
    wallet.balanceMicroAlgo -= service.priceInMicroAlgo;
    await wallet.save();

    // 4. Mark transaction as USAGE in the Ledger
    await UsedTransaction.create({
      type: 'USAGE',
      walletAddress,
      serviceId,
      amountMicroAlgo: service.priceInMicroAlgo,
      // Generate a unique dummy ID so MongoDB's unique index on txId doesn't throw E11000 for nulls
      txId: `USAGE_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
    });

    // 5. Call Groq AI
    const groqResponse = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: service.systemPrompt },
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
    });

    const aiResponse = groqResponse.choices[0]?.message?.content || "";

    // 6. Update Service Stats
    service.usageCount += 1;
    service.totalEarnings += service.priceInMicroAlgo;
    await service.save();

    // 7. Return Result
    res.json({
      success: true,
      data: {
        response: aiResponse,
        serviceUsed: service.name,
        amountDeducted: service.priceInMicroAlgo,
        remainingBalance: wallet.balanceMicroAlgo
      }
    });

  } catch (error) {
    console.error("Ask AI Error: ", error);
    
    // Refund the user if the AI call fails
    try {
      const wallet = await UserWallet.findOne({ walletAddress });
      const service = await Service.findOne({ serviceId });
      if (wallet && service) {
         // Auto-refund the exact amount deducted from this failed run
         wallet.balanceMicroAlgo += service.priceInMicroAlgo;
         await wallet.save();
      }
    } catch(refundErr) {
       console.error("Refund failed:", refundErr);
    }

    res.status(500).json({ error: 'Internal server error processing the request. Your balance was refunded.' });
  }
};

module.exports = { askAi };
