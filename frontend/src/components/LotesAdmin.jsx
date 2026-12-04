import UsuariosAdmin from './UsuariosAdmin';
import React, { useState, useEffect } from 'react';
import { getLotes, addLote, updateLote, deleteLote } from '../services/lotesService';

export default function LotesAdmin() {
  const [lotes, setLotes] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [editingId, setEditingId] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [errorForm, setErrorForm] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    status: 'Aprobado',
    humedad: '',
    gramaje: '',
    resistencia: 'Media',
    obs: '',
  });

  useEffect(() => {
    cargarLotes();
  }, []);

  const cargarLotes = async () => {
    setCargando(true);
    try {
      const data = await getLotes();
      setLotes(data);
    } catch (error) {
      console.error(error);
      alert('No se pudieron cargar los lotes desde el servidor.');
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e) => {
    setErrorForm('');
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Detecta en tiempo real si los valores salen del rango óptimo textil
  const obtenerAdvertenciasCalidad = () => {
    const avisos = [];
    const hum = parseFloat(formData.humedad);
    const gram = parseFloat(formData.gramaje);

    if (!isNaN(hum) && hum >= 0 && hum <= 100 && (hum < 4 || hum > 14)) {
      avisos.push(`Humedad (${hum}%) fuera del estándar óptimo (4% - 14%).`);
    }
    if (!isNaN(gram) && gram >= 30 && gram <= 1200 && (gram < 80 || gram > 600)) {
      avisos.push(`Gramaje (${gram} g/m²) fuera del estándar textil (80 - 600 g/m²).`);
    }
    if (formData.resistencia === 'Baja') {
      avisos.push('Resistencia mecánica Baja.');
    }
    return avisos;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm('');

    const codeLimpio = formData.code.trim().toUpperCase();
    const hum = parseFloat(formData.humedad);
    const gram = parseFloat(formData.gramaje);

    if (!codeLimpio || isNaN(hum) || isNaN(gram)) {
      setErrorForm('Complete todos los campos obligatorios con valores numéricos válidos.');
      return;
    }

    if (hum < 0 || hum > 100) {
      setErrorForm('La humedad debe estar entre 0% y 100%.');
      return;
    }

    if (gram < 30 || gram > 1200) {
      setErrorForm('El gramaje debe estar entre 30 g/m² y 1200 g/m².');
      return;
    }

    const payload = {
      ...formData,
      code: codeLimpio,
      humedad: hum,
      gramaje: gram,
    };

    setGuardando(true);
    try {
      if (editingId) {
        const loteActualizado = await updateLote(editingId, payload);
        setLotes((prev) =>
          prev.map((l) => (l.id === editingId ? loteActualizado : l))
        );
        setEditingId(null);
      } else {
        const nuevoLote = await addLote(payload);
        setLotes((prev) => [...prev, nuevoLote]);
      }

      setFormData({
        code: '',
        status: 'Aprobado',
        humedad: '',
        gramaje: '',
        resistencia: 'Media',
        obs: '',
      });
    } catch (error) {
      setErrorForm(error.message || 'Error al guardar los datos en el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const handleEdit = (lote) => {
    setErrorForm('');
    setEditingId(lote.id);
    setFormData({
      code: lote.code,
      status: lote.status,
      humedad: lote.humedad,
      gramaje: lote.gramaje,
      resistencia: lote.resistencia,
      obs: lote.obs || '',
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este registro de inspección?')) {
      return;
    }

    try {
      await deleteLote(id);
      setLotes((prev) => prev.filter((l) => l.id !== id));
    } catch (error) {
      alert(error.message || 'Error al eliminar el lote en el servidor.');
    }
  };

  const handleCancelEdit = () => {
    setErrorForm('');
    setEditingId(null);
    setFormData({
      code: '',
      status: 'Aprobado',
      humedad: '',
      gramaje: '',
      resistencia: 'Media',
      obs: '',
    });
  };

  const filteredLotes = lotes.filter((l) => {
    if (filter === 'CRITICAL') return l.status === 'Rechazado';
    if (filter === 'APPROVED') return l.status === 'Aprobado';
    return true;
  });

  const getBadgeClass = (status) => {
    switch (status) {
      case 'Aprobado':
        return 'bg-success';
      case 'Rechazado':
        return 'bg-danger';
      case 'Pendiente':
        return 'bg-warning text-dark';
      case 'Observado':
        return 'bg-info text-dark';
      default:
        return 'bg-secondary';
    }
  };

  const advertencias = obtenerAdvertenciasCalidad();

  return (
    <div className="container my-4">
      <h2 className="mb-4">Panel de Administración - Control de Lotes</h2>

      {/* TARJETAS RESUMEN / DASHBOARD */}
      <div className="row mb-4">
        <div className="col-md-4">
          <div className="card text-white bg-primary mb-3">
            <div className="card-body">
              <h5 className="card-title">Total Inspecciones</h5>
              <p className="card-text fs-3">{lotes.length}</p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-success mb-3">
            <div className="card-body">
              <h5 className="card-title">Aprobados</h5>
              <p className="card-text fs-3">
                {lotes.filter((l) => l.status === 'Aprobado').length}
              </p>
            </div>
          </div>
        </div>
        <div className="col-md-4">
          <div className="card text-white bg-danger mb-3">
            <div className="card-body">
              <h5 className="card-title">Lotes Críticos (Rechazados)</h5>
              <p className="card-text fs-3">
                {lotes.filter((l) => l.status === 'Rechazado').length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FORMULARIO DE REGISTRO / EDICIÓN */}
      <div className="card mb-4 shadow-sm">
        <div className="card-header bg-dark text-white">
          <h5 className="mb-0">{editingId ? 'Editar Lote Textil' : 'Registrar Nuevo Lote'}</h5>
        </div>
        <div className="card-body">
          {errorForm && (
            <div className="alert alert-danger py-2" role="alert">
              {errorForm}
            </div>
          )}

          {advertencias.length > 0 && (
            <div className="alert alert-warning py-2" role="alert">
              <strong>Atención de Calidad:</strong> {advertencias.join(' ')} El sistema lo marcará automáticamente como <strong>Observado</strong> si intenta aprobarlo.
            </div>
          )}

          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Código Lote</label>
              <input
                type="text"
                className="form-control"
                name="code"
                placeholder="ej. LOT-2026-006"
                value={formData.code}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Estado Calidad</label>
              <select
                className="form-select"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Aprobado">Aprobado</option>
                <option value="Rechazado">Rechazado</option>
                <option value="Pendiente">Pendiente</option>
                <option value="Observado">Observado</option>
              </select>
            </div>
            <div className="col-md-2">
              <label className="form-label">Humedad (0–100%)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="100"
                className="form-control"
                name="humedad"
                placeholder="4 - 14"
                value={formData.humedad}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Gramaje (30–1200)</label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="1200"
                className="form-control"
                name="gramaje"
                placeholder="80 - 600"
                value={formData.gramaje}
                onChange={handleChange}
                required
              />
            </div>
            <div className="col-md-2">
              <label className="form-label">Resistencia</label>
              <select
                className="form-select"
                name="resistencia"
                value={formData.resistencia}
                onChange={handleChange}
              >
                <option value="Alta">Alta</option>
                <option value="Media">Media</option>
                <option value="Baja">Baja</option>
              </select>
            </div>
            <div className="col-md-10">
              <label className="form-label">Observaciones</label>
              <input
                type="text"
                className="form-control"
                name="obs"
                placeholder="Observaciones del ensayo de calidad..."
                value={formData.obs}
                onChange={handleChange}
              />
            </div>
            <div className="col-md-2 d-flex align-items-end gap-2">
              <button
                type="submit"
                className={`btn ${editingId ? 'btn-warning' : 'btn-primary'} w-100`}
                disabled={guardando}
              >
                {guardando ? 'Guardando...' : editingId ? 'Actualizar' : 'Guardar'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                  disabled={guardando}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      {/* BOTONES DE FILTRADO */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4>Listado de Inspecciones</h4>
        <div className="btn-group" role="group">
          <button
            className={`btn ${filter === 'ALL' ? 'btn-dark' : 'btn-outline-dark'}`}
            onClick={() => setFilter('ALL')}
          >
            Todos ({lotes.length})
          </button>
          <button
            className={`btn ${filter === 'CRITICAL' ? 'btn-danger' : 'btn-outline-danger'}`}
            onClick={() => setFilter('CRITICAL')}
          >
            Ver Lotes Críticos ({lotes.filter((l) => l.status === 'Rechazado').length})
          </button>
          <button
            className={`btn ${filter === 'APPROVED' ? 'btn-success' : 'btn-outline-success'}`}
            onClick={() => setFilter('APPROVED')}
          >
            Aprobados ({lotes.filter((l) => l.status === 'Aprobado').length})
          </button>
        </div>
      </div>

      {/* TABLA DE LECTURA Y ACCIONES CRUD */}
      <div className="table-responsive shadow-sm">
        <table className="table table-hover table-striped align-middle border">
          <thead className="table-dark">
            <tr>
              <th>Código</th>
              <th>Estado</th>
              <th>Humedad</th>
              <th>Gramaje</th>
              <th>Resistencia</th>
              <th>Observación</th>
              <th className="text-center">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cargando ? (
              <tr>
                <td colSpan="7" className="text-center py-3 text-muted">
                  Cargando registros desde el servidor...
                </td>
              </tr>
            ) : filteredLotes.length === 0 ? (
              <tr>
                <td colSpan="7" className="text-center py-3 text-muted">
                  No hay registros disponibles en esta categoría.
                </td>
              </tr>
            ) : (
              filteredLotes.map((lote) => (
                <tr key={lote.id}>
                  <td className="fw-bold">{lote.code}</td>
                  <td>
                    <span className={`badge ${getBadgeClass(lote.status)}`}>{lote.status}</span>
                  </td>
                  <td>{lote.humedad}%</td>
                  <td>{lote.gramaje} g/m²</td>
                  <td>{lote.resistencia}</td>
                  <td className="text-truncate" style={{ maxWidth: '200px' }}>
                    {lote.obs}
                  </td>
                  <td className="text-center">
                    <button
                      className="btn btn-sm btn-outline-warning me-2"
                      onClick={() => handleEdit(lote)}
                    >
                      Editar
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(lote.id)}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <UsuariosAdmin />
    </div>
  );
}