import { useState } from 'react';
import { MessageCircle, Mail } from 'lucide-react';

import Container from '../../components/common/Container.jsx';
import { createInquiry } from '../../services/inquiry.service.js';

import './Contact.css';

function Contact() {
    const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER;
    const contactEmail = import.meta.env.VITE_CONTACT_EMAIL;

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        message: '',
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setSuccess('');
        setError('');

        try {
            await createInquiry(formData);

            setSuccess('¡Tu consulta fue enviada correctamente!');

            setFormData({
                name: '',
                email: '',
                message: '',
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'No pudimos enviar tu consulta. Intentá nuevamente.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="contact-page">
            <Container>
                <div className="contact-page__header">
                    <span>CONTACTO</span>

                    <h1>Hablemos de tu próximo proyecto</h1>

                    <p>
                        ¿Tenés alguna consulta o necesitás un presupuesto?
                        Estamos para ayudarte.
                    </p>
                </div>

                <div className="contact-page__cards">
                    <a
                        href={`https://wa.me/${whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="contact-card"
                    >
                        <MessageCircle size={32} />

                        <h2>WhatsApp</h2>

                        <p>Escribinos y respondemos tus consultas.</p>

                        <strong>Enviar mensaje</strong>
                    </a>

                    <a href={`mailto:${contactEmail}`} className="contact-card">
                        <Mail size={32} />

                        <h2>Correo electrónico</h2>

                        <p>Mandanos un correo con tu consulta.</p>

                        <strong>Enviar correo</strong>
                    </a>
                </div>

                <div className="contact-form-section">
                    <h2>Envíanos tu consulta</h2>

                    <p>
                        Completá el formulario y nos pondremos en contacto con
                        vos.
                    </p>

                    <form onSubmit={handleSubmit} className="contact-form">
                        <div className="contact-form__group">
                            <label htmlFor="name">Nombre completo</label>

                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Tu nombre"
                                minLength={3}
                                maxLength={100}
                                required
                            />
                        </div>

                        <div className="contact-form__group">
                            <label htmlFor="email">Correo electrónico</label>

                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="tu@email.com"
                                maxLength={150}
                                required
                            />
                        </div>

                        <div className="contact-form__group">
                            <label htmlFor="message">Mensaje</label>

                            <textarea
                                id="message"
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                placeholder="Contanos qué necesitás..."
                                minLength={10}
                                maxLength={2000}
                                rows={6}
                                required
                            />
                        </div>

                        {success && (
                            <p className="contact-form__success">{success}</p>
                        )}

                        {error && (
                            <p className="contact-form__error">{error}</p>
                        )}

                        <button type="submit" disabled={loading}>
                            {loading ? 'Enviando...' : 'Enviar consulta'}
                        </button>
                    </form>
                </div>
            </Container>
        </section>
    );
}

export default Contact;
