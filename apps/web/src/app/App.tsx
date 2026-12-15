import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from '../pages/Login/Login';
import styles from './App.module.css';
import DashboardTesting from '../pages/DashboardTesting';
import Register from '../pages/Register/Register';
import VerifyEmail from '../pages/VerifyEmail/VerifyEmail';
import RequireVerification from '../components/guards/RequireVerification';
import ForgotPassword from '../pages/ForgotPassword/ForgotPassword';
import ResetPassword from '../pages/ResetPassword/ResetPassword';
import Toast from '../components/ui/Toast/Toast';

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
    element: <ForgotPassword />,
    path: '/forgot-password',
  },
  {
    element: <ResetPassword />,
    path: '/reset-password',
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
      <Toast />

      <main className={styles.mainContainer}>
        <RouterProvider router={routes} />
      </main>

      {/* Footer */}
    </div>
  );
}
