import { apiFetch } from './apiClient';

export async function obtenerKpis() {
  const res = await apiFetch('/reportes/kpis');
  if (!res.ok) throw new Error('Error al cargar los KPIs');
  return res.json();
}

export async function obtenerDesviaciones() {
  const res = await apiFetch('/reportes/desviaciones');
  if (!res.ok) throw new Error('Error al cargar las desviaciones');
  return res.json();
}