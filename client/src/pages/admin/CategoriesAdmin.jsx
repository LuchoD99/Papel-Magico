import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Container from '../../components/common/Container';
import {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    activateCategory,
} from '../../services/category.service';

import './CategoriesAdmin.css';

const CategoriesAdmin = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Datos del formulario
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');

    // Mensajes y estados
    const [formError, setFormError] = useState('');
    const [success, setSuccess] = useState('');
    const [saving, setSaving] = useState(false);

    // Edición
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editError, setEditError] = useState('');
    const [updating, setUpdating] = useState(false);

    // Crear categoría
    const handleCreateCategory = async (e) => {
        e.preventDefault();

        setFormError('');
        setSuccess('');

        if (!name.trim()) {
            setFormError('El nombre de la categoría es obligatorio.');
            return;
        }

        try {
            setSaving(true);

            const data = await createCategory({
                name: name.trim(),
                description: description.trim(),
            });

            setCategories((currentCategories) =>
                [...currentCategories, data.category].sort((a, b) =>
                    a.name.localeCompare(b.name),
                ),
            );

            setName('');
            setDescription('');
            setSuccess('Categoría creada correctamente.');
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                    'No se pudo crear la categoría.',
            );
        } finally {
            setSaving(false);
        }
    };

    // Abrir formulario de edición
    const handleEditClick = (category) => {
        setEditingId(category._id);
        setEditName(category.name);
        setEditDescription(category.description || '');
        setEditError('');
        setSuccess('');
        setFormError('');
    };

    // Cancelar edición
    const handleCancelEdit = () => {
        setEditingId(null);
        setEditName('');
        setEditDescription('');
        setEditError('');
    };

    // Actualizar categoría
    const handleUpdateCategory = async (e) => {
        e.preventDefault();

        setEditError('');
        setSuccess('');

        if (!editName.trim()) {
            setEditError('El nombre de la categoría es obligatorio.');
            return;
        }

        try {
            setUpdating(true);

            const data = await updateCategory(editingId, {
                name: editName.trim(),
                description: editDescription.trim(),
            });

            setCategories((currentCategories) =>
                currentCategories
                    .map((category) =>
                        category._id === editingId ? data.category : category,
                    )
                    .sort((a, b) => a.name.localeCompare(b.name)),
            );

            setEditingId(null);
            setEditName('');
            setEditDescription('');
            setSuccess('Categoría actualizada correctamente.');
        } catch (error) {
            setEditError(
                error.response?.data?.message ||
                    'No se pudo actualizar la categoría.',
            );
        } finally {
            setUpdating(false);
        }
    };

    // Desactivar categoría
    const handleDeleteCategory = async (id) => {
        const confirmed = window.confirm(
            '¿Estás seguro de que querés desactivar esta categoría?',
        );

        if (!confirmed) return;

        try {
            const data = await deleteCategory(id);

            setCategories((currentCategories) =>
                currentCategories.map((category) =>
                    category._id === id ? data.category : category,
                ),
            );

            setSuccess('Categoría desactivada correctamente.');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    'No se pudo desactivar la categoría.',
            );
        }
    };

    // Reactivar categoría
    const handleActivateCategory = async (id) => {
        try {
            const data = await activateCategory(id);

            setCategories((currentCategories) =>
                currentCategories.map((category) =>
                    category._id === id ? data.category : category,
                ),
            );

            setSuccess('Categoría reactivada correctamente.');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    'No se pudo reactivar la categoría.',
            );
        }
    };

    // Obtener categorías
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const data = await getAllCategories();
                setCategories(data.categories);
            } catch (error) {
                console.error('Error al obtener categorías:', error);
                setError('No se pudieron cargar las categorías.');
            } finally {
                setLoading(false);
            }
        };

        fetchCategories();
    }, []);

    return (
        <section className="categories-admin">
            <Container>
                <div className="categories-admin__header">
                    <div>
                        <span>ADMINISTRACIÓN</span>
                        <h1>Categorías</h1>
                        <p>Administrá las categorías de tus productos.</p>
                    </div>

                    <Link to="/admin" className="categories-admin__back">
                        Volver al panel
                    </Link>
                </div>

                {loading && <p>Cargando categorías...</p>}

                {error && <p>{error}</p>}

                {!loading && !error && (
                    <div className="categories-admin__content">
                        {/* Mensaje de éxito */}
                        {success && (
                            <p className="categories-admin__success">
                                {success}
                            </p>
                        )}

                        {/* Formulario de creación */}
                        {!editingId && (
                            <form
                                className="categories-admin__form"
                                onSubmit={handleCreateCategory}
                            >
                                <h2>Nueva categoría</h2>

                                <div className="categories-admin__field">
                                    <label htmlFor="category-name">
                                        Nombre de la categoría
                                    </label>

                                    <input
                                        id="category-name"
                                        type="text"
                                        value={name}
                                        onChange={(e) =>
                                            setName(e.target.value)
                                        }
                                        placeholder="Ej: Tarjetas personales"
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="categories-admin__field">
                                    <label htmlFor="category-description">
                                        Descripción
                                    </label>

                                    <textarea
                                        id="category-description"
                                        value={description}
                                        onChange={(e) =>
                                            setDescription(e.target.value)
                                        }
                                        placeholder="Descripción de la categoría (opcional)"
                                        rows={4}
                                    />
                                </div>

                                {formError && (
                                    <p className="categories-admin__error">
                                        {formError}
                                    </p>
                                )}

                                <button type="submit" disabled={saving}>
                                    {saving
                                        ? 'Guardando...'
                                        : 'Crear categoría'}
                                </button>
                            </form>
                        )}

                        {/* Formulario de edición */}
                        {editingId && (
                            <form
                                className="categories-admin__form"
                                onSubmit={handleUpdateCategory}
                            >
                                <h2>Editar categoría</h2>

                                <div className="categories-admin__field">
                                    <label htmlFor="edit-category-name">
                                        Nombre de la categoría
                                    </label>

                                    <input
                                        id="edit-category-name"
                                        type="text"
                                        value={editName}
                                        onChange={(e) =>
                                            setEditName(e.target.value)
                                        }
                                        maxLength={100}
                                        required
                                    />
                                </div>

                                <div className="categories-admin__field">
                                    <label htmlFor="edit-category-description">
                                        Descripción
                                    </label>

                                    <textarea
                                        id="edit-category-description"
                                        value={editDescription}
                                        onChange={(e) =>
                                            setEditDescription(e.target.value)
                                        }
                                        rows={4}
                                    />
                                </div>

                                {editError && (
                                    <p className="categories-admin__error">
                                        {editError}
                                    </p>
                                )}

                                <div>
                                    <button type="submit" disabled={updating}>
                                        {updating
                                            ? 'Guardando...'
                                            : 'Guardar cambios'}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        disabled={updating}
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </form>
                        )}

                        {/* Lista de categorías */}
                        <div className="categories-admin__registered">
                            <h2>
                                Categorías registradas ({categories.length})
                            </h2>

                            {categories.length === 0 ? (
                                <p>Todavía no hay categorías registradas.</p>
                            ) : (
                                <ul>
                                    {categories.map((category) => (
                                        <li key={category._id}>
                                            <div>
                                                <strong>{category.name}</strong>

                                                {category.description && (
                                                    <p>
                                                        {category.description}
                                                    </p>
                                                )}

                                                <span>
                                                    {category.isActive
                                                        ? 'Activa'
                                                        : 'Desactivada'}
                                                </span>
                                            </div>

                                            <div className="categories-admin__actions">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEditClick(
                                                            category,
                                                        )
                                                    }
                                                >
                                                    Editar
                                                </button>

                                                {category.isActive ? (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleDeleteCategory(
                                                                category._id,
                                                            )
                                                        }
                                                    >
                                                        Desactivar
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleActivateCategory(
                                                                category._id,
                                                            )
                                                        }
                                                    >
                                                        Reactivar
                                                    </button>
                                                )}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
};

export default CategoriesAdmin;
