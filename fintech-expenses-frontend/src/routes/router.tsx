import { createBrowserRouter } from 'react-router';
import { RouteError } from '@/components/shared/RouteError';
import { NotFound } from '@/pages/NotFound';
import { Dashboard } from '@/pages/private/Dashboard';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { PublicRoute } from '@/routes/PublicRoute';

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <></>,
    children: [
      {
        element: <PublicRoute />,
        children: [
          {
            path: '/',
            lazy: async () => {
              const { Login } = await import('@/pages/public/Login');
              return { Component: Login };
            },
            children: [
              { index: true, element: null },
              { path: 'login', element: null },
              { path: 'cadastro', element: null },
            ],
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [{ path: '/dashboard', element: <Dashboard /> }],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
