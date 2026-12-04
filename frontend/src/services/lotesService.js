import { apiFetch } from './apiClient';

async function extraerError(res, fallback) {
  try {
    const data = await res.json();
    return data.message || fallback;
  } catch {
    return fallback;
  }
}

export async function getLotes() {
  const res = await apiFetch('/produccion-lotes');
  if (!res.ok) throw new Error('Error al obtener los lotes');
  return res.json();
}

export async function buscarLotePorCodigo(codigo, linea) {
  const query = linea ? `?linea=${encodeURIComponent(linea)}` : '';
  const res = await apiFetch(`/produccion-lotes/${encodeURIComponent(codigo)}${query}`);
  if (res.status === 404) throw new Error('Lote no encontrado');
  if (!res.ok) throw new Error('Error al consultar el lote');
  return res.json();
}

export async function addLote(lote) {
  const res = await apiFetch('/produccion-lotes', {
    method: 'POST',
    body: JSON.stringify(lote),
  });
  if (!res.ok) throw new Error(await extraerError(res, 'Error al crear el lote'));
  return res.json();
}

export async function updateLote(idOrLote, loteData) {
  const id = typeof idOrLote === 'object' ? idOrLote.id : idOrLote;
  const payload = typeof idOrLote === 'object' ? idOrLote : loteData;

  const res = await apiFetch(`/produccion-lotes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await extraerError(res, 'Error al actualizar el lote'));
  return res.json();
}

export async function deleteLote(id) {
  const res = await apiFetch(`/produccion-lotes/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(await extraerError(res, 'Error al eliminar el lote'));
}