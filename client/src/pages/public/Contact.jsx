import Container from '../../components/common/Container.jsx';
import './Contact.css';
function Contact() {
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
            </Container>
        </section>
    );
}

export default Contact;
