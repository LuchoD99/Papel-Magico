import { useEffect, useState } from 'react';

import { getProducts } from '../../services/product.service';

import './Products.css';

function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadProducts = async () => {
            try {
                const data = await getProducts();
                setProducts(data.products);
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
        <section className="products-page">
            <div className="products-page__header">
                <span>CATÁLOGO</span>

                <h1>Nuestros productos</h1>

                <p>Descubrí nuestros productos y soluciones de impresión.</p>
            </div>

            {loading && <p>Cargando productos...</p>}

            {error && <p>{error}</p>}

            {!loading && !error && products.length === 0 && (
                <p>No hay productos disponibles por el momento.</p>
            )}

            {!loading && !error && products.length > 0 && (
                <div className="products-grid">
                    {products.map((product) => (
                        <article className="product-card" key={product._id}>
                            <div className="product-card__image">
                                {product.images?.length > 0 ? (
                                    <img
                                        src={product.images[0].url}
                                        alt={product.name}
                                    />
                                ) : (
                                    <span>Imagen próximamente</span>
                                )}
                            </div>

                            <div className="product-card__info">
                                {product.category && (
                                    <span className="product-card__category">
                                        {product.category.name}
                                    </span>
                                )}

                                <h2>{product.name}</h2>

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

export default Products;
