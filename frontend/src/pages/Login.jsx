// frontend/src/pages/Login.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../animations.css';
import API_BASE_URL from '../config';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
            const response = await axios.post(`${API_BASE_URL}/api/auth/login`, formData);
            login(response.data.user, response.data.token);
            if (response.data.user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body">
            {/* Added animate-fade-up here */}
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden animate-fade-up" style={{ width: '100%', maxWidth: '420px' }}>
                <div className="card-header bg-success text-white text-center py-4 border-0">
                    <h2 className="mb-1 fw-bold">🛒 FreshCart</h2>
                    <p className="mb-0 small opacity-75">Sign in to your account</p>
                </div>

                <div className="card-body p-4 bg-body-tertiary">
                    {error && (
                        <div className="alert alert-danger rounded-3 py-2 fw-medium slide-in-right" role="alert">
                            ⚠️ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-bold small text-muted text-uppercase">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                className="form-control form-control-lg shadow-sm transition-all"
                                placeholder="you@example.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="mb-4">
                            <label className="form-label fw-bold small text-muted text-uppercase">Password</label>
                            <input
                                type="password"
                                name="password"
                                className="form-control form-control-lg shadow-sm transition-all"
                                placeholder="Enter your password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        {/* Added hover-scale to the button */}
                        <button type="submit" className="btn btn-success btn-lg w-100 fw-bold shadow-sm hover-scale">
                            Sign In
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Login;