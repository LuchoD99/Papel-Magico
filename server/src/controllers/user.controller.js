import mongoose from 'mongoose';
import User from '../models/User.js';

// Obtener todos los usuarios internos
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({
            role: { $in: ['admin', 'editor'] },
        })
            .select('-password')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            users,
        });
    } catch (error) {
        console.error('Error al obtener usuarios:', error);

        return res.status(500).json({
            message: 'Error interno del servidor',
        });
    }
};

// Crear un usuario interno
export const createUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password.trim()
        ) {
            return res.status(400).json({
                message: 'Todos los campos son obligatorios',
            });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({
                message: 'El nombre debe tener al menos 2 caracteres',
            });
        }

        if (password.trim().length < 8) {
            return res.status(400).json({
                message: 'La contraseña debe tener al menos 8 caracteres',
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);

        if (!emailIsValid) {
            return res.status(400).json({
                message: 'El email no es válido',
            });
        }

        if (!['admin', 'editor'].includes(role)) {
            return res.status(400).json({
                message: 'El rol seleccionado no es válido',
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail,
        });

        if (existingUser) {
            return res.status(409).json({
                message: 'Ya existe un usuario con ese email',
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password,
            role,
        });

        return res.status(201).json({
            message: 'Usuario registrado correctamente',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        console.error('Error al crear usuario:', error);

        return res.status(500).json({
            message: 'Error interno del servidor',
        });
    }
};

// Editar un usuario interno
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, password, role } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'El ID del usuario no es válido',
            });
        }

        const user = await User.findOne({
            _id: id,
            role: { $in: ['admin', 'editor'] },
        }).select('+password');

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
            });
        }

        if (name !== undefined) {
            if (typeof name !== 'string' || name.trim().length < 2) {
                return res.status(400).json({
                    message: 'El nombre debe tener al menos 2 caracteres',
                });
            }

            user.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== 'string') {
                return res.status(400).json({
                    message: 'El email no es válido',
                });
            }

            const normalizedEmail = email.trim().toLowerCase();

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
                return res.status(400).json({
                    message: 'El email no es válido',
                });
            }

            user.email = normalizedEmail;
        }

        if (password !== undefined && password !== '') {
            if (typeof password !== 'string' || password.trim().length < 8) {
                return res.status(400).json({
                    message: 'La contraseña debe tener al menos 8 caracteres',
                });
            }

            user.password = password;
        }

        if (role !== undefined) {
            if (!['admin', 'editor'].includes(role)) {
                return res.status(400).json({
                    message: 'El rol seleccionado no es válido',
                });
            }

            if (
                user._id.toString() === req.user.id.toString() &&
                role !== user.role
            ) {
                return res.status(400).json({
                    message: 'No podés cambiar tu propio rol',
                });
            }

            user.role = role;
        }

        await user.save();

        return res.status(200).json({
            message: 'Usuario actualizado correctamente',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                isActive: user.isActive,
            },
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: 'Ya existe un usuario con ese email',
            });
        }

        console.error('Error al actualizar usuario:', error);

        return res.status(500).json({
            message: 'Error interno del servidor',
        });
    }
};

// Desactivar un usuario
export const deactivateUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'El ID del usuario no es válido',
            });
        }

        if (id === req.user.id.toString()) {
            return res.status(400).json({
                message: 'No podés desactivar tu propia cuenta',
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: id,
                role: { $in: ['admin', 'editor'] },
            },
            {
                isActive: false,
            },
            {
                returnDocument: 'after',
                runValidators: true,
            },
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
            });
        }

        return res.status(200).json({
            message: 'Usuario desactivado correctamente',
            user,
        });
    } catch (error) {
        console.error('Error al desactivar usuario:', error);

        return res.status(500).json({
            message: 'Error interno del servidor',
        });
    }
};

// Reactivar un usuario
export const activateUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'El ID del usuario no es válido',
            });
        }

        const user = await User.findOneAndUpdate(
            {
                _id: id,
                role: { $in: ['admin', 'editor'] },
            },
            {
                isActive: true,
            },
            {
                returnDocument: 'after',
                runValidators: true,
            },
        ).select('-password');

        if (!user) {
            return res.status(404).json({
                message: 'Usuario no encontrado',
            });
        }

        return res.status(200).json({
            message: 'Usuario reactivado correctamente',
            user,
        });
    } catch (error) {
        console.error('Error al reactivar usuario:', error);

        return res.status(500).json({
            message: 'Error interno del servidor',
        });
    }
};
