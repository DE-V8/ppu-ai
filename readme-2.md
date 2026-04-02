# Pay-Per-Use AI API — Backend
### PS0306 | Sponsored by Algorand

A secure Node.js/Express backend that requires users to pay in ALGO (Algorand) before accessing premium AI services. Payment is verified on-chain before any AI response is returned.

---

## How It Works

```
User pays ALGO → Gets Transaction ID
     ↓
POST /api/ai/ask  { txId, walletAddress, serviceId, prompt }
     ↓
Backend verifies txn on Algorand blockchain
     ↓
Checks: correct receiver? enough amount? not already used?
     ↓
Calls Groq AI with hidden system prompt
     ↓
Returns AI response + Algo Explorer link
```

---

## Project Structure

```
ppu-ai-backend/
├── server.js                  # Entry point
├── seed.js                    # Seed default services into DB
├── .env.example               # Copy to .env and fill values
│
├── config/
│   ├── algorand.js            # Algod + Indexer client setup
│   └── db.js                  # MongoDB connection
│
├── models/
│   ├── Service.js             # Premium AI service schema
│   └── UsedTransaction.js     # Replay attack prevention
│
├── middleware/
│   ├── rateLimiter.js         # IP-based rate limiting
│   └── validate.js            # Input validation
│
├── controllers/
│   ├── aiController.js        # Core: verify payment → call Groq
│   ├── serviceController.js   # CRUD for AI services
│   └── walletController.js    # Wallet history + txn verification
│
└── routes/
    ├── ai.js                  # POST /api/ai/ask
    ├── services.js            # GET/POST /api/services
    └── wallet.js              # GET /api/wallet/...
```

---

## Setup

### 1. Clone and install
```bash
git clone <your-repo>
cd ppu-ai-backend
npm install
```

### 2. Create .env
```bash
cp .env.example .env
```
Fill in all values in `.env`:

| Variable | Where to get it |
|---|---|
| `MONGO_URI` | MongoDB Atlas → Connect → Drivers |
| `GROQ_API_KEY` | console.groq.com → API Keys |
| `RECEIVER_WALLET` | Your Pera Wallet TestNet address |
| `ALGORAND_NETWORK` | Set to `testnet` |
| `FRONTEND_URL` | Your React app URL |

### 3. Seed the database
```bash
node seed.js
```
This creates 3 default services:
- **code-reviewer** → 0.1 ALGO
- **resume-analyzer** → 0.2 ALGO
- **business-plan-generator** → 0.3 ALGO

### 4. Start the server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

---

## API Reference

### POST /api/ai/ask
The core endpoint. Submit a verified Algorand txn + your prompt.

**Request body:**
```json
{
  "txId": "ALGORAND_TRANSACTION_ID",
  "walletAddress": "YOUR_58_CHAR_WALLET_ADDRESS",
  "serviceId": "code-reviewer",
  "prompt": "Review this code: function add(a,b){ return a+b }"
}
```

**Success response:**
```json
{
  "success": true,
  "data": {
    "response": "..AI response here..",
    "serviceUsed": "Code Reviewer",
    "txId": "...",
    "amountPaid": 100000,
    "algoExplorerUrl": "https://testnet.algoexplorer.io/tx/..."
  }
}
```

**Error responses:**
| Status | Meaning |
|---|---|
| 400 | Validation error or txn already used |
| 402 | Payment invalid (wrong receiver/amount/sender) |
| 404 | Service not found |
| 429 | Rate limited |
| 500 | Server error |

---

### GET /api/services
Returns all active services (without system prompts).

### POST /api/services
Register a new AI service (Creator Portal).
```json
{
  "serviceId": "my-service",
  "name": "My AI Service",
  "description": "Does amazing things",
  "priceInMicroAlgo": 150000,
  "systemPrompt": "You are an expert in...",
  "creatorWallet": "YOUR_WALLET_ADDRESS"
}
```

### GET /api/services/stats/:serviceId
Returns usage count and total earnings for a service.

### GET /api/wallet/:address/history
Returns all AI calls made by a wallet address.

### GET /api/wallet/verify/:txId
Verifies a transaction on-chain and shows if it was already used.

---

## Security Features

1. **On-chain verification** — Every txn is verified against the Algorand blockchain
2. **Replay attack prevention** — Each txId can only be used once (stored in MongoDB)
3. **Race condition protection** — txId is marked used BEFORE calling Groq
4. **Input validation** — All inputs sanitized and validated
5. **Rate limiting** — 5 AI calls/min per IP, 100 general req/15min per IP
6. **Helmet.js** — Secure HTTP headers
7. **System prompt protection** — System prompts never exposed in API responses
8. **Payload limit** — Request body capped at 10KB

---

## Deploy to Render

1. Push code to GitHub (make sure `.env` is in `.gitignore`)
2. Go to render.com → New Web Service
3. Connect your GitHub repo
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add all environment variables from `.env` in the Render dashboard
7. Deploy!

---

## TestNet Setup

1. Install **Pera Wallet** on your phone
2. Switch to **TestNet** in settings
3. Get free TestNet ALGO from: https://testnet.algoexplorer.io/dispenser
4. Your wallet address is your `RECEIVER_WALLET` value

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Blockchain**: Algorand (algosdk v2)
- **AI**: Groq API (llama-3.1-8b-instant)
- **Security**: Helmet, express-rate-limit