import { Link } from 'react-router-dom';
import { Package, Tags, MessageSquare, Users, ArrowRight } from 'lucide-react';

import Container from '../../components/common/Container.jsx';

import './Dashboard.css';

function Dashboard() {
    const sections = [
        {
            title: 'Productos',
            description: 'Administrá tus productos, precios e imágenes.',
            path: '/admin/productos',
            icon: Package,
        },
        {
            title: 'Categorías',
            description: 'Organizá los productos en diferentes categorías.',
            path: '/admin/categorias',
            icon: Tags,
        },
        {
            title: 'Consultas',
            description: 'Revisá y gestioná los mensajes de tus clientes.',
            path: '/admin/consultas',
            icon: MessageSquare,
        },
        {
            title: 'Usuarios',
            description: 'Administrá los usuarios y sus permisos de acceso.',
            path: '/admin/usuarios',
            icon: Users,
        },
    ];

    return (
        <section className="dashboard-page">
            <Container>
                <div className="dashboard-header">
                    <Link to="/" className="dashboard-back-link">
                        Volver al sitio web
                    </Link>

                    <span>ADMINISTRACIÓN</span>

                    <h1>Panel principal</h1>

                    <p>
                        Bienvenido al panel de administración. Desde acá podés
                        gestionar tu negocio.
                    </p>
                </div>

                <div className="dashboard-grid">
                    {sections.map((section) => {
                        const Icon = section.icon;

                        return (
                            <Link
                                to={section.path}
                                className="dashboard-card"
                                key={section.title}
                            >
                                <div className="dashboard-card__icon">
                                    <Icon size={26} />
                                </div>

                                <h2>{section.title}</h2>

                                <p>{section.description}</p>

                                <span className="dashboard-card__link">
                                    Administrar
                                    <ArrowRight size={16} />
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </Container>
        </section>
    );
}

export default Dashboard;
