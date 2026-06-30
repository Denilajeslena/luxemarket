import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import FilterSidebar from '../components/FilterSidebar';
import SearchBar from '../components/SearchBar';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, Star, Shield, Truck, Store, Lock, Gem, Bot, X, Sparkles, Gift, Heart, Sun, Flame, Zap } from 'lucide-react';
import useFestivalMode from '../hooks/useFestivalMode';
import { festivalThemes } from '../utils/festivalThemes';

const ProductListing = () => {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchKeyword = searchParams.get('search') || '';
  const festivalKey = useFestivalMode();
  const theme = festivalThemes[festivalKey] || festivalThemes.default;

  const [products, setProducts] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [filters, setFilters] = useState({
    category: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
    search: searchKeyword,
    page: 1,
  });

  // Keep filters.search in sync with URL
  useEffect(() => {
    setFilters((prev) => ({ ...prev, search: searchKeyword, page: 1 }));
  }, [searchKeyword]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.append('search', filters.search);
      if (filters.category) params.append('category', filters.category);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.sort) params.append('sort', filters.sort);
      params.append('page', filters.page);

      const { data } = await axios.get(`/products?${params.toString()}`);
      setProducts(data.products);
      setPageInfo({ page: data.page, pages: data.pages, total: data.total });
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Error fetching products');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [filters]);

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
    window.scrollTo({ top: 500, behavior: 'smooth' });
  };

  const isVisualSearch = searchParams.get('visualSearch') === 'true';
  const visualSearchResults = location.state?.visualSearchResults || [];
  const aiAnalysis = location.state?.aiAnalysis || null;

  useEffect(() => {
    if (isVisualSearch) {
      setProducts(visualSearchResults);
      setPageInfo({ page: 1, pages: 1, total: visualSearchResults.length });
      setLoading(false);
    } else {
      fetchProducts();
    }
  }, [filters, isVisualSearch, location.state]);

  const clearVisualSearch = () => {
    navigate('/');
  };

  const isHome = !filters.search && !filters.category && filters.page === 1 && !isVisualSearch;

  const featureCards = [
    { title: 'Premium Quality', desc: 'Rigorously verified vendors', icon: Star, bg: 'bg-gradient-to-br from-primary to-primary-700', text: 'text-bg-light', border: 'border-primary-800', accent: 'text-accent', shadow: 'hover:shadow-[0_12px_40px_rgba(91,31,42,0.3)]' },
    { title: 'Verified Vendors', desc: 'Only the best creators', icon: Shield, bg: 'bg-gradient-to-br from-secondary-100 to-secondary-50', text: 'text-primary-900', border: 'border-secondary-200', accent: 'text-secondary-500', shadow: 'hover:shadow-[0_12px_40px_rgba(239,207,214,0.4)]' },
    { title: 'Secure Payments', desc: '100% protected transactions', icon: Lock, bg: 'bg-gradient-to-br from-[#F5EFEA] to-[#FAF6F3]', text: 'text-[#4A3D36]', border: 'border-[#E6D9CF]', accent: 'text-accent-3', shadow: 'hover:shadow-[0_12px_40px_rgba(167,139,122,0.2)]' },
    { title: 'Fast Delivery', desc: 'Express worldwide shipping', icon: Truck, bg: 'bg-gradient-to-br from-[#EEF2EE] to-[#F5F8F5]', text: 'text-[#3A523A]', border: 'border-[#D9E6D9]', accent: 'text-success', shadow: 'hover:shadow-[0_12px_40px_rgba(107,142,107,0.2)]' },
    { title: 'Exclusive Finds', desc: 'Unique pieces added daily', icon: Gem, bg: 'bg-gradient-to-br from-[#F5E8EA] to-[#Faf2f3]', text: 'text-[#6A3F47]', border: 'border-[#E8CDD2]', accent: 'text-accent-2', shadow: 'hover:shadow-[0_12px_40px_rgba(217,167,176,0.25)]' },
  ];

  return (
    <div className="bg-bg-light min-h-screen">
      {/* Editorial Hero Section - Only show on main landing */}
      {isHome && (
        <div className={`relative border-b border-gray-200 overflow-hidden ${theme.colors.bg === 'bg-transparent' ? '' : 'bg-white/40'}`}>
          {festivalKey !== 'default' && (
            <div className="absolute inset-0 pointer-events-none z-0 opacity-20 flex justify-center items-center">
              <Sparkles className={`w-96 h-96 animate-pulse ${theme.colors.icon}`} />
            </div>
          )}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 relative z-10">
            <div className="flex flex-col lg:flex-row gap-16 items-center">
              
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="flex-1 w-full"
              >
                <div className="inline-flex items-center gap-3 border border-accent/30 bg-accent/5 px-4 py-2 rounded-full mb-8">
                  <span className={`w-2 h-2 rounded-full animate-pulse ${festivalKey !== 'default' ? 'bg-gold' : 'bg-accent'}`}></span>
                  <span className="text-accent-3 text-[10px] font-bold tracking-[0.2em] uppercase">
                    {theme.cta}
                  </span>
                </div>
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-poppins font-bold text-text-dark leading-[1.15] mb-8 tracking-tight">
                  {theme.heroTitle[0]} <br className="hidden sm:block" />
                  <span className={`bg-gradient-to-r ${theme.colors.accent} bg-clip-text text-transparent italic font-normal pr-2`}>
                    {theme.heroTitle[1]}
                  </span> {theme.heroTitle[2]}
                </h1>
                <p className="text-lg text-gray-500 mb-10 max-w-md leading-relaxed font-sans font-light">
                  {theme.heroSubtitle}
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => window.scrollTo({ top: 900, behavior: 'smooth' })}
                    className="px-8 py-4 bg-gradient-to-r from-primary to-primary-600 text-bg-light font-sans font-bold tracking-widest uppercase text-xs hover:to-accent transition-all-smooth hover:-translate-y-1 hover:shadow-xl flex items-center justify-center gap-3 w-max"
                  >
                    Start Shopping
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>

              {/* Editorial Image Grid / Composition */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.2 }}
                className="flex-1 w-full hidden lg:flex justify-end gap-6 relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-tr from-bg-light to-transparent opacity-50 z-0"></div>
                
                <div className="w-64 h-96 bg-gradient-to-b from-secondary-50 to-secondary-100 rounded-t-full mt-12 overflow-hidden shadow-lg flex items-center justify-center border border-secondary-200 relative z-10 transition-transform duration-700 hover:-translate-y-4">
                    <div className="absolute inset-2 border border-secondary-300/30 rounded-t-full"></div>
                    <span className="text-secondary-500 font-poppins italic text-3xl rotate-[-90deg] whitespace-nowrap tracking-wider">Vast Selection</span>
                </div>
                <div className="w-72 h-[420px] bg-gradient-to-br from-primary to-primary-800 rounded-sm overflow-hidden shadow-2xl flex items-center justify-center border border-primary-900 relative z-20 transition-transform duration-700 hover:-translate-y-2">
                    <div className="absolute inset-3 border border-accent/20 rounded-sm"></div>
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/10 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-secondary/10 rounded-full blur-3xl"></div>
                    <div className="text-center p-8 relative z-10">
                        <Star className="w-10 h-10 text-accent mx-auto mb-6 drop-shadow-md stroke-[1.5]" />
                        <h3 className="text-bg-light font-poppins text-2xl mb-3 tracking-tight">Premium Quality</h3>
                        <p className="text-primary-200 text-sm font-sans font-light leading-relaxed">Every vendor is rigorously verified to ensure excellence.</p>
                    </div>
                </div>
              </motion.div>

            </div>
          </div>
        </div>
      )}

      {/* Feature Cards Section */}
      {isHome && (
        <div className="border-b border-gray-200 bg-white/50 backdrop-blur-md relative z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <motion.div 
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.4 } }
              }}
              className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6"
            >
              {featureCards.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <motion.div 
                    key={idx}
                    variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    className={`${feature.bg} ${feature.text} border ${feature.border} p-6 rounded-sm transition-all duration-500 hover:-translate-y-2 ${feature.shadow} relative overflow-hidden group`}
                  >
                    <div className="absolute -right-4 -top-4 w-16 h-16 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-colors"></div>
                    <Icon className={`w-8 h-8 ${feature.accent} mb-4 stroke-[1.5] group-hover:scale-110 transition-transform duration-500`} />
                    <h4 className="font-poppins text-lg font-semibold mb-1">{feature.title}</h4>
                    <p className="text-xs font-light opacity-80 leading-relaxed">{feature.desc}</p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">

        {/* Seasonal Collections & Offers */}
        {isHome && theme.collections.length > 0 && (
          <div className="mb-16">
            <div className="flex flex-col md:flex-row gap-12">
              <div className="flex-1">
                <h3 className={`text-xl font-poppins font-semibold mb-6 flex items-center gap-2 ${theme.colors.icon}`}>
                  <Gift className="w-5 h-5" /> Curated For You
                </h3>
                <div className="flex flex-wrap gap-3">
                  {theme.collections.map((coll, i) => (
                    <button 
                      key={i}
                      onClick={() => setFilters({ ...filters, search: coll.query, page: 1 })}
                      className={`px-5 py-2.5 rounded-full border ${theme.colors.border} bg-white hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors shadow-sm`}
                    >
                      {coll.name}
                    </button>
                  ))}
                </div>
              </div>
              
              {theme.offers.length > 0 && (
                <div className="flex-1">
                  <h3 className={`text-xl font-poppins font-semibold mb-6 flex items-center gap-2 ${theme.colors.icon}`}>
                    <Zap className="w-5 h-5" /> Special Offers
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {theme.offers.map((offer, i) => (
                      <div key={i} className={`p-4 rounded-md border ${theme.colors.border} bg-white flex items-start gap-3 shadow-sm hover:-translate-y-1 transition-transform`}>
                        <Star className={`w-5 h-5 mt-0.5 ${theme.colors.icon} fill-current`} />
                        <div>
                          <p className="font-semibold text-text-dark text-sm">{offer}</p>
                          <p className="text-xs text-gray-500 mt-1">Applied automatically at checkout</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Top Header & Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 space-y-4 md:space-y-0 border-b border-gray-200 pb-6">
          <div>
            <h2 className="text-3xl font-poppins text-text-dark tracking-tight">
              {isVisualSearch ? 'Visual Search Results' : filters.search ? `Search: "${filters.search}"` : filters.category ? `${filters.category}` : isHome ? 'Trending Now' : 'All Products'}
            </h2>
            {filters.search && !isVisualSearch && <p className="text-gray-500 mt-2 text-sm">Found {pageInfo.total} results</p>}
            {isVisualSearch && (
              <button 
                onClick={clearVisualSearch} 
                className="mt-3 flex items-center gap-2 text-sm text-primary hover:text-primary-800 transition-colors bg-primary/5 px-3 py-1.5 rounded-full w-max"
              >
                <X size={14} /> Clear Visual Search
              </button>
            )}
          </div>
          <div className="w-full md:w-96">
            <SearchBar />
          </div>
        </div>

        {/* AI Analysis Card */}
        {isVisualSearch && aiAnalysis && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12 bg-white border border-primary-100 p-6 shadow-sm rounded-sm"
          >
            <div className="flex items-center gap-3 mb-4 border-b border-gray-100 pb-3">
              <div className="p-2 bg-primary/10 rounded-full">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-poppins text-lg font-semibold text-text-dark">AI Analysis</h3>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Detected Product</p>
                <p className="font-medium text-text-dark">{aiAnalysis.productType || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Category</p>
                <p className="font-medium text-text-dark">{aiAnalysis.category || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Dominant Color</p>
                <p className="font-medium text-text-dark">{aiAnalysis.dominantColor || 'Unknown'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Material & Style</p>
                <p className="font-medium text-text-dark">{aiAnalysis.material || 'Unknown'} • {aiAnalysis.style || 'Unknown'}</p>
              </div>
            </div>
            
            <p className="text-sm text-gray-500 italic">Searching for visually similar products from our marketplace...</p>
          </motion.div>
        )}

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar */}
          <div className="w-full lg:w-1/4 flex-shrink-0">
            <div className="sticky top-28">
              <FilterSidebar filters={filters} setFilters={setFilters} />
            </div>
          </div>

          {/* Product Grid */}
          <div className="w-full lg:w-3/4">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div key={n} className="bg-white border border-gray-100 p-4 h-[400px] animate-pulse">
                    <div className="w-full h-64 bg-gray-100 mb-4"></div>
                    <div className="h-3 bg-gray-100 w-3/4 mb-3 mx-auto"></div>
                    <div className="h-3 bg-gray-100 w-1/2 mx-auto"></div>
                  </div>
                ))}
              </div>
            ) : error ? (
              <div className="bg-danger/5 border border-danger/20 text-danger p-8 text-center font-serif italic text-lg">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 bg-bg-light border border-gray-200">
                <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-6 stroke-[1]" />
                <h3 className="text-xl font-poppins text-text-dark mb-3">No products found</h3>
                <p className="text-gray-500 mb-8 font-light text-sm">We couldn't find anything matching your criteria.</p>
                <button 
                  onClick={() => setFilters({ category: '', minPrice: '', maxPrice: '', sort: 'newest', search: '', page: 1 })}
                  className="px-8 py-3 bg-primary text-bg-light text-xs tracking-widest uppercase hover:bg-primary-800 transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex justify-between items-center text-sm text-gray-500">
                  <span>Showing <span className="font-semibold text-gray-800">{products.length}</span> of <span className="font-semibold text-gray-800">{pageInfo.total}</span> products</span>
                </div>
                
                <motion.div 
                  initial="hidden"
                  animate="visible"
                  variants={{
                    hidden: { opacity: 0 },
                    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                  {products.map((product) => (
                    <motion.div 
                      key={product._id}
                      variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                    >
                      <ProductCard product={product} />
                    </motion.div>
                  ))}
                </motion.div>
                
                <div className="mt-12">
                  <Pagination 
                    pages={pageInfo.pages} 
                    page={pageInfo.page} 
                    onPageChange={handlePageChange} 
                  />
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={`bg-white border-t ${theme.colors.border !== 'border-gray-200' ? theme.colors.border : 'border-gray-200'} mt-20 pt-16 pb-8 relative overflow-hidden`}>
        {festivalKey !== 'default' && (
          <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${theme.colors.accent}`}></div>
        )}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            <div className="md:col-span-1">
              <Link to="/" className="flex items-center space-x-2 text-2xl font-poppins font-black text-primary mb-4">
                <Store className="w-8 h-8" />
                <span>Luxe<span className="text-text-dark font-medium">Market</span></span>
              </Link>
              <p className="text-gray-500 text-sm leading-relaxed mb-6">
                Your premium destination for high-quality goods from verified independent vendors worldwide.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Shop</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li><Link to="/" className="hover:text-primary transition-colors">All Products</Link></li>
                <li><Link to="/?sort=trending" className="hover:text-primary transition-colors">Trending</Link></li>
                <li><Link to="/?sort=newest" className="hover:text-primary transition-colors">New Arrivals</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold text-gray-900 mb-4">Support</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Track Order</a></li>
                <li><a href="#" className="hover:text-primary transition-colors">Returns & Refunds</a></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-gray-900 mb-4">Vendors</h4>
              <ul className="space-y-3 text-sm text-gray-500">
                <li><Link to="/vendor-register" className="hover:text-primary transition-colors">Become a Vendor</Link></li>
                <li><Link to="/login" className="hover:text-primary transition-colors">Vendor Login</Link></li>
                <li><a href="#" className="hover:text-primary transition-colors">Seller Guidelines</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400">
            <p>&copy; {new Date().getFullYear()} LuxeMarket. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="hover:text-gray-900 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-gray-900 transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ProductListing;
