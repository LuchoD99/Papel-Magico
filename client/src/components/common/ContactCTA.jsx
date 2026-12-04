import { Link } from 'react-router-dom';

import './ContactCTA.css';

function ContactCTA() {
    return (
        <section className="contact-cta">
            <div className="contact-cta__content">
                <span className="contact-cta__eyebrow">
                    ¿Tenés un proyecto en mente?
                </span>

                <h2>Hagamos realidad tu próxima idea</h2>

                <p>
                    Contanos qué necesitás y te ayudaremos a encontrar la mejor
                    solución de impresión.
                </p>

                <Link to="/contacto" className="contact-cta__button">
                    Contactanos
                </Link>
            </div>
        </section>
    );
}

export default ContactCTA;
