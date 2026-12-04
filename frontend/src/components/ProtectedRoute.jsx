import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ rolesPermitidos, children }) {
  const { estaAutenticado, tieneRol } = useAuth();
  const location = useLocation();

  if (!estaAutenticado) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (rolesPermitidos && rolesPermitidos.length > 0 && !tieneRol(...rolesPermitidos)) {
    return (
      <main className="container my-5">
        <div className="alert alert-danger">
          <h4>Acceso restringido</h4>
          <p>Tu rol actual no tiene permisos para acceder a esta sección.</p>
        </div>
      </main>
    );
  }

  return children;
}