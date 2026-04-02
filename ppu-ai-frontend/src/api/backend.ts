import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000/api',
});

export const fetchServices = async () => {
  const { data } = await API.get('/services');
  return data;
};

export const askAi = async (txId: string, walletAddress: string, serviceId: string, prompt: string) => {
  const { data } = await API.post('/ai/ask', {
    txId,
    walletAddress,
    serviceId,
    prompt,
  });
  return data;
};
