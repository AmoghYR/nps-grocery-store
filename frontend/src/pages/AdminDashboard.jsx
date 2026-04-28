// frontend/src/pages/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import {
    Container, Grid, Card, CardHeader, CardContent, TextField, Button,
    Select, MenuItem, FormControl, InputLabel, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, Switch,
    FormControlLabel, Snackbar, Alert, Typography, Box, Pagination, Avatar
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SearchIcon from '@mui/icons-material/Search';
import API_BASE_URL from '../config';

const AdminDashboard = () => {
    const { user } = useAuth();
    
    // State
    const [products, setProducts] = useState([]);
    const [editingId, setEditingId] = useState(null); 
    const [productData, setProductData] = useState({
        name: '', description: '', price: '', category: 'Produce', stockQuantity: '', imageUrl: '', requiresWeight: false
    });
    
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 5;

    // Fetch products
    const fetchProducts = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/products`);
            setProducts(response.data);
        } catch (err) {
            console.error("Failed to fetch products");
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Pagination & Filtering Logic
    const filteredProducts = [...products].reverse().filter(product => {
        const name = product?.name || '';
        const category = product?.category || '';
        return name.toLowerCase().includes(searchQuery.toLowerCase()) || 
               category.toLowerCase().includes(searchQuery.toLowerCase());
    });

    const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
    const paginatedProducts = filteredProducts.slice(
        (currentPage - 1) * ITEMS_PER_PAGE, 
        currentPage * ITEMS_PER_PAGE
    );

    const handleSearchChange = (e) => {
        setSearchQuery(e.target.value);
        setCurrentPage(1);
    };

    if (!user || user.role !== 'admin') {
        return <Navigate to="/" />;
    }

    // Form Handlers
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setProductData({ ...productData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleEditClick = (product) => {
        setEditingId(product._id);
        setProductData({
            name: product.name, description: product.description, price: product.price,
            category: product.category, stockQuantity: product.stockQuantity,
            imageUrl: product.imageUrl, requiresWeight: product.requiresWeight || false
        });
        window.scrollTo(0, 0); 
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setProductData({ name: '', description: '', price: '', category: 'Produce', stockQuantity: '', imageUrl: '', requiresWeight: false });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage(''); setError('');
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            if (editingId) {
                const response = await axios.put(`${API_BASE_URL}/api/products/${editingId}`, productData, config);
                setMessage(response.data.message);
                setEditingId(null); 
            } else {
                const response = await axios.post(`${API_BASE_URL}/api/products`, productData, config);
                setMessage(response.data.message);
            }
            
            setProductData({ name: '', description: '', price: '', category: 'Produce', stockQuantity: '', imageUrl: '', requiresWeight: false });
            fetchProducts(); 
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save product');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this item?')) {
            try {
                const token = localStorage.getItem('token');
                const response = await axios.delete(`${API_BASE_URL}/api/products/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setMessage(response.data.message);
                fetchProducts(); 
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to delete product');
            }
        }
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 5, mb: 5 }}>
            {/* Toast Notifications */}
            <Snackbar open={!!message} autoHideDuration={3000} onClose={() => setMessage('')} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity="success" variant="filled">{message}</Alert>
            </Snackbar>
            <Snackbar open={!!error} autoHideDuration={3000} onClose={() => setError('')} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                <Alert severity="error" variant="filled">{error}</Alert>
            </Snackbar>

            {/* Form Card */}
            <Card elevation={3} sx={{ mb: 5 }}>
                {/* FIX: titleTypographyProps removed in MUI v9 → use slotProps */}
                <CardHeader 
                    title={editingId ? '✏️ Edit Grocery Item' : '➕ Add New Grocery Item'} 
                    slotProps={{ title: { variant: 'h6', fontWeight: 'bold' } }}
                    sx={{ bgcolor: editingId ? 'secondary.main' : 'primary.main', color: 'white' }}
                />
                <CardContent component="form" onSubmit={handleSubmit} sx={{ p: 4 }}>
                    {/* FIX: Grid v9 uses size={{ xs, md }} instead of item xs={} md={} */}
                    <Grid container spacing={3}>
                        <Grid size={12}>
                            <TextField fullWidth label="Product Name" name="name" value={productData.name} onChange={handleChange} required />
                        </Grid>
                        <Grid size={12}>
                            <TextField fullWidth multiline rows={2} label="Description" name="description" value={productData.description} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            {/* FIX: inputProps removed in MUI v9 → use slotProps.htmlInput */}
                            <TextField fullWidth type="number" slotProps={{ htmlInput: { step: '0.01' } }} label="Price (₹)" name="price" value={productData.price} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <TextField fullWidth type="number" label="Stock Quantity" name="stockQuantity" value={productData.stockQuantity} onChange={handleChange} required />
                        </Grid>
                        <Grid size={{ xs: 12, md: 4 }}>
                            <FormControl fullWidth required>
                                <InputLabel>Category</InputLabel>
                                <Select name="category" value={productData.category} label="Category" onChange={handleChange}>
                                    <MenuItem value="Produce">Produce</MenuItem>
                                    <MenuItem value="Dairy">Dairy & Eggs</MenuItem>
                                    <MenuItem value="Bakery">Bakery</MenuItem>
                                    <MenuItem value="Meat">Meat & Seafood</MenuItem>
                                    <MenuItem value="Pantry">Pantry</MenuItem>
                                    <MenuItem value="Beverages">Beverages</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, md: 9 }}>
                            <TextField fullWidth type="url" label="Image URL" name="imageUrl" value={productData.imageUrl} onChange={handleChange} required />
                        </Grid>
                        {/* FIX: display/alignItems on Grid must go in sx in MUI v9 */}
                        <Grid size={{ xs: 12, md: 3 }} sx={{ display: 'flex', alignItems: 'center' }}>
                            {/* FIX: border/borderColor/borderRadius on Box must go in sx in MUI v9 */}
                            <Box sx={{ border: 1, borderColor: 'divider', borderRadius: 1, p: 1, width: '100%' }}>
                                <FormControlLabel 
                                    control={<Switch name="requiresWeight" checked={productData.requiresWeight} onChange={handleChange} color="primary" />} 
                                    label="Sold by Weight (kg)" 
                                />
                            </Box>
                        </Grid>
                        {/* FIX: display/gap/mt on Grid must go in sx in MUI v9 */}
                        <Grid size={12} sx={{ display: 'flex', gap: 2, mt: 2 }}>
                            <Button type="submit" variant="contained" color={editingId ? 'secondary' : 'primary'} size="large">
                                {editingId ? '💾 Update Product' : '➕ Save Product'}
                            </Button>
                            {editingId && (
                                <Button variant="outlined" onClick={handleCancelEdit} size="large">
                                    ❌ Cancel
                                </Button>
                            )}
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Inventory Table Card */}
            <Card elevation={3}>
                {/* FIX: flexWrap/justifyContent/alignItems on Box must go in sx in MUI v9 */}
                <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 2 ,bgcolor: editingId ? 'secondary.main' : 'primary.main', color: 'white'}}>
                    <CardHeader 
                        title="📦 Current Inventory"
                        
                        slotProps={{ title: { variant: 'h6', fontWeight: 'bold' } }}
                    />
                    <Box sx={{ display: 'flex', alignItems: 'flex-end', border: 1, borderColor: 'divider', borderRadius: 1, p: 1, m: 2  }}>
                        <SearchIcon sx={{ color: 'action.active', mr: 1, my: 0.5 }} />
                        <TextField variant="standard" placeholder="Search name or category..." value={searchQuery} onChange={handleSearchChange} />
                    </Box>
                </Box>
                
                <TableContainer component={Paper} elevation={0}>
                    <Table>
                        <TableHead sx={{ bgcolor: 'action.hover' }}>
                            <TableRow>
                                <TableCell><strong>Image</strong></TableCell>
                                <TableCell><strong>Name</strong></TableCell>
                                <TableCell><strong>Price</strong></TableCell>
                                <TableCell><strong>Stock</strong></TableCell>
                                <TableCell align="center"><strong>Actions</strong></TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedProducts.map((product) => (
                                <TableRow key={product._id} hover>
                                    <TableCell>
                                        <Avatar src={product.imageUrl} variant="rounded" sx={{ width: 50, height: 50 }} />
                                    </TableCell>
                                    <TableCell>
                                        <Typography fontWeight="bold">{product.name}</Typography>
                                        <Typography variant="caption" color="text.secondary">{product.category}</Typography>
                                    </TableCell>
                                    <TableCell>₹{product.price.toFixed(2)}</TableCell>
                                    <TableCell>
                                        {/* FIX: bgcolor/color/borderRadius/display on Box must go in sx in MUI v9 */}
                                        <Box sx={{ 
                                            bgcolor: product.stockQuantity < 10 ? 'error.light' : 'success.light', 
                                            color: product.stockQuantity < 10 ? 'error.contrastText' : 'success.contrastText', 
                                            px: 1.5, py: 0.5, borderRadius: 5, display: 'inline-block', fontSize: '0.875rem'
                                        }}>
                                            {product.stockQuantity} {product.requiresWeight ? 'kg' : 'units'}
                                        </Box>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Button size="small" variant="outlined" color="primary" startIcon={<EditIcon />} sx={{ mr: 1 }} onClick={() => handleEditClick(product)}>
                                            Edit
                                        </Button>
                                        <Button size="small" variant="outlined" color="error" startIcon={<DeleteIcon />} onClick={() => handleDelete(product._id)}>
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {paginatedProducts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center" sx={{ py: 5 }}>
                                        <Typography color="text.secondary">No products found matching your search.</Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Pagination */}
                {totalPages > 1 && (
                    // FIX: borderTop on Box must go in sx in MUI v9
                    <Box sx={{ display: 'flex', justifyContent: 'center', p: 2, borderTop: 1, borderColor: 'divider' }}>
                        <Pagination count={totalPages} page={currentPage} onChange={(e, value) => setCurrentPage(value)} color="primary" />
                    </Box>
                )}
            </Card>
        </Container>
    );
};

export default AdminDashboard;