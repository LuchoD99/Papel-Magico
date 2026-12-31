import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import Container from '../../components/common/Container';

import {
    getUsers,
    createUser,
    updateUser,
    deactivateUser,
    activateUser,
} from '../../services/user.service.js';

import './UsersAdmin.css';

function UsersAdmin() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Modal
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    // Formulario
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('editor');

    // Estados del formulario
    const [formError, setFormError] = useState('');
    const [saving, setSaving] = useState(false);

    // Cargar usuarios
    const loadUsers = useCallback(async () => {
        try {
            setError('');
            const data = await getUsers();
            setUsers(data.users);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                    'No se pudieron cargar los usuarios.',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadUsers();
    }, [loadUsers]);

    // Abrir modal para crear
    const handleNewUser = () => {
        setEditingId(null);
        setIsEditing(false);
        setName('');
        setEmail('');
        setPassword('');
        setRole('editor');
        setFormError('');
        setShowModal(true);
    };

    // Abrir modal para editar
    const handleEdit = (user) => {
        const userId = user._id || user.id;

        setEditingId(userId);
        setIsEditing(true);
        setName(user.name);
        setEmail(user.email);
        setPassword('');
        setRole(user.role);
        setFormError('');
        setShowModal(true);
    };

    // Cerrar modal
    const handleCloseModal = () => {
        if (saving) return;

        setShowModal(false);
        setEditingId(null);
        setFormError('');
    };

    // Guardar usuario
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setSuccess('');

        if (!name.trim() || !email.trim()) {
            setFormError('Completá el nombre y el email.');
            return;
        }

        if (!editingId && !password.trim()) {
            setFormError('La contraseña es obligatoria.');
            return;
        }

        if (password.trim() && password.trim().length < 8) {
            setFormError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }

        const userData = {
            name: name.trim(),
            email: email.trim(),
            role,
        };

        if (password.trim()) {
            userData.password = password;
        }

        try {
            setSaving(true);

            if (editingId) {
                const data = await updateUser(editingId, userData);

                setUsers((currentUsers) =>
                    currentUsers.map((user) =>
                        user._id === editingId
                            ? {
                                  ...data.user,
                                  _id:
                                      data.user._id ||
                                      data.user.id ||
                                      editingId,
                              }
                            : user,
                    ),
                );

                setSuccess('Usuario actualizado correctamente.');
            } else {
                const data = await createUser(userData);

                setUsers((currentUsers) =>
                    [data.user, ...currentUsers].sort(
                        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
                    ),
                );

                setSuccess('Usuario creado correctamente.');
            }

            setShowModal(false);
            setEditingId(null);
        } catch (error) {
            setFormError(
                error.response?.data?.message ||
                    'No se pudo guardar el usuario.',
            );
        } finally {
            setSaving(false);
        }
    };

    // Desactivar usuario
    const handleDeactivate = async (id) => {
        const confirmed = window.confirm(
            '¿Estás seguro de que querés desactivar este usuario?',
        );

        if (!confirmed) return;

        try {
            const data = await deactivateUser(id);

            setUsers((currentUsers) =>
                currentUsers.map((user) =>
                    user._id === id ? data.user : user,
                ),
            );

            setSuccess('Usuario desactivado correctamente.');
            setError('');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    'No se pudo desactivar el usuario.',
            );
        }
    };

    // Reactivar usuario
    const handleActivate = async (id) => {
        try {
            const data = await activateUser(id);

            setUsers((currentUsers) =>
                currentUsers.map((user) =>
                    user._id === id ? data.user : user,
                ),
            );

            setSuccess('Usuario reactivado correctamente.');
            setError('');
        } catch (error) {
            alert(
                error.response?.data?.message ||
                    'No se pudo reactivar el usuario.',
            );
        }
    };

    return (
        <section className="users-admin">
            <Container>
                <div className="users-admin__header">
                    <div>
                        <span>ADMINISTRACIÓN</span>
                        <h1>Gestión de usuarios</h1>
                        <p>
                            Administrá los usuarios que tienen acceso al
                            sistema.
                        </p>
                    </div>

                    <Link to="/admin" className="users-admin__back">
                        Volver al panel
                    </Link>
                </div>

                <div className="users-admin__content">
                    <div className="users-admin__top">
                        <div>
                            <h2>Usuarios registrados</h2>
                            <p>Total de usuarios internos: {users.length}</p>
                        </div>

                        <button
                            type="button"
                            className="users-admin__new"
                            onClick={handleNewUser}
                        >
                            + Nuevo usuario
                        </button>
                    </div>

                    {success && (
                        <p className="users-admin__success">{success}</p>
                    )}

                    {loading && <p>Cargando usuarios...</p>}

                    {error && <p className="users-admin__error">{error}</p>}

                    {!loading && !error && users.length === 0 && (
                        <p>Todavía no hay usuarios registrados.</p>
                    )}

                    {!loading && users.length > 0 && (
                        <div className="users-admin__table-wrapper">
                            <table className="users-admin__table">
                                <thead>
                                    <tr>
                                        <th>Nombre</th>
                                        <th>Email</th>
                                        <th>Rol</th>
                                        <th>Estado</th>
                                        <th>Acciones</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user._id || user.id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>

                                            <td>
                                                <span
                                                    className={`users-admin__role users-admin__role--${user.role}`}
                                                >
                                                    {user.role === 'admin'
                                                        ? 'Administrador'
                                                        : 'Editor'}
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={
                                                        user.isActive
                                                            ? 'users-admin__status users-admin__status--active'
                                                            : 'users-admin__status users-admin__status--inactive'
                                                    }
                                                >
                                                    {user.isActive
                                                        ? 'Activo'
                                                        : 'Desactivado'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="users-admin__actions">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleEdit(user)
                                                        }
                                                    >
                                                        Editar
                                                    </button>

                                                    {user.isActive ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleDeactivate(
                                                                    user._id,
                                                                )
                                                            }
                                                        >
                                                            Desactivar
                                                        </button>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleActivate(
                                                                    user._id,
                                                                )
                                                            }
                                                        >
                                                            Reactivar
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {showModal && (
                    <div className="users-admin__overlay">
                        <div className="users-admin__modal">
                            <div className="users-admin__modal-header">
                                <h2>
                                    {isEditing
                                        ? 'Editar usuario'
                                        : 'Nuevo usuario'}
                                </h2>

                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    disabled={saving}
                                    aria-label="Cerrar"
                                >
                                    ×
                                </button>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="users-admin__field">
                                    <label htmlFor="user-name">
                                        Nombre completo
                                    </label>
                                    <input
                                        id="user-name"
                                        type="text"
                                        value={name}
                                        onChange={(e) =>
                                            setName(e.target.value)
                                        }
                                        placeholder="Nombre del usuario"
                                        minLength={2}
                                        required
                                    />
                                </div>

                                <div className="users-admin__field">
                                    <label htmlFor="user-email">Email</label>
                                    <input
                                        id="user-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        placeholder="usuario@ejemplo.com"
                                        required
                                    />
                                </div>

                                <div className="users-admin__field">
                                    <label htmlFor="user-password">
                                        Contraseña
                                    </label>
                                    <input
                                        id="user-password"
                                        type="password"
                                        value={password}
                                        onChange={(e) =>
                                            setPassword(e.target.value)
                                        }
                                        placeholder={
                                            editingId
                                                ? 'Dejar vacío para mantener la actual'
                                                : 'Mínimo 8 caracteres'
                                        }
                                        minLength={8}
                                        required={!editingId}
                                    />
                                    {editingId && (
                                        <small>
                                            Solo completá este campo si querés
                                            cambiar la contraseña.
                                        </small>
                                    )}
                                </div>

                                <div className="users-admin__field">
                                    <label htmlFor="user-role">Rol</label>
                                    <select
                                        id="user-role"
                                        value={role}
                                        onChange={(e) =>
                                            setRole(e.target.value)
                                        }
                                    >
                                        <option value="editor">Editor</option>
                                        <option value="admin">
                                            Administrador
                                        </option>
                                    </select>
                                </div>

                                {formError && (
                                    <p className="users-admin__error">
                                        {formError}
                                    </p>
                                )}

                                <div className="users-admin__modal-actions">
                                    <button
                                        type="button"
                                        onClick={handleCloseModal}
                                        disabled={saving}
                                        className="users-admin__cancel"
                                    >
                                        Cancelar
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving}
                                        className="users-admin__save"
                                    >
                                        {saving
                                            ? 'Guardando...'
                                            : editingId
                                              ? 'Guardar cambios'
                                              : 'Crear usuario'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
}

export default UsersAdmin;
