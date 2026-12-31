import api from './api';

// Enviar una consulta
export const createInquiry = async (inquiryData) => {
    const response = await api.post('/inquiries', inquiryData);
    return response.data;
};

// Obtener todas las consultas (administración)
export const getAllInquiries = async () => {
    const response = await api.get('/inquiries/admin');
    return response.data;
};

// Actualizar el estado de una consulta
export const updateInquiryStatus = async (id, status) => {
    const response = await api.patch(`/inquiries/${id}/status`, { status });

    return response.data.inquiry;
};
// Eliminar consulta
export const deleteInquiry = async (id) => {
    const response = await api.delete(`/inquiries/${id}`);
    return response.data;
};
