import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import UsuariosAdmin from './UsuariosAdmin';
import * as AuthContextModule from '../context/AuthContext';

describe('UsuariosAdmin CRUD', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(AuthContextModule, 'useAuth').mockReturnValue({
      token: 'fake-jwt-token',
      sesion: { username: 'admin', rol: 'ADMIN' },
    });
  });

  it('lista usuarios y permite crear uno nuevo', async () => {
    global.fetch = vi.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: 1, username: 'admin', nombreCompleto: 'Administrador TextilChile', rol: 'ADMIN' },
          { id: 2, username: 'tecnico', nombreCompleto: 'Ana Técnico Calidad', rol: 'TECNICO' },
        ],
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 3, username: 'nuevo.tec', nombreCompleto: 'Nuevo Técnico', rol: 'TECNICO' }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [
          { id: 1, username: 'admin', nombreCompleto: 'Administrador TextilChile', rol: 'ADMIN' },
          { id: 2, username: 'tecnico', nombreCompleto: 'Ana Técnico Calidad', rol: 'TECNICO' },
          { id: 3, username: 'nuevo.tec', nombreCompleto: 'Nuevo Técnico', rol: 'TECNICO' },
        ],
      });

    render(<UsuariosAdmin />);

    expect(await screen.findByText('Administrador TextilChile')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/^Usuario$/i), { target: { value: 'nuevo.tec' } });
    fireEvent.change(screen.getByLabelText(/Nombre Completo/i), { target: { value: 'Nuevo Técnico' } });
    fireEvent.change(screen.getByLabelText(/Contraseña/i), { target: { value: 'clave123' } });
    fireEvent.click(screen.getByRole('button', { name: /Crear/i }));

    await waitFor(() => {
      expect(screen.getByText(/Usuario creado correctamente/i)).toBeInTheDocument();
    });
  });
});