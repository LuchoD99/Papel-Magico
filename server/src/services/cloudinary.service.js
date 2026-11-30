import cloudinary from '../config/cloudinary.js';

// Subir una imagen a Cloudinary
export const uploadImage = (fileBuffer) => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: 'impresiones-web/products',
                resource_type: 'image',
            },
            (error, result) => {
                if (error) {
                    return reject(error);
                }

                resolve({
                    url: result.secure_url,
                    publicId: result.public_id,
                });
            },
        );

        uploadStream.end(fileBuffer);
    });
};
// Eliminar una imagen de Cloudinary
export const deleteImage = async (publicId) => {
    return cloudinary.uploader.destroy(publicId, {
        resource_type: 'image',
    });
};
