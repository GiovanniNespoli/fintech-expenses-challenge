import { createBrowserRouter } from 'react-router';
import { RouteError } from '@/components/shared/RouteError';
import { NotFound } from '@/pages/NotFound';
import { Dashboard } from '@/pages/private/Dashboard';

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    hydrateFallbackElement: <></>,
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
      { path: '/dashboard', element: <Dashboard /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
