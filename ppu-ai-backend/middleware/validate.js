const validateAskRequest = (req, res, next) => {
  const { txId, walletAddress, serviceId, prompt } = req.body;
  if (!txId || !walletAddress || !serviceId || !prompt) {
    return res.status(400).json({ error: 'Missing required fields: txId, walletAddress, serviceId, prompt' });
  }
  if (prompt.length > 5000) {
    return res.status(400).json({ error: 'Prompt is too long (max 5000 chars)' });
  }
  next();
};

module.exports = { validateAskRequest };
