// frontend/src/pages/Home.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';
import API_BASE_URL from '../config';
import { Navigate } from 'react-router-dom';     
import '../animations.css'; // Import animations

const Home = () => {
    const { user } = useAuth(); 
    const [products, setProducts] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await axios.get(`${API_BASE_URL}/api/products`);
                setProducts(response.data);
                setLoading(false);
            } catch (err) {
                setError('Failed to load groceries. Please try again later.');
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    if (!user || user.role !== 'admin') {
        return <Navigate to="/login" />;
    }

    if (loading) return <div className="text-center mt-5 animate-pulse"><h3>Loading fresh groceries...</h3></div>;
    if (error) return <div className="alert alert-danger text-center mt-5">{error}</div>;

    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="container mt-4 animate-fade-up">
            <div className="d-flex flex-column flex-md-row justify-content-between align-items-center mb-4 gap-3">
                <h2 className="mb-0 fw-bold d-flex align-items-center gap-2">
                    <span className="text-success">🍏</span> Shop Fresh Groceries
                </h2>
                <div className="search-box position-relative w-100 w-md-auto" style={{ maxWidth: '400px' }}>
                    <i className="position-absolute top-50 start-0 translate-middle-y ms-3">🔍</i>
                    <input 
                        type="search" 
                        className="form-control rounded-pill ps-5 shadow-sm transition-all focus-ring focus-ring-success" 
                        placeholder="Search for groceries, categories..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>
            
            <div className="row">
                {filteredProducts.length === 0 ? (
                    <div className="col-12 text-center mt-5 animate-fade-up">
                        <h4 className="text-muted">No products found matching "{searchQuery}"</h4>
                        {searchQuery && <button onClick={() => setSearchQuery('')} className="btn btn-outline-secondary mt-3 rounded-pill px-4 hover-scale">Clear Search</button>}
                    </div>
                ) : (
                    filteredProducts.map((product, index) => {
                        // Calculate staggered delay dynamically (restarts every 5 items so it doesn't get too slow)
                        const delayClass = `delay-${(index % 5) + 1}`; 
                        
                        return (
                            <div className={`col-12 col-sm-6 col-md-4 col-lg-3 mb-4 animate-fade-up ${delayClass}`} key={product._id}>
                                <ProductCard product={product} />
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default Home;