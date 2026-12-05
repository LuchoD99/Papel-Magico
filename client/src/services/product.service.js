import api from './api.js';

// Obtener los productos activos
export const getProducts = async () => {
    const response = await api.get('/products');

    return response.data;
};
// Obtener un producto por su ID
export const getProductById = async (id) => {
    const response = await api.get(`/products/${id}`);

    return response.data;
};
