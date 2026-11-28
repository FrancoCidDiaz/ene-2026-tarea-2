// RF-05 Reserva y arriendo de bicicletas
import { screen, within } from '@testing-library/react';
import { renderApp, futureDate } from './utils';

async function fillPayment(user, card = '4051885600446623', exp = '12/28', cvv = '123') {
  await user.type(screen.getByLabelText('Número de tarjeta'), card);
  await user.type(screen.getByLabelText('Expiración'), exp);
  await user.type(screen.getByLabelText('CVV'), cvv);
}

describe('RF-05 Reserva y arriendo de bicicletas', () => {
  it('muestra en el mapa y en la lista la disponibilidad de bicicletas por estación', () => {
    renderApp('/reservar', { userId: 'u-ciudadano' });
    expect(screen.getByRole('button', { name: 'Estación Parque Forestal: 7 bicicletas disponibles' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Estación Barrio Yungay: 0 bicicletas disponibles' })).toBeInTheDocument();
    expect(screen.getByTestId('avail-st-forestal')).toHaveTextContent('7/18 disponibles');
  });

  it('reserva una bicicleta para una fecha y hora, paga en línea y descuenta la disponibilidad', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-ciudadano' });
    // seleccionar la estación tocándola en el mapa
    await user.click(screen.getByRole('button', { name: 'Estación Parque Forestal: 7 bicicletas disponibles' }));
    expect(screen.getByLabelText('Estación de retiro')).toHaveValue('st-forestal');
    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), futureDate(2));
    await user.selectOptions(screen.getByLabelText('Horas de arriendo'), '3');
    expect(screen.getByTestId('total')).toHaveTextContent('$10.500');
    await fillPayment(user);
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));

    const confirm = screen.getByRole('region', { name: 'Reserva confirmada' });
    expect(within(confirm).getByTestId('reservation-code')).toHaveTextContent(/^R-\d{4}$/);
    expect(confirm).toHaveTextContent('Bicicleta por 3 h');
    expect(confirm).toHaveTextContent('**** 6623');
    expect(screen.getByTestId('avail-st-forestal')).toHaveTextContent('6/18 disponibles');
    expect(within(screen.getByTestId('my-reservations')).getAllByText('confirmada')).toHaveLength(1);
  });

  it('reserva un tour en uno de sus horarios y cobra el precio del tour', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-turista' });
    await user.click(screen.getByRole('tab', { name: /Tour/ }));
    await user.selectOptions(screen.getByLabelText('Estación de retiro'), 'st-armas');
    await user.selectOptions(screen.getByLabelText('Tour'), 'tour-1');
    await user.selectOptions(screen.getByLabelText('Horario'), '15:00');
    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), futureDate(5));
    expect(screen.getByTestId('total')).toHaveTextContent('$25.000');
    await fillPayment(user);
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));
    expect(screen.getByRole('region', { name: 'Reserva confirmada' })).toHaveTextContent('Tour guiado Santiago Clásico');
  });

  it('impide reservar en una estación sin bicicletas, con fecha pasada o con datos de pago inválidos', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-ciudadano' });
    await user.selectOptions(screen.getByLabelText('Estación de retiro'), 'st-yungay');
    await fillPayment(user);
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));
    expect(screen.getAllByRole('alert').at(-1)).toHaveTextContent('No hay bicicletas disponibles en esta estación.');

    await user.selectOptions(screen.getByLabelText('Estación de retiro'), 'st-armas');
    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), '2025-01-01');
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('La fecha y hora deben ser futuras.');

    await user.clear(screen.getByLabelText('Fecha'));
    await user.type(screen.getByLabelText('Fecha'), futureDate(1));
    await user.clear(screen.getByLabelText('Número de tarjeta'));
    await user.type(screen.getByLabelText('Número de tarjeta'), '1234');
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('16 dígitos');
  });

  it('permite cancelar una reserva y devuelve la bicicleta a la estación', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-ciudadano' });
    await user.selectOptions(screen.getByLabelText('Estación de retiro'), 'st-italia');
    await fillPayment(user);
    await user.click(screen.getByRole('button', { name: 'Pagar y reservar' }));
    expect(screen.getByTestId('avail-st-italia')).toHaveTextContent('3/15');
    await user.click(within(screen.getByTestId('my-reservations')).getByRole('button', { name: 'Cancelar' }));
    expect(screen.getByTestId('avail-st-italia')).toHaveTextContent('4/15');
    expect(within(screen.getByTestId('my-reservations')).getByText('cancelada')).toBeInTheDocument();
  });
});
