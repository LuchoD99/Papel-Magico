import api from './api.js';

// Obtener usuarios internos
export const getUsers = async () => {
    const response = await api.get('/users');
    return response.data;
};

// Crear usuario interno
export const createUser = async (userData) => {
    const response = await api.post('/users', userData);
    return response.data;
};

// Editar usuario interno
export const updateUser = async (id, userData) => {
    const response = await api.put(`/users/${id}`, userData);
    return response.data;
};

// Desactivar usuario
export const deactivateUser = async (id) => {
    const response = await api.patch(`/users/${id}/deactivate`);
    return response.data;
};

// Reactivar usuario
export const activateUser = async (id) => {
    const response = await api.patch(`/users/${id}/activate`);
    return response.data;
};
