// frontend/src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Register from './pages/Register';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import AdminOrders from './pages/AdminOrders';
import CreateAdmin from './pages/CreateAdmin';
import Home from './pages/Home'; // 1. Import the Home page
import Navbar from './components/Navbar';
import Cart from './pages/Cart';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { useTheme } from './context/ThemeContext';
function App() {
  const { theme } = useTheme(); // 'light' or 'dark'

  const muiTheme = createTheme({
    palette: {
      mode: theme,
      primary: { main: '#2e7d32' }, // Success green to match your current branding
      secondary: { main: '#1976d2' }, 
    },
    shape: { borderRadius: 12 }, // Keeps your soft rounded edges
  });
  return (
    <ThemeProvider theme={muiTheme}>
    <CssBaseline />
    <BrowserRouter>
      <Navbar /> 
      <div className="app-container" style={{ padding: '20px' }}>
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} /> 
          <Route path="/admin-orders" element={<AdminOrders />} />
          <Route path="/create-admin" element={<CreateAdmin />} />
          
          {/* 2. Set the exact path "/" to render your new Home component */}
          <Route path="/" element={<Home />} /> 
          <Route path="/cart" element={<Cart />} />
        </Routes>
      </div>
    </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;