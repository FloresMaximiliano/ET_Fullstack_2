import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import Tecnico from './Tecnico';
import * as inspeccionesService from '../../services/inspeccionesService';

vi.mock('../../services/inspeccionesService');

describe('Componente Tecnico', () => {
  beforeEach(() => {
    inspeccionesService.obtenerProductos.mockResolvedValue([
      {
        codigo: 'PR001',
        nombre: 'Tela Algodón',
        parametros: [
          { id: 'gramaje', nombre: 'Gramaje', min: 150, max: 180, unidad: 'g/m²' },
          { id: 'rasgado', nombre: 'Resistencia al Rasgado', min: 20, max: 35, unidad: 'N' },
        ],
      },
    ]);
  });

  it('Carga dinámicamente los parámetros al seleccionar un producto', async () => {
    render(<Tecnico />);

    const selectProducto = await screen.findByLabelText('Producto:');
    fireEvent.change(selectProducto, { target: { value: 'PR001' } });

    expect(screen.getByText(/Gramaje/i)).toBeInTheDocument();
    expect(screen.getByText(/Resistencia al Rasgado/i)).toBeInTheDocument();
  });
});