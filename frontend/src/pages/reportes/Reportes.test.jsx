import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Reportes from './Reportes';
import * as reportesService from '../../services/reportesService';

vi.mock('../../services/reportesService');

describe('Modulo Reportes - TextilChile', () => {
  beforeEach(() => {
    reportesService.obtenerKpis.mockResolvedValue([
      { valor: '92%', titulo: 'Lotes Conformes', detalle: 'Meta > 90%', tipo: 'ok' },
      { valor: '8%', titulo: 'Lotes No Conformes', detalle: 'En revisión', tipo: 'error' },
    ]);
    reportesService.obtenerDesviaciones.mockResolvedValue([
      { id: 'LOT-2026-001', producto: 'Algodón', parametro: 'Gramaje', estado: 'Rechazado' },
    ]);
  });

  it('renderiza correctamente el titulo de reportes', async () => {
    render(<Reportes />);
    expect(await screen.findByText(/Dashboard de Calidad y Reportes/i)).toBeInTheDocument();
  });

  it('muestra los indicadores KPI de calidad', async () => {
    render(<Reportes />);
    expect(await screen.findByText('Lotes Conformes')).toBeInTheDocument();
    expect(screen.getByText('Lotes No Conformes')).toBeInTheDocument();
  });
});