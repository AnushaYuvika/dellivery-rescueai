import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import axios from 'axios'
import App from './App.jsx'
import './index.css';

// Deployed site: send API calls to the Render backend (local dev keeps using the Vite proxy)
if (import.meta.env.VITE_API_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_URL.replace(/\/+$/, '')
}
if (import.meta.env.VITE_OPS_API_KEY) {
  axios.defaults.headers.common['x-ops-api-key'] = import.meta.env.VITE_OPS_API_KEY
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
