import React from 'react';
import ProductForm from '../components/ProductForm';

const AddProduct = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <ProductForm isEdit={false} />
    </div>
  );
};

export default AddProduct;
