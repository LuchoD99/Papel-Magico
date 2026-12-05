import api from './api.js';

// Obtener las categorías activas
export const getCategories = async () => {
    const response = await api.get('/categories');

    return response.data;
};
