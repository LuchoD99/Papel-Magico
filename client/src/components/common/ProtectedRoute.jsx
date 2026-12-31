import { Navigate, Outlet } from 'react-router-dom';
import { getCurrentUser } from '../../services/auth.service.js';

function ProtectedRoute({ allowedRoles = ['admin'] }) {
    const token = localStorage.getItem('token');
    const user = getCurrentUser();

    // Comprobar que exista una sesión
    if (!token || !user) {
        return <Navigate to="/admin/login" replace />;
    }

    // Comprobar los permisos del usuario
    if (!allowedRoles.includes(user.role)) {
        // Los editores vuelven a una sección permitida
        if (user.role === 'editor') {
            return <Navigate to="/admin/consultas" replace />;
        }

        return <Navigate to="/admin/login" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
