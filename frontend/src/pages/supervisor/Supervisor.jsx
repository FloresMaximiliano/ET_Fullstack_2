import React, { useState } from 'react';
import styles from './Supervisor.module.css';
import { buscarLotePorCodigo } from '../../services/lotesService';

const Supervisor = () => {
  const [codigo, setCodigo] = useState('');
  const [linea, setLinea] = useState('Línea 3');
  const [resultado, setResultado] = useState(null);
  const [cargando, setCargando] = useState(false);

  const handleBuscar = async (e) => {
    e.preventDefault();
    const codigoLote = codigo.trim().toUpperCase();
    if (!codigoLote) return;

    setCargando(true);
    try {
      const data = await buscarLotePorCodigo(codigoLote, linea);

      if (data) {
        setResultado({
          codigo: data.codigo,
          linea: data.linea || linea,
          estado: data.estado,
          resultado: data.resultado,
        });
      } else {
        setResultado({
          codigo: codigoLote,
          linea: linea,
          estado: 'No Encontrado',
          resultado: 'El código ingresado no registra mediciones de calidad en la base de datos.',
        });
      }
    } catch (error) {
      setResultado({
        codigo: codigoLote,
        linea: linea,
        estado: 'Error de Conexión',
        resultado: 'No se pudo establecer comunicación con el servidor.',
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className={styles.container}>
      <h2>Supervisor de Línea</h2>
      <p>Consulta de resultados de calidad de lotes</p>

      <section className={styles.cardForm}>
        <h3>Buscar lote</h3>
        <form onSubmit={handleBuscar}>
          <div className={styles.formGroup}>
            <label htmlFor="codigoLote">Código del lote:</label>
            <input
              id="codigoLote"
              type="text"
              value={codigo}
              onChange={(e) => setCodigo(e.target.value)}
              placeholder="Ej: LOT-2026-001"
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="lineaProd">Línea de producción:</label>
            <select id="lineaProd" value={linea} onChange={(e) => setLinea(e.target.value)}>
              <option value="Línea 1">Línea 1</option>
              <option value="Línea 2">Línea 2</option>
              <option value="Línea 3">Línea 3</option>
              <option value="Línea 4">Línea 4</option>
            </select>
          </div>

          <button type="submit" className={styles.btnBuscar} disabled={cargando}>
            {cargando ? 'Buscando...' : 'Buscar lote'}
          </button>
        </form>
      </section>

      {resultado && (
        <section className={styles.cardResultado}>
          <h3>Resultado del lote</h3>
          <p><strong>Código:</strong> {resultado.codigo}</p>
          <p><strong>Línea:</strong> {resultado.linea || linea}</p>
          <p><strong>Estado de calidad:</strong> {resultado.estado}</p>
          <p><strong>Resultado:</strong> {resultado.resultado}</p>
        </section>
      )}
    </main>
  );
};

export default Supervisor;