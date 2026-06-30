import React from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';

const ProductTable = ({ products, deleteHandler }) => {
  return (
    <div className="bg-white border border-gray-200 overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-bg-light">
          <tr>
            <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">ID</th>
            <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Name</th>
            <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Price</th>
            <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Category</th>
            <th className="px-6 py-4 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Stock</th>
            <th className="px-6 py-4 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Actions</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-100">
          {products.map((product) => (
            <tr key={product._id} className="hover:bg-bg-light transition-colors duration-150">
              <td className="px-6 py-6 whitespace-nowrap text-[10px] uppercase tracking-widest font-bold text-gray-400 truncate max-w-[100px]">
                {product._id}
              </td>
              <td className="px-6 py-6 whitespace-nowrap text-sm font-poppins text-text-dark">
                <Link to={`/product/${product._id}`} className="hover:text-primary transition-colors">
                  {product.name}
                </Link>
              </td>
              <td className="px-6 py-6 whitespace-nowrap text-sm text-text-dark font-sans">
                ${product.price.toFixed(2)}
              </td>
              <td className="px-6 py-6 whitespace-nowrap text-[10px] uppercase tracking-widest font-bold text-gray-500">
                {product.category}
              </td>
              <td className="px-6 py-6 whitespace-nowrap">
                <span className={`px-4 py-1.5 inline-flex text-[10px] uppercase tracking-widest font-bold border ${product.stock > 0 ? 'text-success border-success' : 'text-danger border-danger'}`}>
                  {product.stock}
                </span>
              </td>
              <td className="px-6 py-6 whitespace-nowrap text-right text-sm">
                <div className="flex justify-end items-center space-x-4">
                  <Link to={`/edit-product/${product._id}`} className="p-2 border border-text-dark text-text-dark hover:bg-text-dark hover:text-white transition-colors">
                    <Pencil className="w-4 h-4 stroke-[1.5]" />
                  </Link>
                  <button 
                    onClick={() => deleteHandler(product._id)} 
                    className="p-2 border border-danger text-danger hover:bg-danger hover:text-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {products.length === 0 && (
            <tr>
              <td colSpan="6" className="px-6 py-20 text-center text-gray-500 font-light bg-bg-light">
                No products found. Start creating!
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ProductTable;
