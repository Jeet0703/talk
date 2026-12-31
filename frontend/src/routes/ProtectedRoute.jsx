import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ROLES } from '../utils/constants';

export default function ProtectedRoute({ allowedRoles }) {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === ROLES.ADMIN
        ? '/admin'
        : user.role === ROLES.CONSUMER
        ? '/consumer'
        : '/inspector';
    return <Navigate to={fallback} replace />;
  }

  return <Outlet />;
}
