// frontend/src/pages/AdminOrders.jsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Navigate, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import {
    Container, Card, Typography, Box, TextField, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, Paper, Select,
    MenuItem, Button, IconButton, Snackbar, Alert, InputAdornment, Tooltip
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import PrintIcon from '@mui/icons-material/Print';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import API_BASE_URL from '../config';

const AdminOrders = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { loadCart } = useCart();
    
    const [orders, setOrders] = useState([]);
    const [printOrder, setPrintOrder] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchDate, setSearchDate] = useState('');
    
    // Modern Toast instead of window.alert
    const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

    const showToast = (message, severity = 'success') => {
        setToast({ open: true, message, severity });
    };

    const fetchOrders = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(`${API_BASE_URL}/api/orders/all`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            const sortedOrders = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            setOrders(sortedOrders);
        } catch (err) {
            console.error("Failed to fetch orders");
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            const token = localStorage.getItem('token');
            await axios.put(`${API_BASE_URL}/api/orders/${orderId}/status`, 
                { status: newStatus },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            fetchOrders(); 
            showToast('Order status updated!');
        } catch (err) {
            showToast('Failed to update status', 'error');
        }
    };

    const handleDeleteOrder = async (id) => {
        if (window.confirm('Are you sure you want to permanently delete this order?')) {
            try {
                const token = localStorage.getItem('token');
                await axios.delete(`${API_BASE_URL}/api/orders/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                fetchOrders();
                showToast('Order deleted successfully!');
            } catch (err) {
                showToast('Failed to delete order.', 'error');
            }
        }
    };

    const handleEditOrder = (order) => {
        const cartItems = order.orderItems.map(item => {
            if (!item.product) return null;
            return {
                ...item.product,
                quantity: item.quantity
            };
        }).filter(item => item !== null);
        
        loadCart(cartItems);
        navigate('/cart', { state: { editingOrderId: order._id, customerName: order.customerName } });
    };

    const handlePrintOrder = (order) => {
        setPrintOrder(order);
        setTimeout(() => {
            window.print();
            setPrintOrder(null);
        }, 100);
    };

    if (!user || user.role !== 'admin') return <Navigate to="/" />;

    const filteredOrders = orders.filter(order => {
        const customer = order.customerName || 'Walk-in Customer';
        const matchesName = customer.toLowerCase().includes(searchQuery.toLowerCase());
        
        let matchesDate = true;
        if (searchDate) {
            const orderDateStr = order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : '';
            matchesDate = orderDateStr === searchDate;
        }

        return matchesName && matchesDate;
    });

    // Helper for status colors
    const getStatusColor = (status) => {
        switch (status) {
            case 'Completed': case 'Delivered': return 'success.main';
            case 'Shipped': return 'info.main';
            case 'Cancelled': return 'error.main';
            default: return 'warning.main';
        }
    };

    return (
        <>
            <Container maxWidth="xl" sx={{ mt: 5, mb: 5, display: printOrder ? 'none' : 'block' }}>
                <Snackbar open={toast.open} autoHideDuration={3000} onClose={() => setToast({ ...toast, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
                    <Alert severity={toast.severity} variant="filled">{toast.message}</Alert>
                </Snackbar>

                <Typography variant="h4" fontWeight="bold" color="primary" gutterBottom>
                    Customer Order Management
                </Typography>
                
                <Card elevation={3} sx={{padding:"1rem", borderRadius: 3, overflow: 'hidden' }}>
                    {/* Header & Filters */}
                    {/* FIX: Box style props must go in sx in MUI v9 */}
                    <Box sx={{ bgcolor: 'primary.main', color: 'white', p: 3, display: 'flex', flexDirection: { xs: 'column', md: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', md: 'center' }, gap: 2 }}>
                        
                        <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
                            {/* FIX: InputProps → slotProps.input in MUI v9 */}
                            <TextField 
                                type="date" 
                                size="small"
                                value={searchDate}
                                onChange={(e) => setSearchDate(e.target.value)}
                                sx={{ bgcolor: 'background.paper', borderRadius: 1 }}
                                slotProps={{
                                    input: {
                                        startAdornment: <InputAdornment position="start"><CalendarTodayIcon fontSize="small" /></InputAdornment>,
                                    }
                                }}
                            />
                            <TextField 
                                type="text" 
                                placeholder="Customer Name..." 
                                size="small"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                sx={{ bgcolor: 'background.paper', borderRadius: 1, minWidth: '250px' }}
                                slotProps={{
                                    input: {
                                        startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
                                    }
                                }}
                            />
                        </Box>
                    </Box>

                    {/* Orders Table */}
                    <TableContainer component={Paper} elevation={0}>
                        <Table sx={{ minWidth: 800 }}>
                            <TableHead sx={{ bgcolor: 'action.hover' }}>
                                <TableRow>
                                    <TableCell><strong>Order ID</strong></TableCell>
                                    <TableCell><strong>Date</strong></TableCell>
                                    <TableCell><strong>Customer Name</strong></TableCell>
                                    <TableCell><strong>Order Items</strong></TableCell>
                                    <TableCell><strong>Total Price</strong></TableCell>
                                    <TableCell><strong>Status</strong></TableCell>
                                    <TableCell align="center"><strong>Actions</strong></TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredOrders.map((order) => (
                                    <TableRow key={order._id} hover>
                                        <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>
                                            {order._id.substring(0, 8)}...
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight="bold" color="text.secondary">
                                                {new Date(order.createdAt || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography fontWeight="bold">{order.customerName || 'Walk-in Customer'}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Box component="ul" sx={{ m: 0, pl: 2, typography: 'body2', color: 'text.secondary' }}>
                                                {order.orderItems.map((item, index) => (
                                                    <li key={index}>
                                                        {item.quantity} {item.product?.requiresWeight ? 'kg' : 'units'} x {item.product?.name || 'Item Deleted'}
                                                    </li>
                                                ))}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Typography fontWeight="bold" color="success.main">₹{order.totalAmount?.toFixed(2)}</Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Select
                                                size="small"
                                                value={order.status || 'Pending'}
                                                onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                sx={{ 
                                                    minWidth: 130, 
                                                    color: getStatusColor(order.status || 'Pending'),
                                                    fontWeight: 'bold',
                                                    '.MuiOutlinedInput-notchedOutline': { borderColor: getStatusColor(order.status || 'Pending') }
                                                }}
                                            >
                                                <MenuItem value="Completed">🟢 Completed</MenuItem>
                                                <MenuItem value="Pending">🟡 Pending</MenuItem>
                                                <MenuItem value="Shipped">🔵 Shipped</MenuItem>
                                                <MenuItem value="Delivered">✅ Delivered</MenuItem>
                                                <MenuItem value="Cancelled">🔴 Cancelled</MenuItem>
                                            </Select>
                                        </TableCell>
                                        <TableCell align="center">
                                            {/* FIX: Box style props must go in sx in MUI v9 */}
                                            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                                                <Tooltip title="Edit Order">
                                                    <IconButton size="small" color="primary" onClick={() => handleEditOrder(order)}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Print Receipt">
                                                    <IconButton size="small" color="secondary" onClick={() => handlePrintOrder(order)}>
                                                        <PrintIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete Order">
                                                    <IconButton size="small" color="error" onClick={() => handleDeleteOrder(order._id)}>
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {filteredOrders.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center" sx={{ py: 5 }}>
                                            <Typography variant="h6" color="text.secondary">No orders found matching your search.</Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Card>
            </Container>

            {/* PRINTABLE BILL (Hidden unless printing) */}
            {printOrder && (
                <div className="print-only" style={{ backgroundColor: '#fff', color: '#000', padding: '20px' }}>
                    <div style={{ maxWidth: '800px', margin: '0 auto', fontFamily: 'monospace', color: '#000' }}>
                        <div style={{ textAlign: 'center', marginBottom: '20px', borderBottom: '2px dashed #000', paddingBottom: '10px' }}>
                            <h2 style={{ margin: '0' }}>Sri Nagaraja Provision Stores</h2>
                            <p style={{ margin: '5px 0' }}>Official Invoice</p>
                            <p style={{ margin: '0' }}>Date: {new Date(printOrder.createdAt || Date.now()).toLocaleString()}</p>
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <p><strong>Order ID:</strong> {printOrder._id}</p>
                            <p><strong>Customer Name:</strong> {printOrder.customerName || 'Walk-in Customer'}</p>
                            <p><strong>Status:</strong> {printOrder.status || 'Pending'}</p>
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '20px' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid #000' }}>
                                    <th style={{ textAlign: 'left', padding: '5px' }}>Item</th>
                                    <th style={{ textAlign: 'right', padding: '5px' }}>Qty</th>
                                    <th style={{ textAlign: 'right', padding: '5px' }}>Price</th>
                                    <th style={{ textAlign: 'right', padding: '5px' }}>Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                {printOrder.orderItems.map((item, index) => (
                                    <tr key={index} style={{ borderBottom: '1px solid #eee' }}>
                                        <td style={{ padding: '5px' }}>{item.product?.name || 'Deleted Item'}</td>
                                        <td style={{ textAlign: 'right', padding: '5px' }}>{item.quantity} {item.product?.requiresWeight ? 'kg' : 'units'}</td>
                                        <td style={{ textAlign: 'right', padding: '5px' }}>₹{item.product?.price?.toFixed(2) || '0.00'}</td>
                                        <td style={{ textAlign: 'right', padding: '5px' }}>₹{((item.product?.price || 0) * item.quantity).toFixed(2)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div style={{ textAlign: 'right', borderTop: '2px dashed #000', paddingTop: '10px' }}>
                            <h3 style={{ margin: '0' }}>Total Amount: ₹{printOrder.totalAmount?.toFixed(2)}</h3>
                        </div>
                        <div style={{ textAlign: 'center', marginTop: '30px' }}>
                            <p>Thank you for shopping with us!</p>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default AdminOrders;