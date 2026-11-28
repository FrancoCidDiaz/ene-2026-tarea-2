// RF-02 Generación de rutas personalizadas
import { screen, within } from '@testing-library/react';
import { renderApp } from './utils';
import { suggestRoutes } from '../lib/routing';
import { createInitialState } from '../store/AppStore';

const data = createInitialState();
const plaza = { lat: -33.4378, lng: -70.6504 };

describe('RF-02 Generación de rutas personalizadas', () => {
  it('todas las rutas sugeridas respetan el tiempo disponible e incluyen distancia, duración, dificultad y lugares', () => {
    for (const minutes of [60, 90, 120, 180, 240]) {
      const routes = suggestRoutes({ profile: { type: 'turista', interests: ['historia'], level: 'principiante' }, minutes, start: plaza, routes: data.routes, pois: data.pois });
      routes.forEach((r) => {
        expect(r.minutes).toBeLessThanOrEqual(minutes);
        expect(r.km).toBeGreaterThan(0);
        expect(['Baja', 'Media', 'Alta']).toContain(r.difficulty);
        expect(r.pois.length).toBeGreaterThanOrEqual(2);
      });
    }
  });

  it('prioriza las rutas que coinciden con los intereses del usuario', () => {
    const history = suggestRoutes({ profile: { type: 'turista', interests: ['historia', 'gastronomia'], level: 'intermedio' }, minutes: 240, start: plaza, routes: data.routes, pois: data.pois });
    const art = suggestRoutes({ profile: { type: 'turista', interests: ['arte', 'nocturna'], level: 'intermedio' }, minutes: 240, start: plaza, routes: data.routes, pois: data.pois });
    const firstCatalog = (list) => list.find((r) => !r.generated);
    expect(firstCatalog(history).id).toBe('rt-clasico');
    expect(firstCatalog(art).id).toBe('rt-arte');
  });

  it('genera una "Ruta a tu medida" con lugares de sus intereses según su perfil', () => {
    const turista = suggestRoutes({ profile: { type: 'turista', interests: ['historia', 'gastronomia'], level: 'principiante' }, minutes: 180, start: plaza, routes: data.routes, pois: data.pois });
    const custom = turista.find((r) => r.generated);
    expect(custom).toBeTruthy();
    custom.pois.forEach((p) => {
      expect(['historia', 'gastronomia']).toContain(p.category);
      expect(p.hidden).toBe(false); // el turista ve "lo típico"
    });

    const visited = ['poi-armas', 'poi-moneda'];
    const ciudadano = suggestRoutes({ profile: { type: 'ciudadano', interests: ['historia', 'gastronomia'], level: 'avanzado' }, minutes: 240, start: plaza, routes: data.routes, pois: data.pois, visited });
    ciudadano.find((r) => r.generated).pois.forEach((p) => expect(visited).not.toContain(p.id));
  });

  it('respeta el nivel de experiencia (un principiante no recibe rutas de dificultad alta)', () => {
    const routes = suggestRoutes({ profile: { type: 'turista', interests: ['gastronomia', 'arte'], level: 'principiante' }, minutes: 240, start: plaza, routes: data.routes, pois: data.pois });
    routes.forEach((r) => expect(r.difficulty).not.toBe('Alta'));
  });

  it('la pantalla muestra las rutas con sus métricas y se recalcula al cambiar tiempo y punto de partida', async () => {
    const { user } = renderApp('/rutas', { userId: 'u-turista' });
    const list = screen.getByTestId('route-list');
    const cards = within(list).getAllByRole('article');
    expect(cards.length).toBeGreaterThan(0);
    cards.forEach((c) => {
      expect(within(c).getByTestId('metric-km')).toHaveTextContent(/\d+(\.\d)? km/);
      expect(within(c).getByTestId('metric-min')).toHaveTextContent(/\d+ min/);
      expect(within(c).getByTestId('metric-diff')).toHaveTextContent(/Baja|Media|Alta/);
    });

    await user.selectOptions(screen.getByLabelText('Tiempo disponible'), '60');
    within(screen.getByTestId('route-list')).queryAllByTestId('metric-min').forEach((m) => {
      expect(parseInt(m.textContent.replace(/\D+/g, ''), 10)).toBeLessThanOrEqual(60);
    });

    await user.selectOptions(screen.getByLabelText('Tiempo disponible'), '240');
    const before = within(screen.getByRole('article', { name: 'Santiago Clásico' })).getByTestId('metric-km').textContent;
    await user.selectOptions(screen.getByLabelText('Punto de partida'), 'st-italia');
    const after = within(screen.getByRole('article', { name: 'Santiago Clásico' })).getByTestId('metric-km').textContent;
    expect(after).not.toBe(before);
  });
});
