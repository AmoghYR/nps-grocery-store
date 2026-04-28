// frontend/src/context/AuthContext.jsx
import { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

// 1. Create the Context
const AuthContext = createContext();

// 2. Create the Provider Component
export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);

    // Check for logged-in user when the app starts
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    // Login function to update state
    const login = (userData, token) => {
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    // Logout function to clear state
    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('cart');
        setUser(null);
    };

    // Global Axios Interceptor: Auto-logout on expired/invalid token (400 or 401)
    useEffect(() => {
        const interceptor = axios.interceptors.response.use(
            (response) => response, // Pass through successful responses
            (error) => {
                const status = error.response?.status;
                const message = error.response?.data?.message || '';

                // If token is invalid or expired, force logout and redirect to login
                if (
                    (status === 400 && (message === 'Invalid Token.' || message.includes('Token'))) ||
                    status === 401
                ) {
                    console.warn('Session expired. Logging out automatically.');
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    localStorage.removeItem('cart');
                    // Redirect to login - use window.location so React Router re-initializes
                    window.location.href = '/login';
                }

                return Promise.reject(error);
            }
        );

        // Cleanup interceptor when this component unmounts
        return () => {
            axios.interceptors.response.eject(interceptor);
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

// 3. Custom Hook for easy access
export const useAuth = () => {
    return useContext(AuthContext);
};