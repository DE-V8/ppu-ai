# PS0306 – Blockchain-Based Pay-Per-Use AI API

## Problem Statement
Build a system where users must **pay before accessing an AI API**, with **secure payment verification and controlled access**.

---

## Core Idea
We are NOT building AI.  
We are building a **payment verification + API access control system**.

---

## System Architecture

Frontend (React)
↓
Blockchain Payment (Algorand + Wallet)
↓
Backend (Verification + Credits + Gatekeeper)
↓
AI API

---

## Blockchain Layer

Platform: Algorand (TestNet)  
Wallet: Pera Wallet  

Responsibilities:
- User sends ALGO
- Transaction ID (txId) is generated
- Backend verifies transaction

---

## Transaction Verification Logic

Pseudo-code:

const tx = getTransaction(txId)

if (tx exists AND tx.receiver == OUR_ADDRESS AND tx.amount >= REQUIRED_AMOUNT)
    valid = true
else
    valid = false

---

## Credit System

Pricing:
1 ALGO = 10 API calls

Calculation:

credits = floor(amount / pricePerCredit)

---

## Data Model

user = {
  wallet: "user_address",
  credits: 10,
  lastTxId: "transaction_id"
}

---

## API Endpoints

### 1. Verify Payment

POST /verify-payment

Request:
{
  "wallet": "user_wallet_address",
  "txId": "transaction_id"
}

Response:
{
  "success": true,
  "credits": 10
}

---

### 2. Get Credits

GET /credits/:wallet

Response:
{
  "credits": 8
}

---

### 3. Use API (Gatekeeper)

POST /use-api

Request:
{
  "wallet": "user_wallet_address",
  "prompt": "Explain AI"
}

Logic:

if (credits > 0)
    credits -= 1
    allow
else
    block

Response (allowed):
{
  "allowed": true
}

Response (blocked):
{
  "allowed": false,
  "error": "Insufficient credits"
}

---

## AI Integration

if (allowed) {
  response = call OpenAI API
  return response
}

---

## Full Flow

1. User connects wallet  
2. User makes payment  
3. Transaction ID generated  
4. Frontend sends txId to backend  
5. Backend verifies transaction  
6. Credits assigned  
7. User calls API  
8. Credits decrease  
9. If credits = 0 → block  

---

## Demo Flow

1. Try API → blocked  
2. Pay via wallet  
3. Show transaction ID  
4. Verify → credits added  
5. Try again → works  
6. Credits decrease  

---

## Critical Rules

- Do NOT allow API without verification  
- Store txId to prevent reuse  
- Always check credits before API call  
- Do NOT expose AI API directly  

---

## What NOT to Build

- Smart contracts  
- Full blockchain system  
- Complex authentication  
- Heavy UI  

---

## Optional Features

- API key system  
- Usage dashboard  
- Rate limiting  
- Tier-based pricing  

---

## 24-Hour Plan

0–4 hrs:
- Wallet integration  
- Payment flow  

4–8 hrs:
- Transaction verification  

8–12 hrs:
- Credit system  

12–16 hrs:
- API gatekeeper  

16–20 hrs:
- AI integration  

20–24 hrs:
- Testing + demo  

---

## Mental Model

Blockchain = Proof of Payment  
Backend = Access Controller  

---

## Final Goal

User pays → verified → credits added → API unlocked → credits decrease  

---

## Your Role (Blockchain)

- Wallet payment flow  
- Transaction verification  
- Credit calculation  
- API access control  

---

## 💻 React Frontend Integration Guide

As a frontend developer, you can take the `ppu-ai-backend/NexusApi.tsx` wrapper and drop it directly into your React project to interact with the Pre-Paid Wallet! 

Here is how you would use it inside a component:

```tsx
import React, { useState, useEffect } from 'react';
import { useNexusWallet, useNexusAI } from './NexusApi';

export default function ChatApp({ walletAddress }) {
  const [balance, setBalance] = useState(0);
  const [response, setResponse] = useState('');

  // 1. Sync balance on load
  useEffect(() => {
    if (walletAddress) {
      fetchWallet(walletAddress).then(data => setBalance(data.balance));
    }
  }, [walletAddress]);

  // 2. Handle a Top Up
  const handleDeposit = async () => {
    // ... logic to trigger Pera Wallet transaction ...
    const txId = "YOUR_PERA_TX_ID";
    
    // Validate with backend to assign virtual ALGO
    const result = await depositWallet(txId, walletAddress);
    setBalance(result.balance); // UI updates instantly!
  };

  // 3. Ask AI (Zero Wallet Pops!)
  const handleAsk = async () => {
    try {
      // Direct API call! It subtracts from the virtual balance automatically.
      const result = await askAi(walletAddress, 'code-reviewer', 'Review my code');
      setResponse(result.data.response);
      setBalance(result.data.remainingBalance); // Update UI
    } catch (err) {
      alert("Insufficient Balance or API Error!");
    }
  };

  return (
    <div>
      <h2>Virtual Balance: {balance / 1000000} ALGO</h2>
      <button onClick={handleDeposit}>Top Up 1 ALGO</button>
      <button onClick={handleAsk}>Generate AI Code Review</button>
      <p>AI: {response}</p>
    </div>
  );
}
```