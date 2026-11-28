// RF-11 Reportes y estadísticas
import { screen, within } from '@testing-library/react';
import { renderApp, loginAs, goTo, futureDate } from './utils';
import { buildReports } from '../lib/reports';
import { createInitialState } from '../store/AppStore';

const data = createInitialState();

describe('RF-11 Reportes y estadísticas', () => {
  it('calcula reservas, ingresos por operador, rutas más recorridas, satisfacción y uso de flota', () => {
    const r = buildReports(data, { from: '2026-11-01', to: '2026-12-31' });
    expect(r.reservationsCount).toBe(8);
    expect(r.totalRevenue).toBe(178500);
    expect(r.revenueByOperator.map((o) => [o.id, o.gross])).toEqual([['op-bo', 92500], ['op-sp', 56000], ['op-cv', 30000]]);
    expect(r.revenueByOperator.find((o) => o.id === 'op-sp').commission).toBe(6720); // 12 %
    expect(r.topRoutes[0]).toMatchObject({ id: 'rt-clasico', count: 3 });
    expect(r.avgRating).toBe(4.5); // (5+4+4+5)/4, excluye la opinión de octubre
    expect(r.fleetUsage).toBe(57); // 51 de 90 bicicletas en uso
    expect(r.fleet.find((s) => s.id === 'st-yungay').usage).toBe(100);
  });

  it('el panel de gerencia muestra los indicadores y permite filtrar por período', async () => {
    const { user } = renderApp('/gerencia', { userId: 'u-admin' });
    expect(screen.getByTestId('kpi-reservas')).toHaveTextContent('8');
    expect(screen.getByTestId('kpi-ingresos')).toHaveTextContent('$178.500');
    expect(screen.getByTestId('kpi-satisfaccion')).toHaveTextContent('4.5 ★');
    expect(screen.getByTestId('kpi-flota')).toHaveTextContent('57%');

    const top = screen.getByRole('region', { name: 'Rutas más recorridas (reservas)' });
    expect(within(top).getAllByRole('listitem')[0]).toHaveTextContent('Santiago Clásico');

    const desde = screen.getByLabelText('Desde');
    await user.clear(desde);
    await user.type(desde, '2026-11-15');
    expect(screen.getByTestId('kpi-reservas')).toHaveTextContent('3');
    expect(screen.getByTestId('kpi-ingresos')).toHaveTextContent('$63.500');
  });

  it('ofrece vista de tabla para cada gráfico', async () => {
    const { user } = renderApp('/gerencia', { userId: 'u-admin' });
    const chart = screen.getByRole('region', { name: 'Ingresos por operador' });
    await user.click(within(chart).getByRole('button', { name: 'Ver tabla' }));
    const rows = within(within(chart).getByRole('table')).getAllByRole('row');
    expect(rows[0]).toHaveTextContent('Bike Orange Tour$92.500');
  });

  it('una nueva reserva hecha por un usuario se refleja en los reportes', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-ciudadano' });
    await user.selectOptions(screen.getByLabelText('Estación de retiro'), 'st-baquedano');
    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), futureDate(2));
    await user.type(screen.getByLabelText('Número de tarjeta'), '4051885600446623');
    await user.type(screen.getByLabelText('Expiración'), '12/28');
    await user.type(screen.getByLabelText('CVV'), '123');
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));

    await goTo(user, 'Perfil');
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await loginAs(user, 'Gerencia');
    const hasta = await screen.findByLabelText('Hasta');
    await user.clear(hasta);
    await user.type(hasta, '2030-12-31');
    expect(screen.getByTestId('kpi-reservas')).toHaveTextContent('9');
    expect(screen.getByTestId('kpi-ingresos')).toHaveTextContent('$185.500'); // + 2 h de bicicleta
  });
});
