import { Router } from 'express';

import {
    getProducts,
    getAllProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    activateProduct,
    getProductById,
} from '../controllers/product.controller.js';

import {
    authenticate,
    authorizeRoles,
} from '../middlewares/auth.middleware.js';

import upload from '../middlewares/upload.middleware.js';

const router = Router();

// Obtener productos (público)
router.get('/', getProducts);

// Crear productos (solo administradores)
router.post(
    '/',
    authenticate,
    authorizeRoles('admin'),
    upload.array('images', 5),
    createProduct,
);

// Editar producto (solo administradores)
router.put(
    '/:id',
    authenticate,
    authorizeRoles('admin'),
    upload.array('images', 5),
    updateProduct,
);

// Eliminar producto (solo administradores)
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteProduct);

// Reactivar producto (solo administradores)
router.patch(
    '/:id/activate',
    authenticate,
    authorizeRoles('admin'),
    activateProduct,
);

// Obtener todos los productos (panel de administración)
router.get('/admin', authenticate, authorizeRoles('admin'), getAllProducts);
// Obtener un producto por su ID (público)
router.get('/:id', getProductById);
export default router;
