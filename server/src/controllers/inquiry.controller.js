import mongoose from 'mongoose';
import Inquiry from '../models/Inquiry.js';
import Product from '../models/Product.js';

// Crear consulta (público)
export const createInquiry = async (req, res) => {
    try {
        const { name, email, product, message } = req.body;

        // Validar nombre
        if (
            typeof name !== 'string' ||
            name.trim().length < 3 ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                message: 'El nombre debe tener entre 3 y 100 caracteres',
            });
        }

        // Validar correo electrónico
        if (
            typeof email !== 'string' ||
            email.trim().length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                message: 'El correo electrónico no es válido',
            });
        }

        // Validar mensaje
        if (
            typeof message !== 'string' ||
            message.trim().length < 10 ||
            message.trim().length > 2000
        ) {
            return res.status(400).json({
                message: 'El mensaje debe tener entre 10 y 2000 caracteres',
            });
        }

        // Validar producto, si se recibió uno
        if (product !== undefined && product !== null && product !== '') {
            if (
                typeof product !== 'string' ||
                !mongoose.Types.ObjectId.isValid(product)
            ) {
                return res.status(400).json({
                    message: 'El ID del producto no es válido',
                });
            }

            const existingProduct = await Product.findOne({
                _id: product,
                isActive: true,
            });

            if (!existingProduct) {
                return res.status(400).json({
                    message: 'El producto no existe o está desactivado',
                });
            }
        }

        // Crear consulta
        const inquiry = await Inquiry.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            product: product || null,
            message: message.trim(),
        });

        return res.status(201).json({
            message: 'Consulta enviada correctamente',
            inquiry,
        });
    } catch (error) {
        console.error('Error al crear consulta:', error);

        return res.status(500).json({
            message: 'Error al enviar la consulta',
        });
    }
};
// Obtener todas las consultas (administración)
export const getAllInquiries = async (req, res) => {
    try {
        const inquiries = await Inquiry.find()
            .populate('product', 'name')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            total: inquiries.length,
            inquiries,
        });
    } catch (error) {
        console.error('Error al obtener consultas:', error);

        return res.status(500).json({
            message: 'Error al obtener las consultas',
        });
    }
};
// Actualizar estado de una consulta (administración)
export const updateInquiryStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validar formato del ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID de la consulta no es válido',
            });
        }

        // Validar estado
        const validStatuses = ['pending', 'contacted', 'closed'];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: 'El estado indicado no es válido',
            });
        }

        // Actualizar consulta
        const inquiry = await Inquiry.findByIdAndUpdate(
            id,
            { status },
            { returnDocument: 'after', runValidators: true },
        ).populate('product', 'name');

        if (!inquiry) {
            return res.status(404).json({
                message: 'Consulta no encontrada',
            });
        }

        return res.status(200).json({
            message: 'Estado de la consulta actualizado correctamente',
            inquiry,
        });
    } catch (error) {
        console.error('Error al actualizar consulta:', error);

        return res.status(500).json({
            message: 'Error al actualizar el estado de la consulta',
        });
    }
};
// Eliminar consulta (administración)
export const deleteInquiry = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar formato del ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID de la consulta no es válido',
            });
        }

        // Buscar y eliminar consulta
        const inquiry = await Inquiry.findByIdAndDelete(id);

        if (!inquiry) {
            return res.status(404).json({
                message: 'Consulta no encontrada',
            });
        }

        return res.status(200).json({
            message: 'Consulta eliminada correctamente',
        });
    } catch (error) {
        console.error('Error al eliminar consulta:', error);

        return res.status(500).json({
            message: 'Error al eliminar la consulta',
        });
    }
};
