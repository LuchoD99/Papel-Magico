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
// Obtener todos los productos (administración)
export const getAllProducts = async () => {
    const response = await api.get('/products/admin');

    return response.data;
};
// Crear producto (administración)
export const createProduct = async (productData) => {
    const response = await api.post('/products', productData);

    return response.data;
};
// Editar producto (administración)
export const updateProduct = async (id, productData) => {
    const response = await api.put(`/products/${id}`, productData);

    return response.data;
};
// Eliminar producto (administración)
export const deleteProduct = async (id) => {
    const response = await api.delete(`/products/${id}`);

    return response.data;
};
// Reactivar producto (administración)
export const activateProduct = async (id) => {
    const response = await api.patch(`/products/${id}/activate`);

    return response.data;
};
