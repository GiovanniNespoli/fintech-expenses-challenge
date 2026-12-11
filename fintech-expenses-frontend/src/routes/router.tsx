import { createBrowserRouter } from 'react-router';
import { RouteError } from '@/components/shared/RouteError';
import { NotFound } from '@/pages/NotFound';
import { Dashboard } from '@/pages/private/Dashboard';
import { Home } from '@/pages/public/Home';

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      // Públicas: as três URLs abrem a mesma Home, que continua montada na troca.
      {
        element: <Home />,
        children: [
          { path: '/', element: null },
          { path: '/login', element: null },
          { path: '/register', element: null },
        ],
      },
      // Privadas: a proteção entra junto com a autenticação.
      { path: '/dashboard', element: <Dashboard /> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);
