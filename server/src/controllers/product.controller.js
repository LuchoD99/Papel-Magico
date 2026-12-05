import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { uploadImage, deleteImage } from '../services/cloudinary.service.js';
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

// Obtener un producto por su ID (público)
export const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar formato del ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID del producto no es válido',
            });
        }

        // Buscar producto activo
        const product = await Product.findOne({
            _id: id,
            isActive: true,
        }).populate('category', 'name');

        if (!product) {
            return res.status(404).json({
                message: 'Producto no encontrado',
            });
        }

        return res.status(200).json({
            product,
        });
    } catch (error) {
        console.error('Error al obtener el producto:', error);

        return res.status(500).json({
            message: 'Error al obtener el producto',
        });
    }
};

// Crear producto

export const createProduct = async (req, res) => {
    // Registrar las imágenes subidas para poder limpiarlas
    // si falla la creación del producto.
    let uploadedImages = [];
    let productCreated = false;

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

        // Subir imágenes a Cloudinary de forma individual
        // para registrar cada subida exitosa.
        for (const file of files) {
            const uploadedImage = await uploadImage(file.buffer);
            uploadedImages.push(uploadedImage);
        }

        // Crear producto
        const product = await Product.create({
            name: name.trim(),
            description: description.trim(),
            category,
            pricingType,
            ...(pricingType === 'fixed' ? { price: Number(price) } : {}),
            images: uploadedImages,
        });

        productCreated = true;

        return res.status(201).json({
            message: 'Producto creado correctamente',
            product,
        });
    } catch (error) {
        console.error('Error al crear producto:', error);

        // Si no se creó el producto, limpiar las imágenes de Cloudinary
        if (!productCreated && uploadedImages.length > 0) {
            const cleanupResults = await Promise.allSettled(
                uploadedImages.map((image) => deleteImage(image.publicId)),
            );

            const cleanupFailures = cleanupResults.filter(
                (result) =>
                    result.status === 'rejected' ||
                    !['ok', 'not found'].includes(result.value?.result),
            );

            if (cleanupFailures.length > 0) {
                console.error(
                    'No se pudieron limpiar algunas imágenes de Cloudinary',
                );
            }
        }

        return res.status(500).json({
            message: 'Error al crear el producto',
        });
    }
};

// Editar producto

export const updateProduct = async (req, res) => {
    // Seguimiento de las imágenes nuevas para poder limpiarlas
    // si ocurre un error antes de guardar el producto.
    let uploadedImages = [];
    let productSaved = false;

    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: 'El ID del producto no es válido',
            });
        }

        const {
            name,
            description,
            category,
            pricingType,
            price,
            imagesToDelete,
        } = req.body;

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

        // Normalizar las imágenes que se quieren eliminar
        let imagesToDeleteArray = [];

        if (imagesToDelete !== undefined) {
            try {
                imagesToDeleteArray =
                    typeof imagesToDelete === 'string'
                        ? JSON.parse(imagesToDelete)
                        : imagesToDelete;
            } catch {
                return res.status(400).json({
                    message:
                        'El formato de las imágenes a eliminar no es válido',
                });
            }

            if (
                !Array.isArray(imagesToDeleteArray) ||
                !imagesToDeleteArray.every(
                    (publicId) =>
                        typeof publicId === 'string' &&
                        publicId.trim().length > 0,
                )
            ) {
                return res.status(400).json({
                    message:
                        'Las imágenes a eliminar deben ser una lista de publicId válidos',
                });
            }

            // Evitar publicId duplicados
            if (
                new Set(imagesToDeleteArray).size !== imagesToDeleteArray.length
            ) {
                return res.status(400).json({
                    message: 'No se pueden repetir imágenes para eliminar',
                });
            }
        }

        // Comprobar que las imágenes pertenezcan al producto
        const existingPublicIds = product.images.map((image) => image.publicId);

        const imagesToDeleteSet = new Set(imagesToDeleteArray);

        if (
            imagesToDeleteArray.some(
                (publicId) => !existingPublicIds.includes(publicId),
            )
        ) {
            return res.status(400).json({
                message: 'Una o más imágenes no pertenecen a este producto',
            });
        }

        // Obtener imágenes nuevas
        const files = req.files || [];

        // Calcular la cantidad final de imágenes
        const remainingImagesCount =
            product.images.length - imagesToDeleteSet.size;

        if (remainingImagesCount + files.length > 5) {
            return res.status(400).json({
                message: 'Un producto puede tener un máximo de 5 imágenes',
            });
        }

        // Identificar las imágenes que se van a eliminar
        const imagesToDeleteObjects = product.images.filter((image) =>
            imagesToDeleteSet.has(image.publicId),
        );

        // Subir imágenes nuevas a Cloudinary
        // Se utiliza un bucle para registrar cada subida exitosa.
        for (const file of files) {
            const uploadedImage = await uploadImage(file.buffer);
            uploadedImages.push(uploadedImage);
        }

        // Quitar las imágenes seleccionadas
        product.images = product.images.filter(
            (image) => !imagesToDeleteSet.has(image.publicId),
        );

        // Agregar imágenes nuevas
        product.images.push(...uploadedImages);

        // Guardar cambios en MongoDB
        await product.save();

        productSaved = true;

        // Eliminar imágenes anteriores de Cloudinary
        const deletionResults = await Promise.allSettled(
            imagesToDeleteObjects.map((image) => deleteImage(image.publicId)),
        );

        // Identificar eliminaciones fallidas
        const failedDeletions = deletionResults.filter(
            (result) =>
                result.status === 'rejected' ||
                !['ok', 'not found'].includes(result.value?.result),
        );

        return res.status(200).json({
            message: 'Producto actualizado correctamente',
            product,
            ...(failedDeletions.length > 0 && {
                warning:
                    'El producto se actualizó, pero algunas imágenes no pudieron eliminarse de Cloudinary',
            }),
        });
    } catch (error) {
        console.error('Error al actualizar producto:', error);

        // Si MongoDB todavía no guardó el producto,
        // limpiar las imágenes nuevas que se subieron.
        if (!productSaved && uploadedImages.length > 0) {
            const cleanupResults = await Promise.allSettled(
                uploadedImages.map((image) => deleteImage(image.publicId)),
            );

            const cleanupFailures = cleanupResults.filter(
                (result) =>
                    result.status === 'rejected' ||
                    !['ok', 'not found'].includes(result.value?.result),
            );

            if (cleanupFailures.length > 0) {
                console.error(
                    'No se pudieron limpiar algunas imágenes nuevas de Cloudinary',
                );
            }
        }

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
