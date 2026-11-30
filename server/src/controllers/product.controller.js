import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { uploadImage } from '../services/cloudinary.service.js';
// Obtener productos activos
export const getProducts = async (req, res) => {
    try {
        const products = await Product.find({ isActive: true })
            .populate('category', 'name')
            .sort({ createdAt: -1 });

        return res.status(200).json({
            products,
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener los productos',
        });
    }
};

// Obtener todos los productos (panel de administración)

export const getAllProducts = async (req, res) => {
    try {
        const { search, category, status, page = 1, limit = 10 } = req.query;

        const filter = {};

        // Buscar por nombre
        if (search !== undefined) {
            if (typeof search !== 'string') {
                return res.status(400).json({
                    message: 'El término de búsqueda no es válido',
                });
            }

            const normalizedSearch = search.trim();

            if (normalizedSearch.length > 100) {
                return res.status(400).json({
                    message:
                        'El término de búsqueda no puede superar los 100 caracteres',
                });
            }

            if (normalizedSearch) {
                const escapedSearch = normalizedSearch.replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&',
                );

                filter.name = {
                    $regex: escapedSearch,
                    $options: 'i',
                };
            }
        }

        // Filtrar por categoría
        if (category) {
            if (!mongoose.Types.ObjectId.isValid(category)) {
                return res.status(400).json({
                    message: 'El ID de la categoría no es válido',
                });
            }

            filter.category = category;
        }

        // Filtrar por estado
        if (status !== undefined) {
            if (!['active', 'inactive'].includes(status)) {
                return res.status(400).json({
                    message: 'El estado debe ser active o inactive',
                });
            }

            filter.isActive = status === 'active';
        }

        // Calcular paginación
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (!Number.isInteger(pageNumber) || pageNumber < 1) {
            return res.status(400).json({
                message: 'El número de página debe ser un entero positivo',
            });
        }

        if (
            !Number.isInteger(limitNumber) ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                message: 'El límite debe ser un entero entre 1 y 50',
            });
        }

        const skip = (pageNumber - 1) * limitNumber;

        // Obtener productos
        const products = await Product.find(filter)
            .populate('category', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNumber);

        const totalProducts = await Product.countDocuments(filter);

        return res.status(200).json({
            products,
            pagination: {
                currentPage: pageNumber,
                totalPages: Math.ceil(totalProducts / limitNumber),
                totalProducts,
                limit: limitNumber,
            },
        });
    } catch (error) {
        return res.status(500).json({
            message: 'Error al obtener todos los productos',
        });
    }
};

// Crear producto

export const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            category,
            pricingType = 'quote',
            price,
        } = req.body;

        // Validar campos obligatorios
        if (
            typeof name !== 'string' ||
            name.trim().length < 3 ||
            name.trim().length > 100 ||
            typeof description !== 'string' ||
            description.trim().length < 3 ||
            description.trim().length > 2000 ||
            !category
        ) {
            return res.status(400).json({
                message:
                    'El nombre debe tener entre 3 y 100 caracteres y la descripción entre 3 y 2000 caracteres. La categoría es obligatoria',
            });
        }

        // Validar ID de categoría
        if (!mongoose.Types.ObjectId.isValid(category)) {
            return res.status(400).json({
                message: 'El ID de la categoría no es válido',
            });
        }

        // Validar tipo de precio
        if (!['fixed', 'quote'].includes(pricingType)) {
            return res.status(400).json({
                message: 'El tipo de precio no es válido',
            });
        }

        // Validar precio para productos a cotizar
        if (
            pricingType === 'quote' &&
            price !== undefined &&
            price !== null &&
            price !== ''
        ) {
            return res.status(400).json({
                message:
                    'Los productos a cotizar no deben tener un precio fijo',
            });
        }

        // Validar precio para productos con precio fijo
        if (
            pricingType === 'fixed' &&
            (price === undefined ||
                price === null ||
                (typeof price !== 'number' && typeof price !== 'string') ||
                (typeof price === 'string' && !price.trim()) ||
                !Number.isFinite(Number(price)) ||
                Number(price) < 0)
        ) {
            return res.status(400).json({
                message: 'El precio debe ser un número mayor o igual a cero',
            });
        }

        // Comprobar que la categoría exista y esté activa
        const existingCategory = await Category.findOne({
            _id: category,
            isActive: true,
        });

        if (!existingCategory) {
            return res.status(400).json({
                message: 'La categoría no existe o está desactivada',
            });
        }

        // Obtener imágenes recibidas por Multer
        const files = req.files || [];

        // Subir imágenes a Cloudinary
        const uploadedImages = await Promise.all(
            files.map((file) => uploadImage(file.buffer)),
        );

        // Crear producto
        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            category,
            pricingType,
            ...(pricingType === 'fixed' ? { price: Number(price) } : {}),
            images: uploadedImages,
        });

        return res.status(201).json({
            message: 'Producto creado correctamente',
            product,
        });
    } catch (error) {
        console.error('Error al crear producto:', error);

        return res.status(500).json({
            message: 'Error al crear el producto',
        });
    }
};

// Editar producto

export const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID del producto no es válido',
            });
        }

        const { name, description, category, pricingType, price } = req.body;

        // Buscar el producto
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado',
            });
        }

        // Validar nombre
        if (name !== undefined) {
            if (
                typeof name !== 'string' ||
                name.trim().length < 3 ||
                name.trim().length > 100
            ) {
                return res.status(400).json({
                    message: 'El nombre debe tener entre 3 y 100 caracteres',
                });
            }

            product.name = name.trim();
        }

        // Validar descripción
        if (description !== undefined) {
            if (
                typeof description !== 'string' ||
                description.trim().length < 3 ||
                description.trim().length > 2000
            ) {
                return res.status(400).json({
                    message:
                        'La descripción debe tener entre 3 y 2000 caracteres',
                });
            }

            product.description = description.trim();
        }

        // Validar categoría
        if (category !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(category)) {
                return res.status(400).json({
                    message: 'El ID de la categoría no es válido',
                });
            }

            const existingCategory = await Category.findOne({
                _id: category,
                isActive: true,
            });

            if (!existingCategory) {
                return res.status(400).json({
                    message: 'La categoría no existe o está desactivada',
                });
            }

            product.category = category;
        }

        // Validar tipo de precio
        if (pricingType !== undefined) {
            if (!['fixed', 'quote'].includes(pricingType)) {
                return res.status(400).json({
                    message: 'El tipo de precio no es válido',
                });
            }

            product.pricingType = pricingType;
        }

        // Validar precio
        if (product.pricingType === 'quote') {
            if (price !== undefined && price !== null && price !== '') {
                return res.status(400).json({
                    message:
                        'Los productos a cotizar no deben tener un precio fijo',
                });
            }

            product.price = undefined;
        } else {
            if (price !== undefined) {
                if (
                    price === null ||
                    (typeof price !== 'number' && typeof price !== 'string') ||
                    (typeof price === 'string' && !price.trim()) ||
                    !Number.isFinite(Number(price)) ||
                    Number(price) < 0
                ) {
                    return res.status(400).json({
                        message:
                            'El precio debe ser un número mayor o igual a cero',
                    });
                }

                product.price = Number(price);
            } else if (product.price === undefined || product.price === null) {
                return res.status(400).json({
                    message:
                        'Los productos con precio fijo deben tener un precio',
                });
            }
        }

        // Obtener imágenes nuevas
        const files = req.files || [];

        // Comprobar que no se supere el máximo de 5 imágenes
        if (product.images.length + files.length > 5) {
            return res.status(400).json({
                message: 'Un producto puede tener un máximo de 5 imágenes',
            });
        }

        // Subir imágenes nuevas a Cloudinary
        const uploadedImages = await Promise.all(
            files.map((file) => uploadImage(file.buffer)),
        );

        // Agregar las imágenes nuevas sin eliminar las anteriores
        product.images.push(...uploadedImages);

        // Guardar cambios
        await product.save();

        return res.status(200).json({
            message: 'Producto actualizado correctamente',
            product,
        });
    } catch (error) {
        console.error('Error al actualizar producto:', error);

        return res.status(500).json({
            message: 'Error interno al actualizar el producto',
        });
    }
};

// Eliminar producto (baja lógica)
export const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID del producto no es válido',
            });
        }

        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado',
            });
        }

        if (!product.isActive) {
            return res.status(400).json({
                message: 'El producto ya está desactivado',
            });
        }

        product.isActive = false;

        await product.save();

        return res.status(200).json({
            message: 'Producto desactivado correctamente',
            product,
        });
    } catch (error) {
        console.error('Error al desactivar producto:', error);

        return res.status(500).json({
            message: 'Error interno al desactivar el producto',
        });
    }
};

export const activateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar formato del ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID del producto no es válido',
            });
        }

        // Buscar el producto
        const product = await Product.findById(id);

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado',
            });
        }

        // Comprobar si ya está activo
        if (product.isActive) {
            return res.status(400).json({
                message: 'El producto ya está activo',
            });
        }
        // Comprobar que la categoría exista y esté activa
        const existingCategory = await Category.findOne({
            _id: product.category,
            isActive: true,
        });

        if (!existingCategory) {
            return res.status(400).json({
                message:
                    'No se puede reactivar el producto porque su categoría no existe o está desactivada',
            });
        }

        // Reactivar producto
        product.isActive = true;

        await product.save();

        return res.status(200).json({
            message: 'Producto reactivado correctamente',
            product,
        });
    } catch (error) {
        console.error('Error al reactivar producto:', error);

        return res.status(500).json({
            message: 'Error interno al reactivar el producto',
        });
    }
};
