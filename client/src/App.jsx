import { Routes, Route } from 'react-router-dom';

import Home from './pages/public/Home.jsx';
import Products from './pages/public/Products.jsx';

function App() {
    return (
        <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/productos" element={<Products />} />
        </Routes>
    );
}

export default App;
