import { apiFetch } from './apiClient';

export async function obtenerProductos() {
  const res = await apiFetch('/productos');
  if (!res.ok) throw new Error('Error al cargar los productos');
  return res.json();
}

export async function registrarInspeccion(datosInspeccion) {
  const res = await apiFetch('/inspecciones', {
    method: 'POST',
    body: JSON.stringify(datosInspeccion),
  });
  if (!res.ok) throw new Error('Error al registrar la inspección');
  return res.json();
}