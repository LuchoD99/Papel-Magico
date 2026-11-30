import multer from 'multer';

// Tipos de imágenes permitidos
const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];

// Configuración de almacenamiento en memoria
const storage = multer.memoryStorage();

// Validación del tipo de archivo
const fileFilter = (req, file, cb) => {
    if (allowedMimeTypes.includes(file.mimetype)) {
        return cb(null, true);
    }

    cb(
        new Error(
            'Formato de imagen no permitido. Solo se aceptan JPG, PNG y WEBP',
        ),
    );
};

// Configuración de Multer
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5 MB por imagen
        files: 5, // Máximo 5 imágenes
    },
});

export default upload;
