import { useEffect, useState } from 'react';
import Container from '../../components/common/Container.jsx';
import { getProducts } from '../../services/product.service';
import { getCategories } from '../../services/category.service.js';
import './Products.css';
import { Link } from 'react-router-dom';
function Products() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('');

    useEffect(() => {
        const loadData = async () => {
            try {
                const [productsData, categoriesData] = await Promise.all([
                    getProducts(),
                    getCategories(),
                ]);

                setProducts(productsData.products);
                setCategories(categoriesData.categories);
            } catch (error) {
                console.error('Error al cargar los datos:', error);
                setError('No se pudieron cargar los productos y categorías.');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    const filteredProducts = products.filter((product) => {
        const matchesSearch = product.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === '' ||
            product.category?._id === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    const formatPrice = (price) => {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency: 'ARS',
            maximumFractionDigits: 0,
        }).format(price);
    };

    return (
        <Container>
            <section className="products-page">
                <div className="products-page__header">
                    <span>CATÁLOGO</span>

                    <h1>Nuestros productos</h1>

                    <p>
                        Descubrí nuestros productos y soluciones de impresión.
                    </p>

                    <div className="products-search">
                        <input
                            type="text"
                            placeholder="Buscar productos..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <div className="products-filter">
                        <label htmlFor="category-filter">
                            Filtrar por categoría:
                        </label>

                        <select
                            id="category-filter"
                            value={selectedCategory}
                            onChange={(event) =>
                                setSelectedCategory(event.target.value)
                            }
                        >
                            <option value="">Todas las categorías</option>

                            {categories.map((category) => (
                                <option key={category._id} value={category._id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading && <p>Cargando productos...</p>}

                {error && <p>{error}</p>}

                {!loading && !error && filteredProducts.length === 0 && (
                    <p>
                        {search || selectedCategory
                            ? 'No encontramos productos que coincidan con tu búsqueda.'
                            : 'No hay productos disponibles por el momento.'}
                    </p>
                )}

                {!loading && !error && filteredProducts.length > 0 && (
                    <div className="products-grid">
                        {filteredProducts.map((product) => (
                            <Link
                                to={`/productos/${product._id}`}
                                className="product-card"
                                key={product._id}
                            >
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
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </Container>
    );
}

export default Products;
