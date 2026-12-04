import api from './api.js';

// Obtener los productos activos
export const getProducts = async () => {
    const response = await api.get('/products');

    return response.data;
};
