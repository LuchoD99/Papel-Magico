import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import apiRoutes from './routes/index.js';
const app = express();

app.use(helmet());
app.use(
    cors({
        origin: process.env.CLIENT_URL,
    }),
);

app.use(express.json());
app.use(morgan('dev'));

app.use('/api', apiRoutes);

// Manejo de rutas inexistentes
app.use((req, res) => {
    return res.status(404).json({
        message: 'Ruta no encontrada',
    });
});

// Manejo general de errores
app.use((err, req, res, next) => {
    if (
        err.name === 'MulterError' ||
        err.message.includes('Formato de imagen')
    ) {
        console.warn('Error al subir imágenes:', err.message);
    } else {
        console.error('Error del servidor:', err);
    }

    // Errores de Multer
    if (err.name === 'MulterError') {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                message: 'La imagen supera el tamaño máximo permitido de 5 MB',
            });
        }

        if (err.code === 'LIMIT_FILE_COUNT') {
            return res.status(400).json({
                message: 'No se permiten más de 5 imágenes',
            });
        }

        return res.status(400).json({
            message: 'Error al subir las imágenes',
        });
    }

    // Formato de imagen no permitido
    if (
        err.message ===
        'Formato de imagen no permitido. Solo se aceptan JPG, PNG y WEBP'
    ) {
        return res.status(400).json({
            message: err.message,
        });
    }

    // Error general
    return res.status(500).json({
        message: 'Error interno del servidor',
    });
});

export default app;
