import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import Container from '../../components/common/Container.jsx';
import { login } from '../../services/auth.service.js';

import './Login.css';

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });

    const [loading, setLoading] = useState(false);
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
        setError('');

        try {
            const data = await login(formData);

            if (data.user.role !== 'admin') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');

                setError('No tenés permisos de administrador.');
                return;
            }

            navigate('/admin/consultas');
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    'No se pudo iniciar sesión. Intentá nuevamente.',
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className="login-page">
            <Container>
                <div className="login-card">
                    <div className="login-card__header">
                        <span>ADMINISTRACIÓN</span>
                        <h1>Iniciar sesión</h1>
                        <p>Ingresá con tu cuenta de administrador.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-form__group">
                            <label htmlFor="email">Correo electrónico</label>

                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="tu@email.com"
                                autoComplete="username"
                                required
                            />
                        </div>

                        <div className="login-form__group">
                            <label htmlFor="password">Contraseña</label>

                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Tu contraseña"
                                autoComplete="current-password"
                                required
                            />
                        </div>

                        {error && <p className="login-form__error">{error}</p>}

                        <button type="submit" disabled={loading}>
                            {loading ? 'Ingresando...' : 'Ingresar'}
                        </button>
                    </form>
                </div>
            </Container>
        </section>
    );
}

export default Login;
