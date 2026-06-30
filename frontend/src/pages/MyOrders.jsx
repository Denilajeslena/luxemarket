import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Package } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await axios.get('/orders/myorders');
        setOrders(data);
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch orders');
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusColor = (status) => {
    switch(status) {
      case 'Pending': return 'border-accent-3 text-accent-3 bg-accent-3/5';
      case 'Processing': return 'border-accent text-accent bg-accent/5';
      case 'Shipped': return 'border-accent-2 text-accent-2 bg-accent-2/5';
      case 'Delivered': return 'border-success text-success bg-success/5';
      case 'Cancelled': return 'border-gray-500 text-gray-500 bg-gray-50';
      default: return 'border-gray-400 text-gray-500 bg-gray-50';
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 text-xl font-light animate-pulse">Loading orders...</div>;
  if (error) return <div className="text-center py-20 text-danger">{error}</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-4xl font-poppins text-text-dark mb-12 tracking-tight flex items-center">
        <Package className="mr-4 w-8 h-8 stroke-[1.5]" /> Order History
      </h1>

      {orders.length === 0 ? (
        <div className="bg-bg-light text-center py-20 border border-gray-200">
          <p className="text-gray-500 mb-6 font-light">You have no orders yet.</p>
          <Link to="/" className="inline-block border border-text-dark px-8 py-3 text-[10px] uppercase tracking-widest font-bold text-text-dark hover:bg-text-dark hover:text-white transition-colors">Start Shopping</Link>
        </div>
      ) : (
        <div className="bg-white border border-gray-200">
          <ul className="divide-y divide-gray-200">
            {orders.map((order) => (
              <li key={order._id}>
                <Link to={`/order/${order._id}`} className="block hover:bg-bg-light transition-colors duration-200">
                  <div className="px-6 py-6 sm:px-8 flex items-center justify-between">
                    <div>
                      <p className="text-lg font-poppins text-primary hover:text-primary-dark transition-colors">
                        Order #{order._id.substring(order._id.length - 8)}
                      </p>
                      <p className="mt-2 text-[10px] uppercase tracking-widest font-bold text-gray-400">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className={`px-4 py-1.5 inline-flex text-[10px] uppercase tracking-widest font-bold border mb-2 ${getStatusColor(order.orderStatus)}`}>
                        {order.orderStatus}
                      </span>
                      <p className="text-xl font-poppins text-text-dark">${order.totalPrice.toFixed(2)}</p>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
