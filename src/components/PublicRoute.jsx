import React, { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';

const PublicRoute = ({ children }) => {
  const { isLoggedin, userData } = useContext(AppContext);

  // If already logged in, redirect to their respective dashboard
  if (isLoggedin && userData) {
    const dashboardMap = {
      admin: '/admin',
      branch: '/manager',
      foodRider: '/rider',
      donor: '/donater',
    };
    return <Navigate to={dashboardMap[userData.role] || '/'} replace />;
  }

  return children;
};

export default PublicRoute;
