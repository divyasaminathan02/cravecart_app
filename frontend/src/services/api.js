import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function fetchHealth() {
  const { data } = await client.get('/health');
  return data;
}

export async function fetchProducts(params = {}) {
  const { data } = await client.get('/api/products', { params });
  return data;
}

export async function fetchFaqs() {
  const { data } = await client.get('/api/faqs');
  return data;
}

export async function sendChatMessage(message, category = null) {
  const { data } = await client.post('/api/chat', {
    message,
    ...(category ? { category } : {}),
  });
  return data;
}
