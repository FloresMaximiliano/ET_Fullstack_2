import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Supervisor from './Supervisor';
import * as lotesService from '../../services/lotesService';

vi.mock('../../services/lotesService');

describe('Componente Supervisor', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('Muestra aviso si el lote no existe en la base de datos', async () => {
    lotesService.buscarLotePorCodigo.mockResolvedValue(null);

    render(<Supervisor />);

    fireEvent.change(screen.getByLabelText(/Código del lote:/i), { target: { value: 'LOT-999' } });
    fireEvent.click(screen.getByRole('button', { name: /Buscar lote/i }));

    expect(await screen.findByText(/No Encontrado/i)).toBeInTheDocument();
  });

  it('Muestra los resultados del lote cuando el formulario es válido', async () => {
    lotesService.buscarLotePorCodigo.mockResolvedValue({
      codigo: 'LOT-2026-001',
      linea: 'Línea 3',
      estado: 'Aprobado',
      resultado: 'Cumple con todas las tolerancias de calidad.',
    });

    render(<Supervisor />);

    fireEvent.change(screen.getByLabelText(/Código del lote:/i), { target: { value: 'LOT-2026-001' } });
    fireEvent.change(screen.getByLabelText(/Línea de producción:/i), { target: { value: 'Línea 3' } });
    fireEvent.click(screen.getByRole('button', { name: /Buscar lote/i }));

    expect(await screen.findByText(/Aprobado/i)).toBeInTheDocument();
    expect(screen.getByText(/Cumple con todas las tolerancias de calidad/i)).toBeInTheDocument();
  });
});