import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import './ConsumerProducts.css';

function ConsumerProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [animatingProductId, setAnimatingProductId] = useState(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/products`);
      setProducts(response.data.products || []);
    } catch (error) {
      console.error('Failed to load products');
    }
    setLoading(false);
  };

  const handleAddToCart = (product) => {
    // Decrease stock locally
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === product.id ? { ...p, stock: p.stock - 1 } : p
      )
    );

    // Add to cart
    const existingCartItem = cart.find(item => item.id === product.id);
    if (existingCartItem) {
      setCart(prevCart =>
        prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setCart(prevCart => [...prevCart, { ...product, quantity: 1 }]);
    }

    // Trigger animation
    setAnimatingProductId(product.id);
    setTimeout(() => setAnimatingProductId(null), 600);
  };

  const handleRemoveFromCart = (productId) => {
    const cartItem = cart.find(item => item.id === productId);
    
    // Restore stock
    setProducts(prevProducts =>
      prevProducts.map(p =>
        p.id === productId
          ? { ...p, stock: p.stock + cartItem.quantity }
          : p
      )
    );

    // Remove from cart
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const handlePurchase = () => {
    if (cart.length === 0) return;

    // Show success message
    setSuccessMessage(`✅ Purchase successful! ${cart.length} item(s) purchased.`);
    
    // Clear cart
    setCart([]);
    setShowCart(false);

    // Hide message after 3 seconds
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const cartTotal = cart.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="consumer-products">
      <header className="consumer-header">
        <h1>🛍️ Shop</h1>
        <p>Browse our products</p>
        <button className="btn-cart-toggle" onClick={() => setShowCart(!showCart)}>
          🛒 Cart ({cartCount})
        </button>
      </header>

      {successMessage && (
        <div className="success-banner">
          {successMessage}
        </div>
      )}

      <div className={`cart-sidebar ${showCart ? 'open' : ''}`}>
        <div className="cart-header">
          <h2>Shopping Cart</h2>
          <button className="btn-close-cart" onClick={() => setShowCart(false)}>✕</button>
        </div>
        
        {cart.length === 0 ? (
          <div className="cart-empty">Your cart is empty</div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map(item => (
                <div key={item.id} className="cart-item">
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p className="cart-item-quantity">Qty: {item.quantity}</p>
                    <p className="cart-item-price">${(parseFloat(item.price) * item.quantity).toFixed(2)}</p>
                  </div>
                  <button className="btn-remove-item" onClick={() => handleRemoveFromCart(item.id)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-total">
                <strong>Total:</strong>
                <strong>${cartTotal.toFixed(2)}</strong>
              </div>
              <button className="btn-purchase" onClick={handlePurchase}>
                Complete Purchase
              </button>
            </div>
          </>
        )}
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty">No products available</div>
      ) : (
        <div className="products-grid">
          {products.map(product => (
            <div 
              key={product.id} 
              className={`product-card ${animatingProductId === product.id ? 'animating' : ''}`}
            >
              {product.image && (
                <div className="product-image-container">
                  <img src={product.image} alt={product.name} className="product-image" />
                </div>
              )}
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-footer">
                  <span className="product-price">${parseFloat(product.price).toFixed(2)}</span>
                  <span className={`stock-status ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}`}>
                    {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
                  </span>
                </div>
                <button 
                  className="btn-add-to-cart" 
                  disabled={product.stock === 0}
                  onClick={() => handleAddToCart(product)}
                >
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ConsumerProducts;
