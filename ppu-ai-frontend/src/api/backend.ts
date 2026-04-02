import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api',
});

export const fetchServices = async () => {
  const { data } = await API.get('/services');
  return data;
};

export const fetchWallet = async (walletAddress: string) => {
  const { data } = await API.get(`/wallet/${walletAddress}`);
  return data;
};

export const depositWallet = async (txId: string, walletAddress: string) => {
  const { data } = await API.post('/wallet/deposit', {
    txId,
    walletAddress,
  });
  return data;
};

export const askAi = async (walletAddress: string, serviceId: string, prompt: string) => {
  const { data } = await API.post('/ai/ask', {
    walletAddress,
    serviceId,
    prompt,
  });
  return data;
};
