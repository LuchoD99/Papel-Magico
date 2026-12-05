import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { getProductById } from '../../services/product.service.js';
import Container from '../../components/common/Container.jsx';

import './ProductDetail.css';

function ProductDetail() {
    const { id } = useParams();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                setLoading(true);
                setError('');

                const data = await getProductById(id);
                setProduct(data.product);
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
                            product.images.map((image, index) => (
                                <img
                                    key={image.publicId || index}
                                    src={image.url}
                                    alt={`${product.name} - imagen ${index + 1}`}
                                    className="product-detail__image"
                                />
                            ))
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

                        <p className="product-detail__price">
                            {product.pricingType === 'fixed'
                                ? `$${product.price}`
                                : 'Consultar precio'}
                        </p>
                    </div>
                </div>
            </Container>
        </section>
    );
}

export default ProductDetail;
