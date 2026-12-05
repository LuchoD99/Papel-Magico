import { Routes, Route } from 'react-router-dom';

import Navbar from './components/layouts/Navbar.jsx';
import Footer from './components/layouts/Footer.jsx';

import MainLayout from './components/layouts/MainLayout.jsx';
import Home from './pages/public/Home.jsx';
import Products from './pages/public/Products.jsx';
import Contact from './pages/public/Contact.jsx';
import ProductDetail from './pages/public/ProductDetail.jsx';

function App() {
    return (
        <>
            <Navbar />

            <MainLayout>
                <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/productos" element={<Products />} />
                    <Route path="/productos/:id" element={<ProductDetail />} />
                    <Route path="/contacto" element={<Contact />} />
                </Routes>
            </MainLayout>

            <Footer />
        </>
    );
}

export default App;
