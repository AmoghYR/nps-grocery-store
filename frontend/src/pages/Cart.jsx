// frontend/src/pages/Cart.jsx
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config';

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, getCartTotal, clearCart } = useCart();
    const { user } = useAuth();
    
    const location = useLocation();
    const navigate = useNavigate();
    
    // Read from location state if we are editing
    const editingOrderId = location.state?.editingOrderId || null;
    const initialCustomerName = location.state?.customerName || '';

    // New state for the POS counter
    const [customerName, setCustomerName] = useState(initialCustomerName);
    const [toast, setToast] = useState({ message: '', type: '' });

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: '' }), 3000);
    };

    // POS SECURITY: If they aren't an admin, kick them out!
    if (!user || user.role !== 'admin') {
        return <Navigate to="/" />;
    }

    const handleCheckout = async () => {
        try {
            const token = localStorage.getItem('token');
            const orderData = {
                orderItems: cart.map(item => ({ product: item._id, quantity: item.quantity })),
                totalAmount: getCartTotal(),
                customerName: customerName || 'Walk-in Customer'
            };

            if (editingOrderId) {
                // Update existing order
                await axios.put(`${API_BASE_URL}/api/orders/${editingOrderId}`, orderData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('✅ Order Updated Successfully!', 'success');
                clearCart();
                setCustomerName('');
                // Use a short timeout so user can see toast before redirecting
                setTimeout(() => navigate('/orders'), 1500); 
            } else {
                // Create new order
                await axios.post(`${API_BASE_URL}/api/orders`, orderData, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                showToast('✅ Sale Completed! Receipt saved.', 'success');
                clearCart();
                setCustomerName(''); // Reset for the next customer
            }
        } catch (error) {
            showToast(editingOrderId ? 'Failed to update order. Check console.' : 'Failed to process sale. Check console.', 'danger');
        }
    };

    if (cart.length === 0) {
        return (
            <>
                {toast.message && (
                    <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 1050, transition: 'all 0.3s ease-in-out' }}>
                        <div className={`alert alert-${toast.type} shadow mb-2`}>{toast.message}</div>
                    </div>
                )}
                <div className="text-center mt-5"><h3>🛒 Counter is empty. Scan some items!</h3></div>
            </>
        );
    }

    return (
        <div className="container mt-5">
            {toast.message && (
                <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 1050, transition: 'all 0.3s ease-in-out' }}>
                    <div className={`alert alert-${toast.type} shadow mb-2`}>{toast.message}</div>
                </div>
            )}
            <h2>POS Register</h2>
            <div className="row mt-4">
                <div className="col-md-8">
                    {cart.map((item) => (
                        <div className="card mb-3 shadow-sm border-0" key={item._id}>
                            <div className="card-body d-flex justify-content-between align-items-center">
                                <div className="d-flex align-items-center">
                                    <img src={item.imageUrl} alt={item.name} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: '5px' }} className="me-3" />
                                    <div>
                                        <h5 className="mb-0">{item.name}</h5>
                                        {item.requiresWeight ? (
                                            <p className="text-muted mb-0">Weight: {item.quantity} kg</p>
                                        ) : (
                                            <div className="d-flex align-items-center mt-1">
                                                <span className="text-muted small me-2">Qty:</span>
                                                <div className="btn-group btn-group-sm border rounded shadow-sm bg-body">
                                                    <button 
                                                        className="btn btn-light px-2 py-0 border-end fw-bold" 
                                                        onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                                        disabled={item.quantity <= 1}
                                                    >-</button>
                                                    <span className="px-3 py-1 d-flex align-items-center fw-bold bg-body-tertiary">{item.quantity}</span>
                                                    <button 
                                                        className="btn btn-light px-2 py-0 border-start fw-bold" 
                                                        onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                                    >+</button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="text-end">
                                    <span className="fw-bold d-block mb-2">₹{(item.price * item.quantity).toFixed(2)}</span>
                                    <button onClick={() => removeFromCart(item._id)} className="btn btn-sm btn-outline-danger">Remove</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="col-md-4">
                    <div className="card shadow-sm border-0 bg-body-tertiary">
                        <div className="card-body">
                            <h4 className="card-title mb-4">Sale Summary</h4>
                            <div className="d-flex justify-content-between mb-3">
                                <span>Total:</span>
                                <span className="fw-bold fs-4 text-success">₹{getCartTotal().toFixed(2)}</span>
                            </div>

                            <hr />

                            <div className="mb-3">
                                <label className="form-label text-muted small fw-bold">Customer Name (Optional)</label>
                                <input 
                                    type="text" 
                                    className="form-control" 
                                    placeholder="e.g. John Doe"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                />
                            </div>

                            <button onClick={handleCheckout} className="btn btn-success w-100 fw-bold py-2">
                                {editingOrderId ? `Update Order (₹${getCartTotal().toFixed(2)})` : `Complete Sale (₹${getCartTotal().toFixed(2)})`}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;