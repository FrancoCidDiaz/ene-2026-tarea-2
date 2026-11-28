// RF-07 Gamificación
import { screen, act } from '@testing-library/react';
import { renderApp, goTo } from './utils';
import { computeStats, co2Saved } from '../lib/gamification';
import { createInitialState } from '../store/AppStore';
import { setPosition } from '../store/position';

const data = createInitialState();

describe('RF-07 Gamificación', () => {
  it('calcula puntos, km, CO2 evitado, insignias y progreso de desafíos', () => {
    const user = { checkins: ['poi-yungay', 'poi-quintanormal', 'poi-sanmiguel'].map((poiId) => ({ poiId })), km: 21, completedRoutes: ['rt-oculto'] };
    const s = computeStats(user, data.pois);
    expect(s.km).toBe(21);
    expect(s.co2).toBe(2.52); // 21 km * 0,12 kg
    expect(s.checkins).toBe(3);
    const done = s.badges.map((b) => b.id);
    expect(done).toEqual(expect.arrayContaining(['ch-first', 'ch-3checkins', 'ch-hidden', 'ch-20km']));
    expect(done).not.toContain('ch-nature'); // solo 1 lugar de naturaleza
    // 3 check-ins * 10 + 21 km * 2 + insignias (50 + 30 + 40 + 60)
    expect(s.points).toBe(30 + 42 + 180);
    expect(co2Saved(10)).toBe(1.2);
  });

  it('el check-in exige estar a menos de 150 m del lugar y suma puntos', async () => {
    const { user } = renderApp('/lugar/poi-bellasartes', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: /Hacer check-in/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('menos de 150 m');

    act(() => setPosition({ lat: -33.4345, lng: -70.6434 })); // frente al museo
    await user.click(screen.getByRole('button', { name: /Hacer check-in/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Check-in realizado en Museo Nacional de Bellas Artes. +10 puntos');
    expect(screen.getByRole('button', { name: /Check-in realizado/ })).toBeDisabled();

    await goTo(user, 'Logros');
    expect(screen.getByTestId('stat-checkins')).toHaveTextContent('3');
    // 3 check-ins (30) + 6,5 km (13) + insignia Explorador (30)
    expect(screen.getByTestId('stat-points')).toHaveTextContent('73');
    expect(screen.getByLabelText('Explorador (obtenida)')).toBeInTheDocument();
    expect(screen.getByText(/Museo Nacional de Bellas Artes/)).toBeInTheDocument();
  });

  it('muestra los km recorridos y el CO2 evitado del usuario', () => {
    renderApp('/logros', { userId: 'u-turista' });
    expect(screen.getByTestId('stat-km')).toHaveTextContent('4.2');
    expect(screen.getByTestId('stat-co2')).toHaveTextContent('0.5');
    expect(screen.getByLabelText('Primer pedaleo (obtenida)')).toBeInTheDocument();
    expect(screen.getByLabelText('Descubridor (bloqueada)')).toBeInTheDocument();
  });

  it('no permite repetir el check-in en el mismo lugar', async () => {
    act(() => setPosition({ lat: -33.4378, lng: -70.6505 }));
    const { user } = renderApp('/lugar/poi-armas', { userId: 'u-ciudadano', mutate: (s) => { s.users.find((u) => u.id === 'u-ciudadano').checkins = []; } });
    await user.click(screen.getByRole('button', { name: /Hacer check-in/ }));
    expect(screen.getByRole('button', { name: /Check-in realizado/ })).toBeDisabled();
  });
});
