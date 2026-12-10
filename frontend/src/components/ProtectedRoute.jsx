import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { org, loading } = useAuth();

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  if (!org) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
