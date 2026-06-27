import axios from 'axios';

const BASE = '/api/portfolio';

export async function uploadCSV(file) {
  const form = new FormData();
  form.append('file', file);
  const { data } = await axios.post(`${BASE}/upload`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function getSummary() {
  const { data } = await axios.get(`${BASE}/summary`);
  return data;
}

export async function resetPortfolio() {
  const { data } = await axios.delete(`${BASE}/reset`);
  return data;
}
