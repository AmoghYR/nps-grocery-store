// frontend/src/components/ProductCard.jsx
import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const ProductCard = ({ product }) => {
    const { addToCart } = useCart();
    const { theme } = useTheme(); 
    
    const [selectedWeight, setSelectedWeight] = useState(1);
    const [customWeight, setCustomWeight] = useState('');
    const [toast, setToast] = useState({ message: '', type: '' });

    const showToast = (message, type = 'success') => {
        setToast({ message, type });
        setTimeout(() => setToast({ message: '', type: '' }), 2500);
    };

    let currentPrice = product.price;
    if (product.requiresWeight) {
        if (selectedWeight === 'custom') {
            const parsedWeight = parseFloat(customWeight) || 0;
            currentPrice = product.price * parsedWeight;
        } else {
            currentPrice = product.price * selectedWeight;
        }
    }

    const handleAddToCart = () => {
        let quantityToAdd = 1;

        if (product.requiresWeight) {
            quantityToAdd = selectedWeight;
            if (selectedWeight === 'custom') {
                quantityToAdd = parseFloat(customWeight);
                if (isNaN(quantityToAdd) || quantityToAdd <= 0) {
                    showToast('Please enter a valid weight > 0.', 'danger');
                    return;
                }
            }
            addToCart(product, quantityToAdd);
            showToast(`${quantityToAdd}kg of ${product.name} added!`, 'success');
        } else {
            addToCart(product, 1);
            showToast(`1 unit of ${product.name} added!`, 'success');
        }
    };

    const cardBg = theme === 'dark' ? 'bg-dark text-light border-secondary' : 'bg-white text-dark border-light-subtle';
    const mutedText = theme === 'dark' ? 'text-light text-opacity-75' : 'text-muted';
    const controlBoxBg = theme === 'dark' ? 'bg-secondary bg-opacity-25 border-secondary' : 'bg-light border-light-subtle';

    return (
        <>
            {toast.message && (
                <div style={{ position: 'fixed', top: '80px', right: '20px', zIndex: 1050, transition: 'all 0.3s ease-in-out' }}>
                    <div className={`alert alert-${toast.type} py-2 px-3 shadow mb-2 small`}>{toast.message}</div>
                </div>
            )}
            
            <div className={`card h-100 shadow-sm hover-scale ${cardBg}`} style={{ transition: 'transform 0.2s ease-in-out', borderRadius: '10px' }}>
                
                {/* COMPACT: Image Height reduced to 160px */}
                <div className="position-relative overflow-hidden" style={{ borderTopLeftRadius: '10px', borderTopRightRadius: '10px' }}>
                    <img 
                        src={product.imageUrl} 
                        className="card-img-top" 
                        alt={product.name} 
                        style={{ height: '160px', objectFit: 'cover' }} 
                    />
                    <span className="badge bg-primary shadow-sm position-absolute top-0 start-0 m-2 px-2 py-1 text-uppercase fw-bold" style={{fontSize: '0.65rem', letterSpacing: '0.5px'}}>
                        {product.category}
                    </span>
                </div>
            
                {/* COMPACT: Padding reduced to p-3 */}
                <div className="card-body d-flex flex-column p-3">
                    
                    <div className="d-flex justify-content-between align-items-start mb-1 gap-2">
                        <h6 className="card-title fw-bolder mb-0 text-truncate" title={product.name}>
                            {product.name}
                        </h6>
                        <span className={`badge ${theme === 'dark' ? 'bg-secondary text-light' : 'bg-body-tertiary text-dark border'} fw-bold flex-shrink-0`} style={{fontSize: '0.7rem'}}>
                            ₹{product.price}/{product.requiresWeight ? 'kg' : 'pc'}
                        </span>
                    </div>
                    
                    {/* COMPACT: Description shortened and margins tightened */}
                    <p className={`card-text mb-2 ${mutedText}`} style={{fontSize: '0.75rem'}}>
                        {product.description.substring(0, 45)}{product.description.length > 45 ? '...' : ''}
                    </p>
                    
                    <div className="mt-auto">
                        {product.requiresWeight && (
                            <div className={`p-2 rounded-2 mb-2 border ${controlBoxBg}`}>
                                
                                <div className="btn-group w-100 shadow-sm" role="group">
                                    {[
                                        { label: '250g', value: 0.25 },
                                        { label: '500g', value: 0.5 },
                                        { label: '1kg', value: 1 },
                                        { label: 'Custom', value: 'custom' }
                                    ].map((opt) => (
                                        <button 
                                            key={opt.value}
                                            type="button" 
                                            className={`btn btn-sm ${selectedWeight === opt.value ? 'btn-primary fw-bold' : (theme === 'dark' ? 'btn-outline-light' : 'btn-outline-primary')}`} 
                                            style={{fontSize: '0.7rem', padding: '0.2rem'}}
                                            onClick={() => setSelectedWeight(opt.value)}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>

                                {selectedWeight === 'custom' && (
                                    <div className="input-group input-group-sm mt-2 shadow-sm">
                                        <input 
                                            type="number" 
                                            step="0.1" 
                                            className={`form-control ${theme === 'dark' ? 'bg-dark text-light border-secondary' : ''}`} 
                                            placeholder="Weight..." 
                                            value={customWeight} 
                                            onChange={(e) => setCustomWeight(e.target.value)} 
                                        />
                                        <span className={`input-group-text ${theme === 'dark' ? 'bg-secondary text-light border-secondary' : 'bg-light'}`} style={{fontSize: '0.75rem'}}>kg</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* COMPACT: Footer padding reduced */}
                        <div className="d-flex justify-content-between align-items-center pt-2 mt-1 border-top border-secondary-subtle">
                            <span className="fw-bolder fs-5 text-success lh-1">
                                ₹{currentPrice.toFixed(2)}
                            </span>
                            
                            <button onClick={handleAddToCart} className="btn btn-success btn-sm px-3 py-1 fw-bold rounded-pill shadow-sm d-flex align-items-center gap-1">
                                🛒 Add
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
};

export default ProductCard;