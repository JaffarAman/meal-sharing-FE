import React, { useContext } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isLoggedin, userData } = useContext(AppContext);
  const location = useLocation();

  // If not logged in, redirect to login
  if (!isLoggedin || !userData) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If allowedRoles is specified, check if user has the required role
  if (allowedRoles && !allowedRoles.includes(userData.role)) {
    // Redirect to their respective dashboard based on role
    const dashboardMap = {
      admin: '/admin',
      branch: '/manager',
      foodRider: '/rider',
      donor: '/donater',
    };
    return <Navigate to={dashboardMap[userData.role] || '/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;
