import api from './api.js';

// Comprobar el estado del servidor
export const checkHealth = async () => {
    const response = await api.get('/health');

    return response.data;
};
