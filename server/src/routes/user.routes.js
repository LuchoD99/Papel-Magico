import { Router } from 'express';

import {
    getUsers,
    createUser,
    updateUser,
    deactivateUser,
    activateUser,
} from '../controllers/user.controller.js';

import {
    authenticate,
    authorizeRoles,
} from '../middlewares/auth.middleware.js';

const router = Router();

// Todas las rutas requieren autenticación de administrador
router.use(authenticate);
router.use(authorizeRoles('admin'));

// Obtener usuarios internos
router.get('/', getUsers);

// Crear usuario interno
router.post('/', createUser);

// Editar usuario interno
router.put('/:id', updateUser);

// Desactivar usuario
router.patch('/:id/deactivate', deactivateUser);

// Reactivar usuario
router.patch('/:id/activate', activateUser);

export default router;
