import { NavLink, useNavigate } from 'react-router-dom';
import logo from '../../assets/Logo.jpg';
import { useAuth } from '../../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { sesion, estaAutenticado, logout, tieneRol } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar-container">
      <div className="icono">
        <img src={logo} alt="Logo TextilChile" className="logo-img" />
        <span>TextilChile</span>
      </div>
      <ul>
        <li>
          <NavLink to="/" className={({ isActive }) => (isActive ? 'active' : '')}>
            Inicio
          </NavLink>
        </li>

        {tieneRol('TECNICO', 'INSPECTOR', 'ADMIN') && (
          <li>
            <NavLink to="/tecnico" className={({ isActive }) => (isActive ? 'active' : '')}>
              Técnico
            </NavLink>
          </li>
        )}

        {tieneRol('SUPERVISOR', 'ADMIN') && (
          <li>
            <NavLink to="/supervisor" className={({ isActive }) => (isActive ? 'active' : '')}>
              Supervisor
            </NavLink>
          </li>
        )}

        <li>
          <NavLink to="/ayuda" className={({ isActive }) => (isActive ? 'active' : '')}>
            Ayuda
          </NavLink>
        </li>

        {tieneRol('SUPERVISOR', 'ADMIN') && (
          <li>
            <NavLink to="/reportes" className={({ isActive }) => (isActive ? 'active' : '')}>
              Reportes
            </NavLink>
          </li>
        )}

        {tieneRol('ADMIN') && (
          <li>
            <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')}>
              Administración CRUD
            </NavLink>
          </li>
        )}

        {estaAutenticado ? (
          <li>
            <span>
              {sesion.nombre} ({sesion.rol})
            </span>{' '}
            <button type="button" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </li>
        ) : (
          <li>
            <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : '')}>
              Login
            </NavLink>
          </li>
        )}
      </ul>
    </nav>
  );
}