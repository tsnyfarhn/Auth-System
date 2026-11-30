import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from '../pages/Login/Login';
import styles from './App.module.css';
import AuthTest from '../pages/AuthTest';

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
    path: '/authtest',
    element: <AuthTest />,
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
