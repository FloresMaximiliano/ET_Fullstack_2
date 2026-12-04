import { createContext, useContext, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://100.30.170.120:8081/api';
const STORAGE_KEY = 'textilchile_auth';

const AuthContext = createContext(null);

function leerSesionGuardada() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [sesion, setSesion] = useState(leerSesionGuardada);

  const login = async (username, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
    });

    if (!res.ok) {
      throw new Error('Credenciales inválidas o error de autenticación.');
    }

    const data = await res.json();
    const nuevaSesion = {
      token: data.token,
      username: data.username || username,
      nombre: data.nombre || username,
      rol: (data.rol || '').toUpperCase(),
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevaSesion));
    setSesion(nuevaSesion);
    return nuevaSesion;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSesion(null);
  };

  const tieneRol = (...rolesPermitidos) => {
    if (!sesion?.rol) return false;
    return rolesPermitidos.map((r) => r.toUpperCase()).includes(sesion.rol);
  };

  return (
    <AuthContext.Provider
      value={{
        sesion,
        token: sesion?.token || null,
        rol: sesion?.rol || null,
        estaAutenticado: Boolean(sesion?.token),
        login,
        logout,
        tieneRol,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return ctx;
}