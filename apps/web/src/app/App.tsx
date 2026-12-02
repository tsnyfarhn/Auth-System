import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from '../pages/Login/Login';
import styles from './App.module.css';
import DashboardTesting from '../pages/DashboardTesting';
import Register from '../pages/Register/Register';
import VerifyEmail from '../pages/VerifyEmail/VerifyEmail';
import RequireVerification from '../components/guards/RequireVerification';

const routes = createBrowserRouter([
  {
    path: '*',
    element: <Login />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    element: <RequireVerification />,
    children: [
      {
        path: '/verify-email',
        element: <VerifyEmail />,
      },
    ],
  },
  {
    path: '/dashboard',
    element: <DashboardTesting />,
  },
]);

export default function App() {
  return (
    <div className={styles.appWrapper}>
      {/* Header */}

      <main className={styles.mainContainer}>
        <RouterProvider router={routes} />
      </main>

      {/* Footer */}
    </div>
  );
}
