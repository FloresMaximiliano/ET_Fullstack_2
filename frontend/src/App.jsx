import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Navbar from './components/navbar/Navbar';
import Footer from './components/footer/Footer';
import LotesAdmin from './components/LotesAdmin';

import Inicio from './pages/inicio/Inicio';
import Login from './pages/login/Login';
import Tecnico from './pages/tecnico/Tecnico';
import Supervisor from './pages/supervisor/Supervisor';
import Ayuda from './pages/ayuda/Ayuda';
import Reportes from './pages/reportes/Reportes';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Navbar />
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/login" element={<Login />} />
          <Route path="/ayuda" element={<Ayuda />} />

          <Route
            path="/tecnico"
            element={
              <ProtectedRoute rolesPermitidos={['TECNICO', 'INSPECTOR', 'ADMIN']}>
                <Tecnico />
              </ProtectedRoute>
            }
          />
          <Route
            path="/supervisor"
            element={
              <ProtectedRoute rolesPermitidos={['SUPERVISOR', 'ADMIN']}>
                <Supervisor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reportes"
            element={
              <ProtectedRoute rolesPermitidos={['SUPERVISOR', 'ADMIN']}>
                <Reportes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute rolesPermitidos={['ADMIN']}>
                <LotesAdmin />
              </ProtectedRoute>
            }
          />
        </Routes>
        <Footer />
      </Router>
    </AuthProvider>
  );
}