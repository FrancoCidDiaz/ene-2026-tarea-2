// RF-06 Descubrimiento de lugares nuevos
import { screen, within } from '@testing-library/react';
import { renderApp } from './utils';
import { discoverPlaces, discoverRoutes } from '../lib/routing';
import { createInitialState } from '../store/AppStore';

const data = createInitialState();

describe('RF-06 Descubrimiento de lugares nuevos', () => {
  it('recomienda solo lugares no visitados, priorizando los lugares ocultos', () => {
    const visited = ['poi-armas', 'poi-moneda', 'poi-santalucia'];
    const recs = discoverPlaces({ pois: data.pois, visited, interests: ['arte'] }, 6);
    recs.forEach((p) => expect(visited).not.toContain(p.id));
    // los primeros resultados son lugares "ocultos"
    expect(recs[0].hidden).toBe(true);
    expect(recs[0].category).toBe('arte'); // oculto + coincide con interés
  });

  it('se actualiza con el historial: un lugar visitado deja de recomendarse', () => {
    const before = discoverPlaces({ pois: data.pois, visited: [], interests: ['arte'] }, 20).map((p) => p.id);
    const after = discoverPlaces({ pois: data.pois, visited: ['poi-sanmiguel'], interests: ['arte'] }, 20).map((p) => p.id);
    expect(before).toContain('poi-sanmiguel');
    expect(after).not.toContain('poi-sanmiguel');
  });

  it('recomienda rutas cuyos lugares el usuario aún no conoce', () => {
    const routes = discoverRoutes({ routes: data.routes, visited: ['poi-armas', 'poi-moneda', 'poi-santalucia'] }).map((r) => r.id);
    expect(routes).not.toContain('rt-clasico');
    expect(routes).not.toContain('rt-verde');
    expect(routes).toEqual(expect.arrayContaining(['rt-arte', 'rt-oculto', 'rt-sabores']));
  });

  it('el ciudadano ve "Descubre tu ciudad" en el inicio; el turista no', () => {
    const c = renderApp('/rutas', { userId: 'u-ciudadano' });
    expect(screen.getByRole('region', { name: 'Descubre tu ciudad' })).toBeInTheDocument();
    c.unmount();
    renderApp('/rutas', { userId: 'u-turista' });
    expect(screen.queryByRole('region', { name: 'Descubre tu ciudad' })).not.toBeInTheDocument();
  });

  it('la pantalla Descubre lista lugares y rutas nuevas para el ciudadano', () => {
    renderApp('/descubre', { userId: 'u-ciudadano' });
    const places = within(screen.getByTestId('discover-places')).getAllByRole('link').map((l) => l.getAttribute('aria-label'));
    expect(places.length).toBeGreaterThan(0);
    ['Plaza de Armas', 'Palacio de La Moneda', 'Cerro Santa Lucía'].forEach((n) => expect(places).not.toContain(n));
    expect(screen.getByText(/Has visitado 3 de 13 lugares/)).toBeInTheDocument();
    const routes = within(screen.getByTestId('discover-routes')).getAllByRole('article').map((a) => a.getAttribute('aria-label'));
    expect(routes).toContain('Santiago Oculto');
    expect(routes).not.toContain('Santiago Clásico');
  });
});
