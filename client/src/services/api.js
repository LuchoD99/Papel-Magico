import axios from 'axios';

// Configuración de la conexión con el backend
const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
});

// Agregar automáticamente el token JWT
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

// Detectar token inválido o vencido
api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const isAdminPage = window.location.pathname.startsWith('/admin');
        const isLoginPage = window.location.pathname === '/admin/login';

        if (status === 401 && isAdminPage && !isLoginPage) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            window.location.href = '/admin/login';
        }

        return Promise.reject(error);
    },
);

export default api;
