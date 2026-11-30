import axios from 'axios';

// Configuración de la conexión con el backend
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

export default api;
