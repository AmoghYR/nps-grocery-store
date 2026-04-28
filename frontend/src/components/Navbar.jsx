// frontend/src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext'; 
import { useTheme } from '../context/ThemeContext'; // Dark Mode
// MUI Components
import {
    AppBar, Toolbar, Typography, Button, IconButton, Badge, 
    Box, Drawer, List, ListItem, ListItemButton, ListItemText, 
    Chip, Avatar, Divider, useTheme as useMuiTheme
} from '@mui/material';

// MUI Icons
import MenuIcon from '@mui/icons-material/Menu';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
const favicon = '/favicon.png';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cart } = useCart(); 
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

    const cartItemCount = cart.reduce((total, item) => total + (item.requiresWeight ? 1 : item.quantity), 0);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    // Auto-close mobile navbar on link click
    const closeNav = () => {
        const navbarToggler = document.querySelector('.navbar-toggler');
        const navbarCollapse = document.querySelector('.navbar-collapse');
        if (navbarCollapse && navbarCollapse.classList.contains('show') && navbarToggler) {
            navbarToggler.click();
        }
    };

    return (
        <nav className={`navbar navbar-expand-lg ${theme === 'dark' ? 'navbar-dark bg-dark' : 'navbar-light bg-white'} shadow-sm sticky-top py-2 custom-navbar`}>
            <div className="container">
                {/* Brand */}
                <Link className="navbar-brand d-flex align-items-center gap-2 fw-bolder fs-4" to="/" onClick={closeNav}>
                    <img src={favicon} alt="Logo" className="me-2" style={{ width: '40px', height: '35px', borderRadius: '50%' }} />
                    <span className="brand-text d-none d-md-inline">Sri Nagaraja Provision Stores</span>
                    <span className="brand-text d-inline d-md-none">NPS</span>
                </Link>

                {/* Mobile Toggle Button */}
                <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div className="collapse navbar-collapse" id="navbarNav">
                    {/* PRIMARY NAVIGATION (Left Side) - Useful Routes First */}
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0 fw-medium gap-2 ms-lg-4 align-items-center">
                        <li className="nav-item">
                            <Link className="nav-link fw-bold fs-6" to="/" onClick={closeNav}>🍏 Shop</Link>
                        </li>
                        
                        {/* Admin Routes cleanly integrated into main navigation */}
                        {user?.role === 'admin' && (
                            <>
                                <li className="nav-item ms-lg-3">
                                    <Link className="nav-link text-warning fw-bold" to="/admin" onClick={closeNav}>📦 Inventory</Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link text-info fw-bold" to="/admin-orders" onClick={closeNav}>📋 Orders</Link>
                                </li>
                                <li className="nav-item">
                                    <Link className="nav-link text-danger fw-bold" to="/create-admin" onClick={closeNav}>🛡️ Admins</Link>
                                </li>
                            </>
                        )}
                    </ul>

                    {/* SECONDARY ACTIONS (Right Side) */}
                    <div className="d-flex flex-column flex-lg-row align-items-center gap-3 mt-3 mt-lg-0">
                        
                        {/* Theme Toggle */}
                        <IconButton onClick={toggleTheme} color="inherit" sx={{ display: { xs: 'none', sm: 'flex' } }}>
                            {theme === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
                        </IconButton>

                        {/* Global Cart - Solid button to make it pop */}
                        <Link className={`btn ${theme === 'dark' ? 'btn-light text-dark' : 'btn-dark text-light'} position-relative px-4 rounded-pill shadow-sm hover-scale`} to="/cart" onClick={closeNav}>
                            🛒 Cart
                            {cartItemCount > 0 && (
                                <span className={`position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger shadow-sm border ${theme === 'dark' ? 'border-dark' : 'border-light'}`}>
                                    {cartItemCount}
                                </span>
                            )}
                        </Link>

                        {/* User Auth / Profile */}
                        {user ? (
                            <div className={`d-flex align-items-center rounded-pill px-3 py-1 ${theme === 'dark' ? 'bg-secondary bg-opacity-25 text-light' : 'bg-light text-dark border border-secondary-subtle'}`}>
                                <span className="fw-medium small me-3">👋 {user.name}</span>
                                <button onClick={() => { handleLogout(); closeNav(); }} className="btn btn-danger btn-sm rounded-circle shadow-sm" title="Logout" style={{width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0}}>
                                    <span aria-hidden="true" className="fw-bold">&times;</span>
                                </button>
                            </div>
                        ) : (
                            <Link className={`btn ${theme === 'dark' ? 'btn-outline-light' : 'btn-outline-dark'} px-4 rounded-pill fw-medium`} to="/login" onClick={closeNav}>
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;