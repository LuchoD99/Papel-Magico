import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Container from '../../components/common/Container.jsx';

import {
    getAllProducts,
    createProduct,
    deleteProduct,
    activateProduct,
    updateProduct,
} from '../../services/product.service.js';

import { getCategories } from '../../services/category.service.js';
import { selectImagesFromDrive } from '../../services/googleDrive.service.js';

import './ProductsAdmin.css';

function ProductsAdmin() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Estados de creación
    const [creating, setCreating] = useState(false);
    const [creatingProduct, setCreatingProduct] = useState(false);
    const [createName, setCreateName] = useState('');
    const [createDescription, setCreateDescription] = useState('');
    const [createCategory, setCreateCategory] = useState('');
    const [createPricingType, setCreatePricingType] = useState('quote');
    const [createPrice, setCreatePrice] = useState('');
    const [createImages, setCreateImages] = useState([]);
    const [createError, setCreateError] = useState('');
    const [selectingCreateImages, setSelectingCreateImages] = useState(false);

    // Estados de edición
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editCategory, setEditCategory] = useState('');
    const [editPricingType, setEditPricingType] = useState('quote');
    const [editPrice, setEditPrice] = useState('');
    const [editImages, setEditImages] = useState([]);
    const [newImages, setNewImages] = useState([]);
    const [editError, setEditError] = useState('');
    const [updating, setUpdating] = useState(false);
    const [selectingEditImages, setSelectingEditImages] = useState(false);

    const [categories, setCategories] = useState([]);
    const [categoriesLoading, setCategoriesLoading] = useState(false);

    // Cargar categorías
    const loadCategories = async () => {
        try {
            setCategoriesLoading(true);

            const data = await getCategories();
            setCategories(data.categories);
        } catch (err) {
            return (
                err.response?.data?.message ||
                'No se pudieron cargar las categorías.'
            );
        } finally {
            setCategoriesLoading(false);
        }

        return '';
    };

    // Abrir modal de creación
    const handleOpenCreate = async () => {
        setCreateName('');
        setCreateDescription('');
        setCreateCategory('');
        setCreatePricingType('quote');
        setCreatePrice('');
        setCreateImages([]);
        setCreateError('');

        setEditingId(null);
        setCreating(true);

        const categoryError = await loadCategories();

        if (categoryError) {
            setCreateError(categoryError);
        }
    };

    // Seleccionar imágenes desde Google Drive para creación
    const handleSelectDriveImages = async () => {
        try {
            setCreateError('');

            const remainingSlots = 5 - createImages.length;

            if (remainingSlots <= 0) {
                setCreateError('Ya alcanzaste el máximo de 5 imágenes.');
                return;
            }

            setSelectingCreateImages(true);

            const files = await selectImagesFromDrive();

            if (!files.length) {
                return;
            }

            if (files.length > remainingSlots) {
                setCreateError(
                    `Solo podés agregar ${remainingSlots} imagen(es) más.`,
                );
                return;
            }

            setCreateImages((currentImages) => [...currentImages, ...files]);
        } catch (err) {
            console.error('Error al seleccionar imágenes de Drive:', err);

            setCreateError(
                err.message ||
                    'No se pudieron seleccionar las imágenes de Google Drive.',
            );
        } finally {
            setSelectingCreateImages(false);
        }
    };

    // Crear producto
    const handleCreateProduct = async (e) => {
        e.preventDefault();

        setCreateError('');

        if (
            !createName.trim() ||
            !createDescription.trim() ||
            !createCategory
        ) {
            setCreateError('Completá todos los campos obligatorios.');
            return;
        }

        if (createPricingType === 'fixed' && createPrice === '') {
            setCreateError('El precio es obligatorio para este producto.');
            return;
        }

        if (createImages.length > 5) {
            setCreateError('Un producto puede tener un máximo de 5 imágenes.');
            return;
        }

        try {
            setCreatingProduct(true);

            const formData = new FormData();

            formData.append('name', createName.trim());
            formData.append('description', createDescription.trim());
            formData.append('category', createCategory);
            formData.append('pricingType', createPricingType);

            if (createPricingType === 'fixed') {
                formData.append('price', createPrice);
            }

            createImages.forEach((image) => {
                formData.append('images', image);
            });

            const data = await createProduct(formData);

            const category = categories.find(
                (item) => item._id === createCategory,
            );

            setProducts((currentProducts) => [
                { ...data.product, category },
                ...currentProducts,
            ]);

            setCreating(false);
            setCreateImages([]);
        } catch (err) {
            setCreateError(
                err.response?.data?.message || 'No se pudo crear el producto.',
            );
        } finally {
            setCreatingProduct(false);
        }
    };

    // Agregar imágenes desde la computadora a creación
    const handleCreateImageChange = (e) => {
        const files = Array.from(e.target.files);

        const remainingSlots = 5 - createImages.length;

        if (files.length > remainingSlots) {
            setCreateError(
                `Solo podés agregar ${remainingSlots} imagen(es) más.`,
            );
            e.target.value = '';
            return;
        }

        setCreateError('');

        setCreateImages((currentImages) => [...currentImages, ...files]);

        e.target.value = '';
    };

    // Activar o desactivar un producto
    const handleToggleStatus = async (product) => {
        const action = product.isActive ? 'desactivar' : 'activar';

        const confirmed = window.confirm(
            `¿Estás seguro de que querés ${action} este producto?`,
        );

        if (!confirmed) return;

        try {
            if (product.isActive) {
                await deleteProduct(product._id);
            } else {
                await activateProduct(product._id);
            }

            setProducts((currentProducts) =>
                currentProducts.map((item) =>
                    item._id === product._id
                        ? { ...item, isActive: !item.isActive }
                        : item,
                ),
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                    'No se pudo actualizar el estado del producto.',
            );
        }
    };

    // Abrir modal de edición
    const handleEditClick = async (product) => {
        setCreating(false);
        setEditingId(product._id);
        setEditName(product.name);
        setEditDescription(product.description);
        setEditCategory(product.category?._id || '');
        setEditPricingType(product.pricingType);
        setEditPrice(product.price ?? '');
        setEditImages(product.images || []);
        setNewImages([]);
        setEditError('');

        const categoryError = await loadCategories();

        if (categoryError) {
            setEditError(categoryError);
        }
    };

    // Agregar imágenes desde la computadora a edición
    const handleImageChange = (e) => {
        const files = Array.from(e.target.files);

        const remainingSlots = 5 - editImages.length - newImages.length;

        if (files.length > remainingSlots) {
            setEditError(
                `Solo podés agregar ${remainingSlots} imagen(es) más.`,
            );
            e.target.value = '';
            return;
        }

        setEditError('');

        setNewImages((currentImages) => [...currentImages, ...files]);

        e.target.value = '';
    };

    // Seleccionar imágenes desde Google Drive para edición
    const handleSelectDriveImagesForEdit = async () => {
        try {
            setEditError('');

            const remainingSlots = 5 - editImages.length - newImages.length;

            if (remainingSlots <= 0) {
                setEditError('Ya alcanzaste el máximo de 5 imágenes.');
                return;
            }

            setSelectingEditImages(true);

            const files = await selectImagesFromDrive();

            if (!files.length) {
                return;
            }

            if (files.length > remainingSlots) {
                setEditError(
                    `Solo podés agregar ${remainingSlots} imagen(es) más.`,
                );
                return;
            }

            setNewImages((currentImages) => [...currentImages, ...files]);
        } catch (err) {
            console.error('Error al seleccionar imágenes de Drive:', err);

            setEditError(
                err.message ||
                    'No se pudieron seleccionar las imágenes de Google Drive.',
            );
        } finally {
            setSelectingEditImages(false);
        }
    };

    // Quitar imágenes actuales
    const handleRemoveExistingImage = (publicId) => {
        setEditImages((currentImages) =>
            currentImages.filter((image) => image.publicId !== publicId),
        );
    };

    // Quitar imágenes nuevas
    const handleRemoveNewImage = (indexToRemove) => {
        setNewImages((currentImages) =>
            currentImages.filter((_, index) => index !== indexToRemove),
        );
    };

    // Actualizar producto
    const handleUpdateProduct = async (e) => {
        e.preventDefault();

        setEditError('');

        if (!editName.trim() || !editDescription.trim() || !editCategory) {
            setEditError('Completá todos los campos obligatorios.');
            return;
        }

        if (editPricingType === 'fixed' && editPrice === '') {
            setEditError('El precio es obligatorio para este producto.');
            return;
        }

        if (editImages.length + newImages.length > 5) {
            setEditError('Un producto puede tener un máximo de 5 imágenes.');
            return;
        }

        try {
            setUpdating(true);

            const formData = new FormData();

            formData.append('name', editName.trim());
            formData.append('description', editDescription.trim());
            formData.append('category', editCategory);
            formData.append('pricingType', editPricingType);

            if (editPricingType === 'fixed') {
                formData.append('price', editPrice);
            }

            const currentProduct = products.find(
                (product) => product._id === editingId,
            );

            formData.append(
                'imagesToDelete',
                JSON.stringify(
                    currentProduct.images
                        .filter(
                            (image) =>
                                !editImages.some(
                                    (remainingImage) =>
                                        remainingImage.publicId ===
                                        image.publicId,
                                ),
                        )
                        .map((image) => image.publicId),
                ),
            );

            newImages.forEach((image) => {
                formData.append('images', image);
            });

            const data = await updateProduct(editingId, formData);

            setProducts((currentProducts) =>
                currentProducts.map((product) =>
                    product._id === editingId
                        ? {
                              ...data.product,
                              category: categories.find(
                                  (category) => category._id === editCategory,
                              ),
                          }
                        : product,
                ),
            );

            setEditingId(null);
            setNewImages([]);
        } catch (err) {
            setEditError(
                err.response?.data?.message ||
                    'No se pudo actualizar el producto.',
            );
        } finally {
            setUpdating(false);
        }
    };

    // Obtener productos
    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await getAllProducts();
                setProducts(data.products);
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                        'No se pudieron cargar los productos.',
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <section className="products-admin-page">
            <Container>
                <div className="products-admin-header">
                    <div>
                        <span>ADMINISTRACIÓN</span>
                        <h1>Gestión de productos</h1>
                        <p>
                            Desde acá vas a poder administrar los productos de
                            tu negocio.
                        </p>
                    </div>

                    <Link to="/admin" className="products-admin-back-link">
                        Volver al panel
                    </Link>
                </div>

                {loading && <p>Cargando productos...</p>}
                {error && <p>{error}</p>}

                {/* Modal de creación */}
                {creating && (
                    <div className="products-admin-modal-overlay">
                        <div
                            className="products-admin-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="create-product-title"
                        >
                            <form
                                className="products-admin-edit-form"
                                onSubmit={handleCreateProduct}
                            >
                                <div className="products-admin-modal-header">
                                    <h2 id="create-product-title">
                                        Nuevo producto
                                    </h2>

                                    <button
                                        type="button"
                                        className="products-admin-modal-close"
                                        onClick={() => setCreating(false)}
                                        disabled={
                                            creatingProduct ||
                                            selectingCreateImages
                                        }
                                        aria-label="Cerrar formulario"
                                    >
                                        ×
                                    </button>
                                </div>

                                {createError && <p>{createError}</p>}

                                <label>Nombre</label>
                                <input
                                    type="text"
                                    value={createName}
                                    onChange={(e) =>
                                        setCreateName(e.target.value)
                                    }
                                />

                                <label>Descripción</label>
                                <textarea
                                    value={createDescription}
                                    onChange={(e) =>
                                        setCreateDescription(e.target.value)
                                    }
                                />

                                <label>Categoría</label>
                                <select
                                    value={createCategory}
                                    onChange={(e) =>
                                        setCreateCategory(e.target.value)
                                    }
                                    disabled={categoriesLoading}
                                >
                                    <option value="">
                                        Seleccioná una categoría
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <label>Tipo de precio</label>
                                <select
                                    value={createPricingType}
                                    onChange={(e) =>
                                        setCreatePricingType(e.target.value)
                                    }
                                >
                                    <option value="quote">A cotizar</option>
                                    <option value="fixed">Precio fijo</option>
                                </select>

                                {createPricingType === 'fixed' && (
                                    <>
                                        <label>Precio</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={createPrice}
                                            onChange={(e) =>
                                                setCreatePrice(e.target.value)
                                            }
                                        />
                                    </>
                                )}

                                <label>Imágenes</label>
                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    onChange={handleCreateImageChange}
                                />

                                <button
                                    type="button"
                                    onClick={handleSelectDriveImages}
                                    disabled={
                                        selectingCreateImages ||
                                        creatingProduct ||
                                        createImages.length >= 5
                                    }
                                >
                                    {selectingCreateImages
                                        ? 'Abriendo Google Drive...'
                                        : 'Seleccionar desde Google Drive'}
                                </button>

                                <p>
                                    Imágenes seleccionadas:{' '}
                                    {createImages.length} / 5
                                </p>

                                {createImages.map((image, index) => (
                                    <div key={`${image.name}-${index}`}>
                                        <span>{image.name}</span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setCreateImages((current) =>
                                                    current.filter(
                                                        (_, i) => i !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                ))}

                                <button
                                    type="submit"
                                    disabled={
                                        creatingProduct ||
                                        categoriesLoading ||
                                        selectingCreateImages
                                    }
                                >
                                    {creatingProduct
                                        ? 'Creando...'
                                        : 'Crear producto'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setCreating(false)}
                                    disabled={
                                        creatingProduct || selectingCreateImages
                                    }
                                >
                                    Cancelar
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {/* Modal de edición */}
                {editingId && (
                    <div className="products-admin-modal-overlay">
                        <div
                            className="products-admin-modal"
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="edit-product-title"
                        >
                            <form
                                className="products-admin-edit-form"
                                onSubmit={handleUpdateProduct}
                            >
                                <div className="products-admin-modal-header">
                                    <h2 id="edit-product-title">
                                        Editar producto
                                    </h2>

                                    <button
                                        type="button"
                                        className="products-admin-modal-close"
                                        onClick={() => setEditingId(null)}
                                        disabled={
                                            updating || selectingEditImages
                                        }
                                        aria-label="Cerrar formulario"
                                    >
                                        ×
                                    </button>
                                </div>

                                {editError && <p>{editError}</p>}

                                <label>Nombre</label>
                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) =>
                                        setEditName(e.target.value)
                                    }
                                />

                                <label>Descripción</label>
                                <textarea
                                    value={editDescription}
                                    onChange={(e) =>
                                        setEditDescription(e.target.value)
                                    }
                                />

                                <label>Categoría</label>
                                <select
                                    value={editCategory}
                                    onChange={(e) =>
                                        setEditCategory(e.target.value)
                                    }
                                    disabled={categoriesLoading}
                                >
                                    <option value="">
                                        Seleccioná una categoría
                                    </option>

                                    {categories.map((category) => (
                                        <option
                                            key={category._id}
                                            value={category._id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>

                                <label>Tipo de precio</label>
                                <select
                                    value={editPricingType}
                                    onChange={(e) =>
                                        setEditPricingType(e.target.value)
                                    }
                                >
                                    <option value="quote">A cotizar</option>
                                    <option value="fixed">Precio fijo</option>
                                </select>

                                {editPricingType === 'fixed' && (
                                    <>
                                        <label>Precio</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={editPrice}
                                            onChange={(e) =>
                                                setEditPrice(e.target.value)
                                            }
                                        />
                                    </>
                                )}

                                <label>Imágenes actuales</label>

                                <div>
                                    {editImages.map((image) => (
                                        <div key={image.publicId}>
                                            <img
                                                src={image.url}
                                                alt="Imagen del producto"
                                                width="100"
                                            />

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveExistingImage(
                                                        image.publicId,
                                                    )
                                                }
                                            >
                                                Quitar imagen
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <label>Agregar imágenes nuevas</label>

                                <input
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    onChange={handleImageChange}
                                />

                                <button
                                    type="button"
                                    onClick={handleSelectDriveImagesForEdit}
                                    disabled={
                                        selectingEditImages ||
                                        updating ||
                                        editImages.length + newImages.length >=
                                            5
                                    }
                                >
                                    {selectingEditImages
                                        ? 'Abriendo Google Drive...'
                                        : 'Seleccionar desde Google Drive'}
                                </button>

                                <p>
                                    Imágenes nuevas seleccionadas:{' '}
                                    {newImages.length}
                                </p>

                                {newImages.map((image, index) => (
                                    <div key={`${image.name}-${index}`}>
                                        <span>{image.name}</span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemoveNewImage(index)
                                            }
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                ))}

                                <button
                                    type="submit"
                                    disabled={updating || selectingEditImages}
                                >
                                    {updating
                                        ? 'Guardando...'
                                        : 'Guardar cambios'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    disabled={updating || selectingEditImages}
                                >
                                    Cancelar
                                </button>
                            </form>
                        </div>
                    </div>
                )}

                {!loading && !error && (
                    <div className="products-admin-list">
                        <div className="products-admin-list-header">
                            <p>Productos registrados: {products.length}</p>

                            <button
                                type="button"
                                className="products-admin-create-button"
                                onClick={handleOpenCreate}
                            >
                                + Nuevo producto
                            </button>
                        </div>

                        <div className="products-admin-grid">
                            {products.map((product) => (
                                <article
                                    className="products-admin-card"
                                    key={product._id}
                                >
                                    <div className="products-admin-card__image">
                                        {product.images?.length > 0 ? (
                                            <img
                                                src={product.images[0].url}
                                                alt={product.name}
                                            />
                                        ) : (
                                            <span>Sin imagen</span>
                                        )}
                                    </div>

                                    <div className="products-admin-card__content">
                                        <h2>{product.name}</h2>

                                        <p>
                                            <strong>Categoría:</strong>{' '}
                                            {product.category?.name ||
                                                'Sin categoría'}
                                        </p>

                                        <p>
                                            <strong>Precio:</strong>{' '}
                                            {product.pricingType === 'fixed'
                                                ? `$${product.price}`
                                                : 'A cotizar'}
                                        </p>

                                        <span
                                            className={
                                                product.isActive
                                                    ? 'products-admin-status products-admin-status--active'
                                                    : 'products-admin-status products-admin-status--inactive'
                                            }
                                        >
                                            {product.isActive
                                                ? 'Activo'
                                                : 'Desactivado'}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleEditClick(product)
                                            }
                                        >
                                            Editar
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleToggleStatus(product)
                                            }
                                        >
                                            {product.isActive
                                                ? 'Desactivar'
                                                : 'Activar'}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
}

export default ProductsAdmin;
