import { Routes, Route } from 'react-router-dom';

import Navbar from './components/layouts/Navbar.jsx';
import Footer from './components/layouts/Footer.jsx';
import MainLayout from './components/layouts/MainLayout.jsx';

import Home from './pages/public/Home.jsx';
import Products from './pages/public/Products.jsx';
import Contact from './pages/public/Contact.jsx';
import ProductDetail from './pages/public/ProductDetail.jsx';

import ProtectedRoute from './components/common/ProtectedRoute.jsx';

import Inquiries from './pages/admin/Inquiries.jsx';
import Login from './pages/admin/Login.jsx';
import Dashboard from './pages/admin/Dashboard.jsx';
import ProductsAdmin from './pages/admin/ProductsAdmin.jsx';
import CategoriesAdmin from './pages/admin/CategoriesAdmin.jsx';
import UsersAdmin from './pages/admin/UsersAdmin.jsx';

function App() {
    return (
        <>
            <Navbar />

            <MainLayout>
                <Routes>
                    {/* Páginas públicas */}
                    <Route path="/" element={<Home />} />
                    <Route path="/productos" element={<Products />} />
                    <Route path="/productos/:id" element={<ProductDetail />} />
                    <Route path="/contacto" element={<Contact />} />

                    {/* Inicio de sesión */}
                    <Route path="/admin/login" element={<Login />} />

                    {/* Secciones exclusivas para administradores */}
                    <Route
                        element={<ProtectedRoute allowedRoles={['admin']} />}
                    >
                        <Route path="/admin" element={<Dashboard />} />

                        <Route
                            path="/admin/categorias"
                            element={<CategoriesAdmin />}
                        />

                        <Route
                            path="/admin/usuarios"
                            element={<UsersAdmin />}
                        />
                    </Route>

                    {/* Secciones para administradores y editores */}
                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={['admin', 'editor']}
                            />
                        }
                    >
                        <Route
                            path="/admin/consultas"
                            element={<Inquiries />}
                        />

                        <Route
                            path="/admin/productos"
                            element={<ProductsAdmin />}
                        />
                    </Route>
                </Routes>
            </MainLayout>

            <Footer />
        </>
    );
}

export default App;
