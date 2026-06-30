import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import ProductTable from '../components/ProductTable';
import { AuthContext } from '../context/AuthContext';
import { Plus } from 'lucide-react';

const MyProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useContext(AuthContext);

  const fetchMyProducts = async () => {
    try {
      const { data } = await axios.get(`/products?vendor=${user._id}`);
      setProducts(data.products);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch products');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, [user._id]);

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await axios.delete(`/products/${id}`);
        fetchMyProducts();
      } catch (err) {
        alert(err.response?.data?.message || 'Error deleting product');
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-12 gap-6">
        <h1 className="text-4xl font-poppins text-text-dark tracking-tight">My Inventory</h1>
        <Link 
          to="/add-product" 
          className="border border-primary bg-primary text-white text-[10px] uppercase tracking-widest font-bold px-8 py-3 hover:bg-primary-dark hover:border-primary-dark transition-colors flex items-center"
        >
          <Plus className="w-4 h-4 mr-2 stroke-[1.5]" /> Add New Product
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 font-light text-lg animate-pulse">Loading products...</div>
      ) : error ? (
        <div className="bg-danger/5 text-danger border border-danger/20 p-6 font-light">{error}</div>
      ) : (
        <ProductTable products={products} deleteHandler={deleteHandler} />
      )}
    </div>
  );
};

export default MyProducts;
