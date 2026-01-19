import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../config';
import './AdminDashboard.css';

function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState('');
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    stock: '',
    image: ''
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/products`);
      setProducts(response.data.products || []);
    } catch (error) {
      showNotification('Failed to load products');
    }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.put(`${API_URL}/products/${editingProduct.id}`, formData);
        showNotification('Product updated!');
        setEditingProduct(null);
      } else {
        await axios.post(`${API_URL}/products`, formData);
        showNotification('Product created!');
      }
      setFormData({ name: '', description: '', price: '', stock: '', image: '' });
      loadProducts();
    } catch (error) {
      showNotification('Operation failed');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      image: product.image || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await axios.delete(`${API_URL}/products/${id}`);
      showNotification('Product deleted!');
      loadProducts();
    } catch (error) {
      showNotification('Delete failed');
    }
  };

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(''), 3000);
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>⚙️ Admin Dashboard</h1>
        <p>Product Management</p>
      </header>

      <div className="admin-container">
        <div className="admin-form-section">
          <div className="admin-card">
            <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  placeholder="Product Name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  placeholder="Product Description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price ($)</label>
                  <input
                    type="number"
                    placeholder="Price"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Stock</label>
                  <input
                    type="number"
                    placeholder="Stock"
                    value={formData.stock}
                    onChange={(e) => setFormData({...formData, stock: e.target.value})}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  type="url"
                  placeholder="https://example.com/image.jpg"
                  value={formData.image}
                  onChange={(e) => setFormData({...formData, image: e.target.value})}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-primary">
                  {editingProduct ? 'Update Product' : 'Add Product'}
                </button>
                {editingProduct && (
                  <button type="button" onClick={() => {
                    setEditingProduct(null);
                    setFormData({ name: '', description: '', price: '', stock: '', image: '' });
                  }} className="btn-secondary">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="admin-products-section">
          <div className="admin-card">
            <div className="card-header">
              <h2>Products</h2>
              <button onClick={loadProducts} className="btn-secondary">🔄</button>
            </div>

            {loading ? (
              <p className="loading">Loading...</p>
            ) : products.length === 0 ? (
              <p className="empty">No products yet</p>
            ) : (
              <div className="admin-products">
                {products.map(product => (
                  <div key={product.id} className="admin-product">
                    {product.image && (
                      <img src={product.image} alt={product.name} className="admin-product-image" />
                    )}
                    <div className="admin-product-content">
                      <h3>{product.name}</h3>
                      <p className="description">{product.description}</p>
                      <div className="product-details">
                        <span className="price">${parseFloat(product.price).toFixed(2)}</span>
                        <span className="stock">Stock: {product.stock}</span>
                      </div>
                      <div className="admin-product-actions">
                        <button onClick={() => handleEdit(product)} className="btn-edit">✏️ Edit</button>
                        <button onClick={() => handleDelete(product.id)} className="btn-delete">🗑️ Delete</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {notification && <div className="notification">{notification}</div>}
    </div>
  );
}

export default AdminDashboard;
