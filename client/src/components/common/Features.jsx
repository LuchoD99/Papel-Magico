import { Printer, Headset, Lightbulb } from 'lucide-react';

import './Features.css';

const features = [
    {
        id: 1,
        icon: Printer,
        title: 'Calidad de impresión',
        description:
            'Trabajamos para ofrecer impresiones de calidad y excelentes terminaciones.',
    },
    {
        id: 2,
        icon: Headset,
        title: 'Atención personalizada',
        description:
            'Te acompañamos para encontrar la mejor solución para cada proyecto.',
    },
    {
        id: 3,
        icon: Lightbulb,
        title: 'Soluciones creativas',
        description:
            'Ofrecemos alternativas de impresión para particulares y negocios.',
    },
];

function Features() {
    return (
        <section className="features">
            <div className="features__header">
                <span className="features__eyebrow">Nuestro compromiso</span>

                <h2>¿Por qué elegirnos?</h2>

                <p>
                    Nos enfocamos en ofrecer soluciones que se adapten a tus
                    necesidades.
                </p>
            </div>

            <div className="features__grid">
                {features.map((feature) => {
                    const Icon = feature.icon;

                    return (
                        <article className="features__card" key={feature.id}>
                            <div className="features__icon">
                                <Icon size={28} />
                            </div>

                            <h3>{feature.title}</h3>

                            <p>{feature.description}</p>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}

export default Features;
