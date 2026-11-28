// RF-04 Contenido interactivo de puntos de interés
import { screen } from '@testing-library/react';
import { vi } from 'vitest';
import { renderApp } from './utils';
import { POIS } from '../data/mockData';

describe('RF-04 Contenido interactivo de puntos de interés', () => {
  it('todos los puntos de interés tienen texto en español e inglés, imágenes y dato histórico', () => {
    POIS.forEach((p) => {
      expect(p.content.es.length).toBeGreaterThan(30);
      expect(p.content.en.length).toBeGreaterThan(30);
      expect(p.images.length).toBeGreaterThanOrEqual(2);
      expect(p.history.es).toBeTruthy();
      expect(p.history.en).toBeTruthy();
    });
  });

  it('muestra texto, imágenes y dato histórico, y permite cambiar entre español e inglés', async () => {
    const { user } = renderApp('/lugar/poi-moneda', { userId: 'u-ciudadano' });
    expect(screen.getByRole('heading', { name: 'Palacio de La Moneda' })).toBeInTheDocument();
    expect(screen.getByTestId('poi-text')).toHaveTextContent('Sede de la Presidencia de la República');
    expect(screen.getByText(/Inaugurado en 1805/)).toBeInTheDocument();

    expect(screen.getByRole('img', { name: 'Imagen 1 de Palacio de La Moneda' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Imagen siguiente' }));
    expect(screen.getByRole('img', { name: 'Imagen 2 de Palacio de La Moneda' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByTestId('poi-text')).toHaveTextContent('Seat of the Presidency of Chile');
    expect(screen.getByText(/Opened in 1805/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Play audio guide/ })).toBeInTheDocument();
  });

  it('un turista con idioma inglés ve el contenido en inglés por defecto', () => {
    renderApp('/lugar/poi-mercado', { userId: 'u-turista' });
    expect(screen.getByTestId('poi-text')).toHaveTextContent('wrought-iron market');
  });

  it('reproduce la audioguía en el idioma seleccionado', async () => {
    const speak = vi.fn();
    const cancel = vi.fn();
    window.speechSynthesis = { speak, cancel };
    window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };

    const { user } = renderApp('/lugar/poi-santalucia', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: /Escuchar audioguía/ }));
    expect(speak).toHaveBeenCalledTimes(1);
    const utterance = speak.mock.calls[0][0];
    expect(utterance.lang).toBe('es-CL');
    expect(utterance.text).toContain('Cerro Santa Lucía');
    expect(screen.getByRole('button', { name: /Detener audioguía/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Detener audioguía/ }));
    expect(cancel).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'EN' }));
    await user.click(screen.getByRole('button', { name: /Play audio guide/ }));
    expect(speak.mock.calls[1][0].lang).toBe('en-US');

    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;
  });

  it('informa si el navegador no soporta la audioguía', async () => {
    const { user } = renderApp('/lugar/poi-santalucia', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: /Escuchar audioguía/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('no permite reproducir la audioguía');
  });
});
