import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Container from '../../components/common/Container.jsx';
import {
    getAllInquiries,
    updateInquiryStatus,
    deleteInquiry,
} from '../../services/inquiry.service.js';

import './Inquiries.css';

function Inquiries() {
    const [inquiries, setInquiries] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');
    const [search, setSearch] = useState('');
    const filteredInquiries = inquiries.filter((inquiry) => {
        const matchesStatus =
            activeFilter === 'all' || inquiry.status === activeFilter;

        const searchTerm = search.toLowerCase().trim();

        const matchesSearch =
            inquiry.name.toLowerCase().includes(searchTerm) ||
            inquiry.email.toLowerCase().includes(searchTerm) ||
            (inquiry.product?.name || 'Consulta general')
                .toLowerCase()
                .includes(searchTerm);

        return matchesStatus && matchesSearch;
    });
    const handleStatusChange = async (id, newStatus) => {
        try {
            const updatedInquiry = await updateInquiryStatus(id, newStatus);

            setInquiries((prevInquiries) =>
                prevInquiries.map((inquiry) =>
                    inquiry._id === id ? updatedInquiry : inquiry,
                ),
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'No se pudo actualizar el estado de la consulta.',
            );
        }
    };
    const handleDeleteInquiry = async (id) => {
        const confirmed = window.confirm(
            '¿Estás seguro de que querés eliminar esta consulta? Esta acción no se puede deshacer.',
        );

        if (!confirmed) return;

        try {
            await deleteInquiry(id);

            setInquiries((prevInquiries) =>
                prevInquiries.filter((inquiry) => inquiry._id !== id),
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'No se pudo eliminar la consulta.',
            );
        }
    };
    useEffect(() => {
        const fetchInquiries = async () => {
            try {
                const data = await getAllInquiries();

                setInquiries(data.inquiries);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                        'No se pudieron cargar las consultas.',
                );
            } finally {
                setLoading(false);
            }
        };

        fetchInquiries();
    }, []);

    return (
        <section className="inquiries-page">
            <Container>
                <div className="inquiries-page__header">
                    <div>
                        <span>ADMINISTRACIÓN</span>
                        <h1>Consultas recibidas</h1>
                        <p>
                            Desde acá vas a poder consultar y gestionar los
                            mensajes enviados por tus clientes.
                        </p>
                    </div>

                    <Link to="/admin" className="inquiries-back-link">
                        Volver al panel
                    </Link>
                </div>

                {loading && <p>Cargando consultas...</p>}

                {error && <p>{error}</p>}

                {!loading && !error && (
                    <div className="inquiries-list">
                        <div className="inquiries-stats">
                            <div className="inquiries-stat inquiries-stat--pending">
                                <span>Pendientes</span>
                                <strong>
                                    {
                                        inquiries.filter(
                                            (item) => item.status === 'pending',
                                        ).length
                                    }
                                </strong>
                            </div>

                            <div className="inquiries-stat inquiries-stat--contacted">
                                <span>Contactadas</span>
                                <strong>
                                    {
                                        inquiries.filter(
                                            (item) =>
                                                item.status === 'contacted',
                                        ).length
                                    }
                                </strong>
                            </div>

                            <div className="inquiries-stat inquiries-stat--closed">
                                <span>Cerradas</span>
                                <strong>
                                    {
                                        inquiries.filter(
                                            (item) => item.status === 'closed',
                                        ).length
                                    }
                                </strong>
                            </div>
                        </div>

                        <p>Consultas recibidas: {inquiries.length}</p>
                        <div className="inquiries-search">
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar por nombre, correo o producto..."
                                aria-label="Buscar consultas"
                            />
                        </div>
                        <div className="inquiries-filters">
                            <button
                                className={
                                    activeFilter === 'all' ? 'active' : ''
                                }
                                onClick={() => setActiveFilter('all')}
                            >
                                Todas
                            </button>

                            <button
                                className={
                                    activeFilter === 'pending' ? 'active' : ''
                                }
                                onClick={() => setActiveFilter('pending')}
                            >
                                Pendientes
                            </button>

                            <button
                                className={
                                    activeFilter === 'contacted' ? 'active' : ''
                                }
                                onClick={() => setActiveFilter('contacted')}
                            >
                                Contactadas
                            </button>

                            <button
                                className={
                                    activeFilter === 'closed' ? 'active' : ''
                                }
                                onClick={() => setActiveFilter('closed')}
                            >
                                Cerradas
                            </button>
                        </div>
                        {inquiries.length === 0 && (
                            <p>Todavía no hay consultas recibidas.</p>
                        )}

                        {filteredInquiries.map((inquiry) => (
                            <article key={inquiry._id} className="inquiry-card">
                                <div className="inquiry-card__header">
                                    <h2>{inquiry.name}</h2>

                                    <div className="inquiry-card__actions">
                                        <select
                                            className={`inquiry-status inquiry-status--${inquiry.status}`}
                                            value={inquiry.status}
                                            onChange={(e) =>
                                                handleStatusChange(
                                                    inquiry._id,
                                                    e.target.value,
                                                )
                                            }
                                        >
                                            <option value="pending">
                                                Pendiente
                                            </option>
                                            <option value="contacted">
                                                Contactada
                                            </option>
                                            <option value="closed">
                                                Cerrada
                                            </option>
                                        </select>

                                        <button
                                            className="inquiry-delete-button"
                                            onClick={() =>
                                                handleDeleteInquiry(inquiry._id)
                                            }
                                        >
                                            Eliminar
                                        </button>
                                    </div>
                                </div>

                                <p>
                                    <strong>Email:</strong> {inquiry.email}
                                </p>

                                <p>
                                    <strong>Producto:</strong>{' '}
                                    {inquiry.product?.name ||
                                        'Consulta general'}
                                </p>

                                <p>
                                    <strong>Mensaje:</strong>
                                </p>

                                <p>{inquiry.message}</p>

                                <p>
                                    <strong>Fecha:</strong>{' '}
                                    {new Date(inquiry.createdAt).toLocaleString(
                                        'es-AR',
                                    )}
                                </p>
                            </article>
                        ))}
                        {filteredInquiries.length === 0 && (
                            <p>No hay consultas en esta categoría.</p>
                        )}
                    </div>
                )}
            </Container>
        </section>
    );
}

export default Inquiries;
