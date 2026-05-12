import React from 'react'
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import PublicRoute from './components/PublicRoute'
import ProtectedRoute from './components/ProtectedRoute'

// Import dashboard routes
import adminRoutes from './Routes/AdminRoute'
import managerRoutes from './Routes/ManagerRoute'
import riderRoutes from './Routes/RiderRoute'
import donaterRoutes from './Routes/DonaterRoute'

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <PublicRoute>
        <Navigate to="/login" replace />
      </PublicRoute>
    ),
  },
  {
    path: '/login',
    element: (
      <PublicRoute>
        <Login />
      </PublicRoute>
    ),
  },
  {
    path: '/register',
    element: (
      <PublicRoute>
        <Register />
      </PublicRoute>
    ),
  },
  {
    path: '/verify-email',
    element: <VerifyEmail />,
  },
  {
    path: '/forgot-password',
    element: (
      <PublicRoute>
        <ForgotPassword />
      </PublicRoute>
    ),
  },
  {
    path: '/reset-password',
    element: (
      <PublicRoute>
        <ResetPassword />
      </PublicRoute>
    ),
  },
  ...adminRoutes,
  ...managerRoutes,
  ...riderRoutes,
  ...donaterRoutes,
])

import { Toaster } from 'react-hot-toast'
import GlobalRiderTracker from './components/GlobalRiderTracker'

const App = () => {
  return (
    <>
      <Toaster position="top-right" />
      <GlobalRiderTracker />
      <RouterProvider router={router} />
    </>
  )
}

export default App