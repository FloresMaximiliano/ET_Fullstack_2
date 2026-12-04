import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

const API_BASE = import.meta.env.VITE_API_URL || '/tc-api';

export default function UsuariosAdmin() {
  const { token, sesion } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    username: '',
    nombreCompleto: '',
    rol: 'TECNICO',
    password: '',
  });
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };

  const cargarUsuarios = async () => {
    try {
      const res = await fetch(`${API_BASE}/seguridad/usuarios`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Error al obtener usuarios');
      const data = await res.json();
      setUsuarios(data);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    if (token) cargarUsuarios();
  }, [token]);

  const limpiarForm = () => {
    setEditId(null);
    setForm({ username: '', nombreCompleto: '', rol: 'TECNICO', password: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (!editId && (!form.username.trim() || !form.password.trim())) {
      setError('Usuario y contraseña iniciales son obligatorios.');
      return;
    }

    try {
      const url = editId
        ? `${API_BASE}/seguridad/usuarios/${editId}`
        : `${API_BASE}/seguridad/usuarios`;
      const method = editId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeaders,
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No se pudo guardar el usuario');
      }

      setMensaje(editId ? 'Usuario actualizado correctamente.' : 'Usuario creado correctamente.');
      limpiarForm();
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEdit = (u) => {
    setError('');
    setMensaje('');
    setEditId(u.id);
    setForm({
      username: u.username,
      nombreCompleto: u.nombreCompleto || '',
      rol: u.rol,
      password: '',
    });
  };

  const handleDelete = async (id) => {
    setError('');
    setMensaje('');
    try {
      const res = await fetch(`${API_BASE}/seguridad/usuarios/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al eliminar usuario');
      setMensaje('Usuario eliminado correctamente.');
      cargarUsuarios();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <section className="mt-5 pt-4 border-top" aria-labelledby="titulo-crud-usuarios">
      <h3 id="titulo-crud-usuarios" className="mb-3">
        Administración de Usuarios del Sistema
      </h3>

      {error && <div className="alert alert-danger py-2">{error}</div>}
      {mensaje && <div className="alert alert-success py-2">{mensaje}</div>}

      <form onSubmit={handleSubmit} className="card card-body mb-4 shadow-sm">
        <div className="row g-3 align-items-end">
          <div className="col-md-3">
            <label htmlFor="usr-username" className="form-label">Usuario</label>
            <input
              id="usr-username"
              type="text"
              className="form-control"
              value={form.username}
              disabled={Boolean(editId)}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="ej. juan.perez"
              required={!editId}
            />
          </div>

          <div className="col-md-3">
            <label htmlFor="usr-nombre" className="form-label">Nombre Completo</label>
            <input
              id="usr-nombre"
              type="text"
              className="form-control"
              value={form.nombreCompleto}
              onChange={(e) => setForm({ ...form, nombreCompleto: e.target.value })}
              placeholder="Ej: Juan Pérez"
              required
            />
          </div>

          <div className="col-md-2">
            <label htmlFor="usr-rol" className="form-label">Rol</label>
            <select
              id="usr-rol"
              className="form-select"
              value={form.rol}
              onChange={(e) => setForm({ ...form, rol: e.target.value })}
            >
              <option value="TECNICO">TECNICO</option>
              <option value="SUPERVISOR">SUPERVISOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </div>

          <div className="col-md-2">
            <label htmlFor="usr-pass" className="form-label">
              {editId ? 'Nueva Clave (opc.)' : 'Contraseña'}
            </label>
            <input
              id="usr-pass"
              type="password"
              className="form-control"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              required={!editId}
            />
          </div>

          <div className="col-md-2 d-flex gap-2">
            <button type="submit" className="btn btn-primary w-100">
              {editId ? 'Actualizar' : 'Crear'}
            </button>
            {editId && (
              <button type="button" className="btn btn-secondary" onClick={limpiarForm}>
                Cancelar
              </button>
            )}
          </div>
        </div>
      </form>

      <div className="table-responsive">
        <table className="table table-striped table-bordered align-middle">
          <thead className="table-dark">
            <tr>
              <th>ID</th>
              <th>Usuario</th>
              <th>Nombre Completo</th>
              <th>Rol</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td><strong>{u.username}</strong></td>
                <td>{u.nombreCompleto}</td>
                <td><span className="badge bg-info text-dark">{u.rol}</span></td>
                <td className="text-center">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-warning me-2"
                    onClick={() => handleEdit(u)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    disabled={sesion?.username === u.username}
                    onClick={() => handleDelete(u.id)}
                  >
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}