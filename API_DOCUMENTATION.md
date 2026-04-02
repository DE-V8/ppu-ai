# NexusAI Backend API Documentation

Welcome to the NexusAI Backend! We've transitioned to a **Pre-Paid Wallet System** to make frontend integration as easy as possible. You no longer need to trigger Pera Wallet on every single AI message. 

Instead, the user tops up their account **once** using `POST /api/wallet/deposit`. After that, they can instantly chat using `POST /api/ai/ask`!

---

## Base URL
Assuming local development:
`http://localhost:5000`

---

## 1. Top-Up Wallet (Deposit ALGO)
**Endpoint:** `POST /api/wallet/deposit`

**When to call this:**
Call this immediately after the user uses Pera Wallet to send ALGO to the receiver address. This endpoint verifies their payment on the blockchain and credits their virtual account.

**Request Body:**
```json
{
  "txId": "THE_TRANSACTION_ID_FROM_PERA",
  "walletAddress": "THE_USERS_CONNECTED_WALLET"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "balance": 1500000, 
  "deposited": 500000 
}
```
*(Note: all balances are natively handled in microAlgos)*

---

## 2. Generate AI Response 
**Endpoint:** `POST /api/ai/ask`

**When to call this:**
Call this when the user types a prompt and hits "Send" in the chat interface. **No Pera wallet popup is required here!** The backend will silently deduct the cost from their balance.

**Request Body:**
```json
{
  "walletAddress": "THE_USERS_CONNECTED_WALLET",
  "serviceId": "code_reviewer",  // or "resume_analyzer", "business_plan"
  "prompt": "Can you review my Python code?"
}
```

**Success Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "response": "Here is my review of your Python code...",
    "serviceUsed": "Code Reviewer",
    "amountDeducted": 100000,
    "remainingBalance": 1400000
  }
}
```

**Error Responses:**
- `402 Payment Required`: `"Insufficient virtual balance. Please deposit more ALGO first."` (This means you need to show the user a "Top Up" button).
- `404 Not Found`: `"Service not found"`
- `500 Server Error`: `"Internal server error processing the request"`

---

## 3. Get User Balance & History
**Endpoint:** `GET /api/wallet/:walletAddress`

**When to call this:**
Call this when the user loads the dashboard to show them their current balance and a list of their past transactions (both deposits and AI usage).

**No Request Body needed.** Just append the address to the URL.

**Success Response (200 OK):**
```json
{
  "balance": 1400000,
  "history": [
    {
      "type": "USAGE",
      "walletAddress": "USER_WALLET...",
      "amountMicroAlgo": 100000,
      "serviceId": "code_reviewer",
      "createdAt": "2023-10-25T14:48:00.000Z"
    },
    {
      "type": "DEPOSIT",
      "txId": "PAYMENT_TX_ID...",
      "walletAddress": "USER_WALLET...",
      "amountMicroAlgo": 1500000,
      "createdAt": "2023-10-25T14:47:00.000Z"
    }
  ]
}
```

---

## Quick Developer Tips
- Always fetch the `GET /api/wallet/:walletAddress` on page load to pre-fill their balance in the UI Header.
- In `POST /api/ai/ask`, the `txId` is no longer needed. Pass the `walletAddress` directly so the backend knows whose balance to deduct.
- **Amounts:** Standard Algo amounts are stored in the database as `MicroAlgos` (1 ALGO = 1,000,000 MicroAlgos).
