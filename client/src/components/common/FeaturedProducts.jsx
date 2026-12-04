import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { getProducts } from '../../services/product.service.js';

import './FeaturedProducts.css';

function FeaturedProducts() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await getProducts();

                setProducts(data.products.slice(0, 3));
            } catch (error) {
                console.error('Error al cargar los productos:', error);
                setError('No se pudieron cargar los productos.');
            } finally {
                setLoading(false);
            }
        };

        loadProducts();
    }, []);

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0,
        }).format(price);
    };

    return (
        <section className="featured-products">
            <div className="featured-products__header">
                <div>
                    <span className="featured-products__eyebrow">
                        Nuestros trabajos
                    </span>

                    <h2>Productos destacados</h2>

                    <p>Conocé algunas de nuestras soluciones de impresión.</p>
                </div>

                <Link to="/productos" className="featured-products__view-all">
                    Ver todos los productos
                </Link>
            </div>

            {loading && <p>Cargando productos...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && products.length === 0 && (
                <p>No hay productos disponibles por el momento.</p>
            )}

            {!loading && !error && products.length > 0 && (
                <div className="featured-products__grid">
                    {products.map((product) => (
                        <article
                            className="featured-products__card"
                            key={product._id}
                        >
                            <div className="featured-products__image">
                                {product.images?.length > 0 ? (
                                    <img
                                        src={product.images[0].url}
                                        alt={product.name}
                                    />
                                ) : (
                                    <span>Imagen próximamente</span>
                                )}
                            </div>

                            <div className="featured-products__info">
                                {product.category && (
                                    <span>{product.category.name}</span>
                                )}

                                <h3>{product.name}</h3>

                                <p>{product.description}</p>

                                <strong>
                                    {product.pricingType === 'fixed'
                                        ? formatPrice(product.price)
                                        : 'Consultar precio'}
                                </strong>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}

export default FeaturedProducts;
