import { Router } from 'express';

import {
    createInquiry,
    getAllInquiries,
    updateInquiryStatus,
    deleteInquiry,
} from '../controllers/inquiry.controller.js';

import {
    authenticate,
    authorizeRoles,
} from '../middlewares/auth.middleware.js';

const router = Router();

// Enviar una consulta (público)
router.post('/', createInquiry);

// Obtener todas las consultas (solo administradores)
router.get('/admin', authenticate, authorizeRoles('admin'), getAllInquiries);
// Actualizar estado de una consulta (solo administradores)
router.patch(
    '/:id/status',
    authenticate,
    authorizeRoles('admin'),
    updateInquiryStatus,
);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteInquiry);
export default router;
