/**
 * app/router.tsx
 * ----------------------------------------------------------------------------
 * Declares every URL in the app and which component renders it.
 *
 *   Public (AuthLayout):   /login, /register
 *   Private (ProtectedRoute + AppLayout):
 *       /                 Dashboard
 *       /vehicles         Vehicles list
 *       /vehicles/:id     Vehicle detail
 *       /service-history  Service history table
 *   *                     404 Not Found
 *
 * ProtectedRoute redirects to /login when there is no logged-in user.
 */

import { createBrowserRouter } from 'react-router-dom';
import { AuthLayout } from '../layouts/AuthLayout';
import { AppLayout } from '../layouts/AppLayout';
import { ProtectedRoute } from '../features/auth/ProtectedRoute';
import { LoginPage } from '../features/auth/LoginPage';
import { RegisterPage } from '../features/auth/RegisterPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { VehiclesPage } from '../features/vehicles/VehiclesPage';
import { VehicleDetailPage } from '../features/vehicles/VehicleDetailPage';
import { ServiceHistoryPage } from '../features/service-records/ServiceHistoryPage';
import { NotFoundPage } from './NotFoundPage';

export const router = createBrowserRouter([
  {
    // Public auth pages.
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    // Everything behind a login.
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/', element: <DashboardPage /> },
          { path: '/vehicles', element: <VehiclesPage /> },
          { path: '/vehicles/:id', element: <VehicleDetailPage /> },
          { path: '/service-history', element: <ServiceHistoryPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);
