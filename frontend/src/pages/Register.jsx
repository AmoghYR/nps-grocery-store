// frontend/src/pages/Register.jsx
import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import API_BASE_URL from '../config';

const Register = () => {
    // State to hold the form inputs
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user' 
    });
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    
    const navigate = useNavigate();

    // Update state when user types
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);
        try {
            // Send data to Node.js backend
            const response = await axios.post(`${API_BASE_URL}/api/auth/register`, formData);
            
            // If successful, show the success message from the backend
            setMessage(response.data.message || 'Registration successful!');
            
            // Clear the form
            setFormData({ name: '', email: '', password: '', role: 'user' });
            
            // Redirect to login after 2 seconds
            setTimeout(() => navigate('/login'), 2000);
            
        } catch (error) {
            // If email already exists or server fails, show error message
            setIsError(true);
            setMessage(error.response?.data?.message || 'Something went wrong');
        }
    };

    return (
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-body">
            <div className="card shadow-lg border-0 rounded-4 overflow-hidden animate-fade-up" style={{ width: '100%', maxWidth: '420px' }}>
                <div className="card-header bg-success text-white text-center py-4 border-0">
                    <h2 className="mb-1 fw-bold">🛒 FreshCart</h2>
                    <p className="mb-0 small opacity-75">Create a new account</p>
                </div>

                <div className="card-body p-4 bg-body-tertiary">
                    {message && (
                        <div className={`alert ${isError ? 'alert-danger' : 'alert-success'} rounded-3 py-2 fw-medium slide-in-right`} role="alert">
                            {isError ? '⚠️' : '✅'} {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label className="form-label fw-bold small text-muted text-uppercase">Full Name</label>
                            <input
                                type="text"
                                name="name"
                                className="form-control form-control-lg shadow-sm transition-all"
                                placeholder="e.g. John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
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
                                placeholder="Create a secure password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-success btn-lg w-100 fw-bold shadow-sm hover-scale">
                            Sign Up
                        </button>
                        <div className="mt-3 text-center">
                            <button type="button" onClick={() => navigate('/login')} className="btn btn-link text-decoration-none text-muted small">
                                Already have an account? Sign In
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Register;