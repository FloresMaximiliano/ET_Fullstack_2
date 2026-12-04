import React, { useState, useEffect } from 'react';
import styles from './Reportes.module.css';
import { obtenerKpis, obtenerDesviaciones } from '../../services/reportesService';

const Reportes = () => {
  const [kpis, setKpis] = useState([]);
  const [desviaciones, setDesviaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function cargarDatos() {
      try {
        const [kpisData, desviacionesData] = await Promise.all([
          obtenerKpis(),
          obtenerDesviaciones(),
        ]);
        setKpis(kpisData);
        setDesviaciones(desviacionesData);
      } catch (err) {
        setError(err.message || 'No se pudieron cargar los reportes desde el servidor.');
      } finally {
        setLoading(false);
      }
    }

    cargarDatos();
  }, []);

  if (loading) {
    return (
      <div className={styles.container}>
        <p>Cargando dashboard de calidad...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <p>Error: {error}</p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h2>Dashboard de Calidad y Reportes - TextilChile</h2>
      <p>Consolidado ejecutivo para Administración y Jefatura de Calidad</p>

      <div className={styles.kpiGrid}>
        {kpis.map((kpi, index) => (
          <div key={index} className={`${styles.kpiCard} ${styles[kpi.tipo]}`}>
            <h3>{kpi.valor}</h3>
            <p className={styles.kpiTitulo}>{kpi.titulo}</p>
            <span className={styles.kpiDetalle}>{kpi.detalle}</span>
          </div>
        ))}
      </div>

      <section className={styles.seccionTabla}>
        <h3>Tendencias y Desviaciones Recientes</h3>
        <table className={styles.tabla}>
          <thead>
            <tr>
              <th>Lote</th>
              <th>Producto</th>
              <th>Desviación Detectada</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {desviaciones.map((item) => {
              const claseEstado = (item.estado || '').toLowerCase().replace(/\s+/g, '');
              return (
                <tr key={item.id}>
                  <td><strong>{item.id}</strong></td>
                  <td>{item.producto}</td>
                  <td>{item.parametro}</td>
                  <td>
                    <span className={`${styles.badge} ${styles[claseEstado]}`}>
                      {item.estado}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default Reportes;