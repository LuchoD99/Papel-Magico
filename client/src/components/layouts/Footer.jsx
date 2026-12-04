import { Link } from 'react-router-dom';

import Container from '../common/Container.jsx';

import './Footer.css';

function Footer() {
    return (
        <footer className="footer">
            <Container className="footer__container">
                <div className="footer__content">
                    <div className="footer__brand">
                        <h3>Impresiones</h3>
                        <p>
                            Soluciones gráficas y de impresión para tu negocio.
                        </p>
                    </div>

                    <nav className="footer__links">
                        <Link to="/">Inicio</Link>
                        <Link to="/productos">Productos</Link>
                        <Link to="/contacto">Contacto</Link>
                    </nav>
                </div>

                <div className="footer__bottom">
                    <p>
                        © {new Date().getFullYear()} Impresiones. Todos los
                        derechos reservados.
                    </p>
                </div>
            </Container>
        </footer>
    );
}

export default Footer;
