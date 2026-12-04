import { Link, NavLink } from 'react-router-dom';

import Container from '../common/Container.jsx';

import './Navbar.css';

function Navbar() {
    return (
        <header className="navbar">
            <Container className="navbar__container">
                <Link to="/" className="navbar__brand">
                    Impresiones
                </Link>

                <div className="navbar__links">
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            isActive
                                ? 'navbar__link navbar__link--active'
                                : 'navbar__link'
                        }
                    >
                        Inicio
                    </NavLink>

                    <NavLink
                        to="/productos"
                        className={({ isActive }) =>
                            isActive
                                ? 'navbar__link navbar__link--active'
                                : 'navbar__link'
                        }
                    >
                        Productos
                    </NavLink>

                    <NavLink
                        to="/contacto"
                        className={({ isActive }) =>
                            isActive
                                ? 'navbar__link navbar__link--active'
                                : 'navbar__link'
                        }
                    >
                        Contacto
                    </NavLink>
                </div>
            </Container>
        </header>
    );
}

export default Navbar;
