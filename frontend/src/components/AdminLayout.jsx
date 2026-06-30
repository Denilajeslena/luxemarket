import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  ShieldAlert, 
  Users, 
  Store, 
  Package, 
  ShoppingCart, 
  MessageSquare, 
  BarChart2,
  LayoutDashboard
} from 'lucide-react';

const AdminLayout = ({ children }) => {
  const location = useLocation();

  const menuItems = [
    { name: 'Overview', path: '/admin-dashboard', icon: LayoutDashboard },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Vendors', path: '/admin/vendors', icon: Store },
    { name: 'Products', path: '/admin/products', icon: Package },
    { name: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { name: 'Reviews', path: '/admin/reviews', icon: MessageSquare },
    { name: 'Deep Analytics', path: '/admin/analytics', icon: BarChart2 },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 min-h-[calc(100vh-80px)]">
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Sidebar Nav */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="bg-white border border-gray-200 p-8 space-y-8">
            <div className="flex items-center space-x-3 pb-6 border-b border-gray-200">
              <ShieldAlert className="w-5 h-5 text-text-dark stroke-[1.5]" />
              <span className="font-poppins text-text-dark tracking-widest text-xs uppercase">Marketplace Admin</span>
            </div>
            
            <nav className="space-y-2">
              {menuItems.map(item => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    className={`flex items-center space-x-4 px-4 py-3 text-[10px] uppercase tracking-widest font-bold transition-all duration-150 border ${
                      isActive
                        ? 'bg-text-dark text-white border-text-dark'
                        : 'text-gray-400 border-transparent hover:bg-bg-light hover:text-text-dark'
                    }`}
                  >
                    <Icon className={`w-4 h-4 stroke-[1.5] ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Content Pane */}
        <main className="flex-grow min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
