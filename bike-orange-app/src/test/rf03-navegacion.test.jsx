// RF-03 Navegación guiada en tiempo real
import { screen } from '@testing-library/react';
import { renderApp, goTo } from './utils';
import { buildNavigation, nearbyPoi, NEAR_METERS } from '../lib/routing';
import { createInitialState } from '../store/AppStore';
import { distanceMeters } from '../lib/geo';
import { BIKE_LANES } from '../data/mockData';

const data = createInitialState();
const pois = ['poi-armas', 'poi-moneda', 'poi-mercado'].map((id) => data.pois.find((p) => p.id === id));
const start = { lat: -33.4352, lng: -70.6423, name: 'Estación Parque Forestal' };

describe('RF-03 Navegación guiada en tiempo real', () => {
  it('genera instrucciones paso a paso por ciclovías, una por tramo, con dirección y distancia', () => {
    const { legs, track } = buildNavigation(start, pois);
    expect(legs).toHaveLength(pois.length);
    legs.forEach((l, i) => {
      expect(BIKE_LANES).toContain(l.via);
      expect(l.instruction).toMatch(/^Avanza hacia el (norte|nororiente|oriente|suroriente|sur|surponiente|poniente|norponiente) por /);
      expect(l.instruction).toContain(pois[i].name);
      expect(l.instruction).toMatch(/\(\d+\.\d km\)/);
    });
    // la traza termina en el último punto de interés
    expect(distanceMeters(track[track.length - 1], pois[2])).toBeLessThan(1);
  });

  it('si el usuario ya está en el primer lugar, indica que comience ahí (sin tramo de 0 km)', () => {
    const { legs } = buildNavigation({ lat: pois[0].lat, lng: pois[0].lng, name: 'Inicio' }, pois);
    expect(legs[0].instruction).toBe('Estás en Plaza de Armas: comienza aquí tu recorrido');
    expect(legs[1].instruction).toMatch(/^Avanza hacia el/);
  });

  it('entrega las instrucciones en inglés si el usuario lo prefiere', () => {
    const { legs } = buildNavigation(start, pois, 'en');
    expect(legs[0].instruction).toMatch(/^Head (north|south|east|west|northeast|northwest|southeast|southwest) on /);
  });

  it('detecta cuando el usuario se aproxima a un punto de interés (menos de 150 m)', () => {
    const moneda = pois[1];
    expect(nearbyPoi({ lat: moneda.lat + 0.0005, lng: moneda.lng }, pois)).toEqual(moneda); // ~55 m
    expect(nearbyPoi({ lat: moneda.lat + 0.01, lng: moneda.lng }, [moneda])).toBeNull(); // ~1,1 km
    expect(nearbyPoi({ lat: moneda.lat, lng: moneda.lng }, [moneda], [moneda.id])).toBeNull(); // ya notificado
    expect(NEAR_METERS).toBe(150);
  });

  it('en la app: inicia la navegación, avanza con el GPS, notifica cada punto de interés y finaliza la ruta', async () => {
    const { user } = renderApp('/ruta/rt-clasico', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: /Iniciar navegación/ }));

    // la ruta parte en la estación Plaza de Armas, que es el primer punto de interés
    expect(screen.getByTestId('instruction')).toHaveTextContent('Estás en Plaza de Armas: comienza aquí tu recorrido');
    expect(screen.getByTestId('user-position')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Avanzar/ }));
    expect(screen.getByTestId('instruction')).toHaveTextContent(/Avanza hacia el \S+ por (Ciclovía|Paseo).+Palacio de La Moneda/);
    expect(screen.getByTestId('route-path')).toBeInTheDocument();

    const notified = new Set();
    for (let i = 0; i < 300 && !screen.queryByRole('button', { name: 'Finalizar ruta' }); i++) {
      const alertBox = screen.queryByText(/Te acercas a/);
      if (alertBox) notified.add(alertBox.parentElement.querySelector('b').textContent);
      await user.click(screen.getByRole('button', { name: /Avanzar/ }));
    }
    const last = screen.queryByText(/Te acercas a/);
    if (last) notified.add(last.parentElement.querySelector('b').textContent);

    expect([...notified]).toEqual(['Plaza de Armas', 'Palacio de La Moneda', 'Mercado Central', 'Cerro Santa Lucía']);
    expect(screen.getByTestId('instruction')).toHaveTextContent('Has llegado');

    await user.click(screen.getByRole('button', { name: 'Finalizar ruta' }));
    expect(screen.getByText(/¡Ruta completada! Sumaste [\d.]+ km/)).toBeInTheDocument();

    // los km se suman al historial del usuario (6,5 km iniciales)
    await goTo(user, 'Logros');
    expect(parseFloat(screen.getByTestId('stat-km').textContent)).toBeGreaterThan(6.5);
  });
});
