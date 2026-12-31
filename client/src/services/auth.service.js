import api from './api';

// Iniciar sesión
export const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials);

    const { token, user } = response.data;

    // Guardar token y usuario
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));

    return response.data;
};

// Cerrar sesión
export const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
};

// Obtener usuario autenticado
export const getCurrentUser = () => {
    const user = localStorage.getItem('user');

    return user ? JSON.parse(user) : null;
};
