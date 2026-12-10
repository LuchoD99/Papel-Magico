import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import { getProductById } from '../../services/product.service.js';
import Container from '../../components/common/Container.jsx';

import './ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError('');

                const data = await getProductById(id);
                setSelectedImageIndex(0);
                setProduct(data.product);
                console.log('Tipo de precio:', data.product.pricingType);
            } catch (error) {
                console.error('Error al obtener el producto:', error);
                setError('No se pudo cargar el producto.');
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    if (loading) {
        return (
            <Container>
                <p>Cargando producto...</p>
            </Container>
        );
    }

    if (error) {
        return (
            <Container>
                <p>{error}</p>
            </Container>
        );
    }

    if (!product) {
        return (
            <Container>
                <p>Producto no encontrado.</p>
            </Container>
        );
    }

    return (
        <section className="product-detail">
            <Container>
                <div className="product-detail__content">
                    <div className="product-detail__gallery">
                        {product.images?.length > 0 ? (
                            <>
                                <img
                                    src={
                                        product.images[selectedImageIndex]
                                            ?.url || product.images[0].url
                                    }
                                    alt={product.name}
                                    className="product-detail__main-image"
                                />

                                <div className="product-detail__thumbnails">
                                    {product.images.map((image, index) => (
                                        <button
                                            key={image.publicId || index}
                                            type="button"
                                            className={`product-detail__thumbnail ${
                                                selectedImageIndex === index
                                                    ? 'product-detail__thumbnail--active'
                                                    : ''
                                            }`}
                                            onClick={() =>
                                                setSelectedImageIndex(index)
                                            }
                                            aria-label={`Ver imagen ${index + 1}`}
                                        >
                                            <img
                                                src={image.url}
                                                alt={`${product.name} - miniatura ${index + 1}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="product-detail__placeholder">
                                <p>Imagen próximamente</p>
                            </div>
                        )}
                    </div>

                    <div className="product-detail__info">
                        <p className="product-detail__category">
                            {product.category?.name}
                        </p>

                        <h1 className="product-detail__title">
                            {product.name}
                        </h1>

                        <p className="product-detail__description">
                            {product.description}
                        </p>

                        <div className="product-detail__pricing">
                            <span className="product-detail__pricing-label">
                                {product.pricingType === 'fixed'
                                    ? 'Precio'
                                    : 'Presupuesto personalizado'}
                            </span>

                            <p className="product-detail__price">
                                {product.pricingType === 'fixed'
                                    ? `$${Number(product.price).toLocaleString('es-AR')}`
                                    : 'Consultar precio'}
                            </p>
                        </div>

                        {product.pricingType === 'quote' && (
                            <button
                                type="button"
                                className="product-detail__quote-button"
                                onClick={() =>
                                    alert(
                                        'Próximamente podrás solicitar tu presupuesto.',
                                    )
                                }
                            >
                                Solicitar presupuesto
                            </button>
                        )}
                        <Link
                            to="/productos"
                            className="product-detail__back-button"
                        >
                            Volver a productos
                        </Link>
                    </div>
                </div>
            </Container>
        </section>
    );
}

export default ProductDetail;
