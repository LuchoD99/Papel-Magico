import { Link } from 'react-router-dom';

import './Hero.css';

function Hero() {
    return (
        <section className="hero">
            <div className="hero__content">
                <span className="hero__eyebrow">
                    Soluciones gráficas y de impresión
                </span>

                <h1>Hacemos realidad tus ideas con impresión de calidad</h1>

                <p>
                    Ofrecemos soluciones de impresión para particulares y
                    negocios, combinando calidad, creatividad y atención
                    personalizada.
                </p>

                <div className="hero__actions">
                    <Link to="/productos" className="hero__button">
                        Ver productos
                    </Link>

                    <Link
                        to="/contacto"
                        className="hero__button hero__button--secondary"
                    >
                        Solicitar presupuesto
                    </Link>
                </div>
            </div>
        </section>
    );
}

export default Hero;
