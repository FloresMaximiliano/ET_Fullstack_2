import { apiFetch } from './apiClient';

export async function obtenerProductos() {
  const res = await apiFetch('/control-calidad/productos');
  if (!res.ok) throw new Error('Error al obtener productos para inspección');
  return res.json();
}

export async function registrarInspeccion(payload) {
  const res = await apiFetch('/control-calidad/inspecciones', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    let msg = 'Error al guardar la inspección';
    try {
      const data = await res.json();
      if (data.message) msg = data.message;
    } catch {}
    throw new Error(msg);
  }
  return res.json();
}