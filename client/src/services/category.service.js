import api from './api.js';

// Obtener las categorías activas
export const getCategories = async () => {
    const response = await api.get('/categories');
    return response.data;
};

// Crear una categoría
export const createCategory = async (categoryData) => {
    const response = await api.post('/categories', categoryData);
    return response.data;
};

// Editar una categoría
export const updateCategory = async (id, categoryData) => {
    const response = await api.put(`/categories/${id}`, categoryData);
    return response.data;
};

// Desactivar una categoría
export const deleteCategory = async (id) => {
    const response = await api.delete(`/categories/${id}`);
    return response.data;
};

// Reactivar una categoría
export const activateCategory = async (id) => {
    const response = await api.patch(`/categories/${id}/activate`);
    return response.data;
};
// Obtener todas las categorías (administración)
export const getAllCategories = async () => {
    const response = await api.get('/categories/admin');
    return response.data;
};
