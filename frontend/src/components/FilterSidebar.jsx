import React from 'react';
import { Filter, SlidersHorizontal, RefreshCcw } from 'lucide-react';
import { motion } from 'framer-motion';

const FilterSidebar = ({ filters, setFilters }) => {
  const categories = ['Electronics', 'Clothing', 'Books', 'Home', 'Toys', 'Beauty', 'Sports'];
  
  const handleCategoryChange = (e) => {
    setFilters({ ...filters, category: e.target.value, page: 1 });
  };

  const handlePriceChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value, page: 1 });
  };

  const handleSortChange = (e) => {
    setFilters({ ...filters, sort: e.target.value, page: 1 });
  };

  return (
    <div className="bg-bg-light border border-gray-200">
      <div className="p-6 border-b border-gray-200 flex items-center justify-between">
        <div className="flex items-center gap-2 text-text-dark">
          <Filter className="w-4 h-4 stroke-[1.5]" />
          <h2 className="text-xs uppercase tracking-widest font-bold">Filters</h2>
        </div>
        {(filters.category || filters.minPrice || filters.maxPrice || filters.sort !== 'newest') && (
          <button 
            onClick={() => setFilters({ category: '', minPrice: '', maxPrice: '', sort: 'newest', search: filters.search, page: 1 })}
            className="text-[10px] uppercase tracking-widest font-bold text-primary hover:text-primary-800 flex items-center gap-1 transition-colors"
          >
            <RefreshCcw className="w-3 h-3 stroke-[1.5]" />
            Clear
          </button>
        )}
      </div>
      
      <div className="p-6 space-y-8">
        {/* Sort Dropdown */}
        <div>
          <div className="flex items-center gap-2 mb-3 text-text-dark">
            <h3 className="text-xs uppercase tracking-widest font-bold">Sort By</h3>
          </div>
          <div className="relative">
            <select 
              value={filters.sort} 
              onChange={handleSortChange}
              className="w-full appearance-none bg-transparent border border-gray-200 text-text-dark text-sm rounded-none px-4 py-3 focus:outline-none focus:border-text-dark transition-all-smooth cursor-pointer font-light"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="trending">Trending Products</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
              <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
            </div>
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <h3 className="text-xs uppercase tracking-widest font-bold mb-4 text-text-dark">Categories</h3>
          <div className="space-y-3">
            <label className="flex items-center cursor-pointer group">
              <input 
                type="radio" 
                name="category" 
                value="" 
                checked={filters.category === ''}
                onChange={handleCategoryChange}
                className="hidden" 
              />
              <span className={`w-3 h-3 border flex items-center justify-center mr-3 transition-colors ${filters.category === '' ? 'border-primary bg-primary' : 'border-gray-300 group-hover:border-primary'}`}>
                {filters.category === '' && <div className="w-1.5 h-1.5 bg-bg-light"></div>}
              </span>
              <span className={`text-sm font-light transition-colors ${filters.category === '' ? 'text-primary' : 'text-gray-600 group-hover:text-text-dark'}`}>All Categories</span>
            </label>
            
            {categories.map((cat) => (
              <label key={cat} className="flex items-center cursor-pointer group">
                <input 
                  type="radio" 
                  name="category" 
                  value={cat} 
                  checked={filters.category === cat}
                  onChange={handleCategoryChange}
                  className="hidden" 
                />
                <span className={`w-3 h-3 border flex items-center justify-center mr-3 transition-colors ${filters.category === cat ? 'border-primary bg-primary' : 'border-gray-300 group-hover:border-primary'}`}>
                  {filters.category === cat && <div className="w-1.5 h-1.5 bg-bg-light"></div>}
                </span>
                <span className={`text-sm font-light transition-colors ${filters.category === cat ? 'text-primary' : 'text-gray-600 group-hover:text-text-dark'}`}>{cat}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div>
          <h3 className="text-xs uppercase tracking-widest font-bold mb-4 text-text-dark">Price Range</h3>
          <div className="flex items-center gap-3">
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 text-sm">$</span>
              <input 
                type="number" 
                name="minPrice" 
                placeholder="Min" 
                value={filters.minPrice}
                onChange={handlePriceChange}
                className="w-full bg-transparent border border-gray-200 text-text-dark text-sm rounded-none pl-7 pr-3 py-2 focus:outline-none focus:border-text-dark transition-all-smooth font-light"
              />
            </div>
            <span className="text-gray-400 font-light">-</span>
            <div className="relative w-full">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 text-sm">$</span>
              <input 
                type="number" 
                name="maxPrice" 
                placeholder="Max" 
                value={filters.maxPrice}
                onChange={handlePriceChange}
                className="w-full bg-transparent border border-gray-200 text-text-dark text-sm rounded-none pl-7 pr-3 py-2 focus:outline-none focus:border-text-dark transition-all-smooth font-light"
              />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FilterSidebar;
