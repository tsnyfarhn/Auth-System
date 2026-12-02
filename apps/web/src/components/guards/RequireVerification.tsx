import { Navigate, Outlet } from 'react-router-dom';

export default function RequireVerification() {
  const pendingVerification = sessionStorage.getItem('pendingVerification');

  if (!pendingVerification) {
    return <Navigate to="/register" replace />;
  }

  return <Outlet />;
}
