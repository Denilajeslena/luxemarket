import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles, isPendingPage = false }) => {
  const { user } = useContext(AuthContext);

  if (!user) {
    // Not logged in, redirect to login page
    return <Navigate to="/login" replace />;
  }

  // Handle Vendor special states
  if (user.role === 'vendor') {
    if (user.vendorStatus !== 'approved') {
      // Pending vendor
      if (isPendingPage) {
        return children;
      } else {
        return <Navigate to="/vendor-apply" replace />;
      }
    } else {
      // Approved vendor
      if (isPendingPage) {
        return <Navigate to="/vendor-dashboard" replace />;
      }
    }
  }

  // Normal role check
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect based on actual role
    if (user.role === 'vendor') {
      return <Navigate to="/vendor-dashboard" replace />;
    }
    if (user.role === 'admin') {
      return <Navigate to="/admin-dashboard" replace />;
    }
    return <Navigate to="/" replace />;
  }

  // User is logged in and authorized
  return children;
};

export default ProtectedRoute;
