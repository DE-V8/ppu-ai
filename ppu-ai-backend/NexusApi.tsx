import React, { useState, useEffect, useCallback } from 'react';
// @ts-ignore
import axios, { AxiosResponse } from 'axios';

/**
 * NexusAI Pre-Paid Wallet - React SDK
 * 
 * Instructions for Frontend Developer:
 * Drop this file into your React project (e.g., `src/api/NexusApi.tsx`).
 * It exposes easy-to-use Custom Hooks for 100% seamless backend logic.
 */

const backendUrl = (import.meta as any).env?.VITE_BACKEND_URL || 'http://localhost:5000/api';

const API = axios.create({
  baseURL: backendUrl,
  headers: { 'Content-Type': 'application/json' }
});

export interface Service {
  serviceId: string;
  name: string;
  description: string;
  priceInMicroAlgo: number;
}

export interface WalletData {
  balance: number;
  history: any[];
}

// =========================================================================
// 1. SERVICES HOOK
// =========================================================================
export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/services')
      .then((res: AxiosResponse) => setServices(res.data))
      .catch((err: any) => console.error('Failed to load NexusAI services:', err))
      .finally(() => setLoading(false));
  }, []);

  return { services, loading };
}

// =========================================================================
// 2. WALLET HOOK
// =========================================================================
export function useNexusWallet(walletAddress: string | null) {
  const [balance, setBalance] = useState<number>(0);
  const [history, setHistory] = useState<any[]>([]);
  const [isDepositing, setIsDepositing] = useState(false);

  // Sync wallet on load wrapper
  const refreshWallet = useCallback(async () => {
    if (!walletAddress) return;
    try {
      const { data } = await API.get(`/wallet/${walletAddress}`);
      setBalance(data.balance);
      setHistory(data.history);
    } catch (err: any) {
      console.error("Wallet sync failed:", err);
    }
  }, [walletAddress]);

  useEffect(() => {
    refreshWallet();
  }, [refreshWallet]);

  // Handle validating a deposit from Pera
  const confirmDeposit = async (txId: string) => {
    if (!walletAddress) throw new Error("No wallet connected!");
    setIsDepositing(true);
    try {
      const { data } = await API.post('/wallet/deposit', { txId, walletAddress });
      setBalance(data.balance); // Update react state securely
      return data;
    } finally {
      setIsDepositing(false);
    }
  };

  return { balance, history, confirmDeposit, isDepositing, refreshWallet, setBalance };
}

// =========================================================================
// 3. AI CHAT HOOK
// =========================================================================
export function useNexusAI(walletAddress: string | null, onBalanceUpdate: (newBalance: number) => void) {
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const askModel = async (serviceId: string, prompt: string) => {
    if (!walletAddress) throw new Error("No wallet connected");
    setIsThinking(true);
    setError(null);
    try {
      const { data } = await API.post('/ai/ask', { walletAddress, serviceId, prompt });
      // Instantly sync the global wallet component natively!
      onBalanceUpdate(data.data.remainingBalance);
      return data.data.response;
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message;
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsThinking(false);
    }
  };

  return { askModel, isThinking, error };
}
