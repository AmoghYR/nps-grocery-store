// frontend/src/config.js
// In development: uses localhost. In production: uses the Render backend URL.
// Set VITE_API_URL in your Render Static Site environment variables.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export default API_BASE_URL;
