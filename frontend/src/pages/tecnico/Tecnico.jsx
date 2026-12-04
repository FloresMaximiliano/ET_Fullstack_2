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
  const [errorForm, setErrorForm] = useState('');
  const [estado, setEstado] = useState({ texto: '', colorFondo: '#fafafa', colorTexto: '#333' });

  useEffect(() => {
    obtenerProductos()
      .then((data) => setProductos(data))
      .catch((err) => console.error('Error al cargar productos:', err))
      .finally(() => setCargandoProductos(false));
  }, []);

  const productoSeleccionado = productos.find((p) => p.codigo === producto);
  const parametrosActuales = productoSeleccionado ? productoSeleccionado.parametros : [];

  const getHardLimits = (param) => {
    if (param.hardMin !== undefined && param.hardMax !== undefined) {
      return { min: param.hardMin, max: param.hardMax };
    }
    if (param.id === 'gramaje') return { min: 30, max: 1200 };
    if (param.id === 'encogimiento' || param.id === 'humedad') return { min: 0, max: 100 };
    return { min: 0, max: 1000 };
  };

  const handleProductoChange = (e) => {
    const codProducto = e.target.value;
    setProducto(codProducto);
    setMediciones({});
    setErrorForm('');
    setEstado({ texto: '', colorFondo: '#fafafa', colorTexto: '#333' });
  };

  const handleMedicionChange = (paramId, valor) => {
    setErrorForm('');
    setMediciones({
      ...mediciones,
      [paramId]: valor,
    });
  };

  const obtenerEstadoCampo = (param) => {
    const valorStr = mediciones[param.id];
    const valorNum = parseFloat(valorStr);
    const hard = getHardLimits(param);

    if (valorStr === undefined || valorStr === '' || isNaN(valorNum)) {
      return { borderColor: '#cbd5e1', mensaje: '' };
    }
    if (valorNum < hard.min || valorNum > hard.max) {
      return {
        borderColor: '#c0392b',
        mensaje: `Valor imposible (rango físico: ${hard.min} - ${hard.max} ${param.unidad})`,
      };
    }
    if (valorNum < param.min || valorNum > param.max) {
      return {
        borderColor: '#e67e22',
        mensaje: `Fuera de estándar óptimo (${param.min} - ${param.max} ${param.unidad}) -> Se marcará Rechazado`,
      };
    }
    return { borderColor: '#2ecc71', mensaje: '' };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorForm('');

    if (!producto) {
      setErrorForm('Seleccione un producto antes de iniciar la inspección.');
      return;
    }

    let formValido = true;
    let esAprobado = true;

    for (const param of parametrosActuales) {
      const valorStr = mediciones[param.id];
      const valorNum = parseFloat(valorStr);
      const hard = getHardLimits(param);

      if (!valorStr || valorStr.toString().trim() === '' || isNaN(valorNum)) {
        formValido = false;
      } else if (valorNum < hard.min || valorNum > hard.max) {
        setErrorForm(`${param.nombre} debe estar dentro del rango físico (${hard.min} - ${hard.max} ${param.unidad}).`);
        return;
      } else if (valorNum < param.min || valorNum > param.max) {
        esAprobado = false;
      }
    }

    if (!formValido) {
      setErrorForm('Complete todos los parámetros con valores numéricos válidos.');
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
      const estadoServidor = respuesta.estado || estadoFinal;

      if (estadoServidor === 'Aprobado') {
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
      setErrorForm(error.message || 'Error al guardar la inspección en el servidor.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="main-container">
      <div className="card-form">
        <h2>Inspección de Producto</h2>
        <p>Ingrese las mediciones requeridas según el producto seleccionado</p>

        {errorForm && (
          <div style={{ backgroundColor: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>
            {errorForm}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="formulario_div">
            <label htmlFor="codigoLote">Código de Lote:</label>
            <input
              type="text"
              id="codigoLote"
              value={codigoLote}
              onChange={(e) => { setErrorForm(''); setCodigoLote(e.target.value); }}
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
                const hard = getHardLimits(param);
                return (
                  <div key={param.id} className="parametro-item">
                    <label htmlFor={param.id}>
                      {param.nombre} (Estándar: {param.min} - {param.max} {param.unidad} | Físico: {hard.min}-{hard.max})
                    </label>
                    <input
                      type="number"
                      id={param.id}
                      step="0.01"
                      min={hard.min}
                      max={hard.max}
                      placeholder={`Ej: ${param.min} - ${param.max}`}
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