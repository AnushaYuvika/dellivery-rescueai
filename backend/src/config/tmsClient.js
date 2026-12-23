const axios = require('axios');

const tmsClient = axios.create({
  baseURL: process.env.TMS_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

tmsClient.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${process.env.TMS_API_KEY}`;

  return config;
});

module.exports = tmsClient;