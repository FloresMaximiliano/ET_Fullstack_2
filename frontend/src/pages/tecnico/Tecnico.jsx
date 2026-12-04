import { useState, useEffect } from 'react';
import './Tecnico.css';
import { obtenerProductos, registrarInspeccion } from '../../services/inspeccionesService';

export default function Tecnico() {
  const [productos, setProductos] = useState([]);
  const [cargandoProductos, setCargandoProductos] = useState(true);
  const [codigoLote, setCodigoLote] = useState('');
  const [linea, setLinea] = useState('Línea 1');
  const [producto, setProducto] = useState('');
  const [mediciones, setMediciones] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [estado, setEstado] = useState({ texto: '', colorFondo: '#fafafa', colorTexto: '#333' });

  useEffect(() => {
    obtenerProductos()
      .then((data) => setProductos(data))
      .catch((err) => console.error('Error al cargar productos:', err))
      .finally(() => setCargandoProductos(false));
  }, []);

  const productoSeleccionado = productos.find((p) => p.codigo === producto);
  const parametrosActuales = productoSeleccionado ? productoSeleccionado.parametros : [];

  const handleProductoChange = (e) => {
    const codProducto = e.target.value;
    setProducto(codProducto);
    setMediciones({});
    setEstado({ texto: '', colorFondo: '#fafafa', colorTexto: '#333' });
  };

  const handleMedicionChange = (paramId, valor) => {
    setMediciones({
      ...mediciones,
      [paramId]: valor,
    });
  };

  const obtenerEstadoCampo = (param) => {
    const valorStr = mediciones[param.id];
    const valorNum = parseFloat(valorStr);

    if (valorStr === undefined || valorStr === '' || isNaN(valorNum)) {
      return { borderColor: '#cbd5e1', mensaje: '' };
    }
    if (valorNum < param.min || valorNum > param.max) {
      return {
        borderColor: '#e74c3c',
        mensaje: `Fuera de rango (${param.min} - ${param.max} ${param.unidad})`,
      };
    }
    return { borderColor: '#2ecc71', mensaje: '' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!producto) {
      alert('Por favor, seleccione un producto antes de iniciar la inspección.');
      return;
    }

    let formValido = true;
    let esAprobado = true;

    parametrosActuales.forEach((param) => {
      const valorStr = mediciones[param.id];
      const valorNum = parseFloat(valorStr);

      if (!valorStr || valorStr.toString().trim() === '' || isNaN(valorNum)) {
        formValido = false;
      } else if (valorNum < param.min || valorNum > param.max) {
        esAprobado = false;
      }
    });

    if (!formValido) {
      alert('Por favor, complete todos los parámetros con valores numéricos válidos.');
      return;
    }

    const estadoFinal = esAprobado ? 'Aprobado' : 'Rechazado';
    const payload = {
      codigoLote: codigoLote.trim().toUpperCase(),
      linea,
      productoCodigo: producto,
      estado: estadoFinal,
      mediciones,
    };

    setEnviando(true);
    try {
      const respuesta = await registrarInspeccion(payload);
      const loteGuardado = respuesta.codigoLote || payload.codigoLote;

      if (esAprobado) {
        setEstado({
          texto: 'Aprobado',
          colorFondo: '#d4edda',
          colorTexto: '#155724',
        });
        alert(`Inspección guardada (${loteGuardado}): El producto cumple con todos los parámetros de calidad.`);
      } else {
        setEstado({
          texto: 'Rechazado',
          colorFondo: '#f8d7da',
          colorTexto: '#721c24',
        });
        alert(`Inspección guardada (${loteGuardado}): El producto no cumple con los rangos permitidos de calidad.`);
      }
    } catch (error) {
      alert('Error al guardar la inspección en el servidor de Spring Boot.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="main-container">
      <div className="card-form">
        <h2>Inspección de Producto</h2>
        <p>Ingrese las mediciones requeridas según el producto seleccionado</p>

        <form onSubmit={handleSubmit}>
          <div className="formulario_div">
            <label htmlFor="codigoLote">Código de Lote:</label>
            <input
              type="text"
              id="codigoLote"
              value={codigoLote}
              onChange={(e) => setCodigoLote(e.target.value)}
              placeholder="Ej: LOT-2026-006"
              required
            />
          </div>

          <div className="formulario_div">
            <label htmlFor="linea">Línea de producción:</label>
            <select id="linea" value={linea} onChange={(e) => setLinea(e.target.value)}>
              <option value="Línea 1">Línea 1</option>
              <option value="Línea 2">Línea 2</option>
              <option value="Línea 3">Línea 3</option>
              <option value="Línea 4">Línea 4</option>
            </select>
          </div>

          <div className="formulario_div">
            <label htmlFor="producto">Producto:</label>
            <select
              id="producto"
              value={producto}
              onChange={handleProductoChange}
              disabled={cargandoProductos}
            >
              <option value="">
                {cargandoProductos ? 'Cargando productos...' : '-- Seleccione un producto --'}
              </option>
              {productos.map((prod) => (
                <option key={prod.codigo} value={prod.codigo}>
                  {prod.codigo} - {prod.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="formulario_div">
            <label htmlFor="estado">Estado del producto:</label>
            <input
              type="text"
              id="estado"
              readOnly
              className="campo-bloqueado"
              value={estado.texto}
              style={{
                backgroundColor: estado.colorFondo,
                color: estado.colorTexto,
              }}
              placeholder="Pendiente de evaluación"
            />
          </div>

          <div className="seccion-parametros">
            {!producto ? (
              <p>Seleccione un producto válido para cargar sus parámetros.</p>
            ) : (
              parametrosActuales.map((param) => {
                const estadoCampo = obtenerEstadoCampo(param);
                return (
                  <div key={param.id} className="parametro-item">
                    <label htmlFor={param.id}>
                      {param.nombre} (Rango: {param.min} - {param.max} {param.unidad})
                    </label>
                    <input
                      type="number"
                      id={param.id}
                      step="0.01"
                      placeholder="Ingrese valor medido"
                      className="input-medicion"
                      style={{ borderColor: estadoCampo.borderColor }}
                      value={mediciones[param.id] || ''}
                      onChange={(e) => handleMedicionChange(param.id, e.target.value)}
                      required
                    />
                    {estadoCampo.mensaje && (
                      <span className="msj-error">{estadoCampo.mensaje}</span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <button type="submit" className="btn_inspeccion" disabled={enviando}>
            {enviando ? 'Guardando inspección...' : 'Iniciar Inspección'}
          </button>
        </form>
      </div>
    </main>
  );
}