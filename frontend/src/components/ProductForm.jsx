import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const ProductForm = ({ initialData, isEdit }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    price: initialData?.price || 0,
    category: initialData?.category || '',
    stock: initialData?.stock || 0,
    description: initialData?.description || '',
    images: initialData?.images || [],
  });
  
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const uploadFileHandler = async (e) => {
    const file = e.target.files[0];
    const formDataUpload = new FormData();
    formDataUpload.append('image', file);
    setUploading(true);

    try {
      const { data } = await axios.post('/upload', formDataUpload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      // Assuming array of images, pushing the new one
      setFormData({ ...formData, images: [data.image] });
      setUploading(false);
    } catch (err) {
      console.error(err);
      setUploading(false);
    }
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    if (formData.price < 0 || formData.stock < 0) {
      setError('Price and Stock cannot be negative.');
      return;
    }

    try {
      if (isEdit) {
        await axios.put(`/products/${initialData._id}`, formData);
      } else {
        await axios.post('/products', formData);
      }
      navigate('/vendor-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving product');
    }
  };

  return (
    <div className="bg-white p-12 border border-gray-200 max-w-2xl mx-auto">
      <h2 className="text-3xl font-poppins text-text-dark tracking-tight mb-8">
        {isEdit ? 'Edit Product' : 'Add New Product'}
      </h2>
      {error && <div className="bg-danger/5 text-danger border border-danger/20 p-4 mb-8 text-sm font-light">{error}</div>}
      
      <form onSubmit={submitHandler} className="space-y-8">
        <div>
          <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Product Name</label>
          <input type="text" name="name" required value={formData.name} onChange={handleChange} className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-text-dark bg-transparent transition-colors font-light text-text-dark" />
        </div>
        
        <div className="grid grid-cols-2 gap-8">
          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Price ($)</label>
            <input type="number" step="0.01" min="0" name="price" required value={formData.price} onChange={handleChange} className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-text-dark bg-transparent transition-colors font-light text-text-dark" />
          </div>
          <div>
            <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Stock Quantity</label>
            <input type="number" min="0" name="stock" required value={formData.stock} onChange={handleChange} className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-text-dark bg-transparent transition-colors font-light text-text-dark" />
          </div>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Category</label>
          <input type="text" name="category" required value={formData.category} onChange={handleChange} className="w-full border-b border-gray-300 py-2 focus:outline-none focus:border-text-dark bg-transparent transition-colors font-light text-text-dark" />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Image Upload</label>
          <input type="file" onChange={uploadFileHandler} className="w-full text-sm font-light text-gray-500 file:mr-4 file:py-2 file:px-4 file:border file:border-gray-300 file:text-[10px] file:uppercase file:tracking-widest file:font-bold file:bg-transparent file:text-text-dark hover:file:bg-bg-light transition-colors" />
          {uploading && <p className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mt-3 animate-pulse">Uploading...</p>}
          {formData.images.length > 0 && (
            <div className="mt-3 text-[10px] uppercase tracking-widest font-bold text-success truncate">Current Image: {formData.images[0]}</div>
          )}
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-2">Description</label>
          <textarea name="description" required rows="4" value={formData.description} onChange={handleChange} className="w-full border border-gray-300 p-4 focus:outline-none focus:border-text-dark bg-transparent transition-colors font-light text-text-dark resize-y"></textarea>
        </div>

        <button type="submit" className="w-full bg-primary text-white text-[10px] uppercase tracking-widest font-bold py-4 hover:bg-primary-dark transition-colors">
          {isEdit ? 'Update Product' : 'Create Product'}
        </button>
      </form>
    </div>
  );
};

export default ProductForm;
