import { apiFetch } from './apiClient';

export async function obtenerKpis() {
  const res = await apiFetch('/analitica/kpis');
  if (!res.ok) throw new Error('Error al cargar los KPIs');
  return res.json();
}

export async function obtenerDesviaciones() {
  const res = await apiFetch('/analitica/desviaciones');
  if (!res.ok) throw new Error('Error al cargar las desviaciones');
  return res.json();
}