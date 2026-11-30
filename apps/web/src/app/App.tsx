import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from '../pages/Login/Login';
import styles from './App.module.css';
import DashboardTesting from '../pages/DashboardTesting';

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
