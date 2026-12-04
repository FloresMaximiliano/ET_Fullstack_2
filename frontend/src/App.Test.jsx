import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, beforeEach } from 'vitest';
import App from './App';

describe('Integración de Enrutamiento en App', () => {
  beforeEach(() => {
    localStorage.setItem(
      'textilchile_auth',
      JSON.stringify({ token: 'fake-jwt-token', nombre: 'Admin Test', rol: 'ADMIN' })
    );
  });

  it('Navega correctamente entre las diferentes páginas al hacer clic en el Navbar', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: /Bienvenido a TextilChile/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Técnico/i }));
    expect(screen.getByRole('heading', { name: /Inspección de Producto/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /Ayuda/i }));
    expect(screen.getByText(/Centro de Ayuda y Preguntas Frecuentes/i)).toBeInTheDocument();
  });
});