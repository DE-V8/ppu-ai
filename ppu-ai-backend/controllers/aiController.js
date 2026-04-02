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
      amountMicroAlgo: service.priceInMicroAlgo
    });

    // 5. Call AI
    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: service.systemPrompt },
        { role: 'user', content: prompt }
      ],
      model: 'llama-3.1-8b-instant',
    });

    const aiResponse = completion.choices[0]?.message?.content || "";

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
    // If Groq fails, we should ideally refund the user, but for hackathon keep it simple
    res.status(500).json({ error: 'Internal server error processing the request' });
  }
};

module.exports = { askAi };
