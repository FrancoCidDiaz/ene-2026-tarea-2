// RF-10 Asistencia y seguridad
import { screen, within, act } from '@testing-library/react';
import { renderApp, loginAs, goTo } from './utils';
import { setPosition } from '../store/position';

describe('RF-10 Asistencia y seguridad', () => {
  it('el botón SOS está disponible en todas las pantallas del usuario', async () => {
    const { user } = renderApp('/rutas', { userId: 'u-turista' });
    for (const tab of ['Discover', 'Book', 'Badges', 'Profile', 'Routes']) {
      await goTo(user, tab);
      expect(screen.getByRole('button', { name: 'Asistencia SOS' })).toBeInTheDocument();
    }
  });

  it('envía la ubicación del usuario al operador o a su contacto de emergencia', async () => {
    act(() => setPosition({ lat: -33.4404, lng: -70.6436 }));
    const { user } = renderApp('/rutas', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: 'Asistencia SOS' }));
    const dialog = screen.getByRole('dialog', { name: 'Asistencia y seguridad' });
    await user.click(within(dialog).getByRole('button', { name: 'Enviar alerta con mi ubicación' }));
    expect(within(dialog).getByRole('status')).toHaveTextContent('Alerta enviada a Central del operador con tu ubicación (-33.4404, -70.6436)');

    await user.click(within(dialog).getByRole('radio', { name: /Mi contacto de emergencia/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Enviar alerta con mi ubicación' }));
    expect(within(dialog).getByRole('status')).toHaveTextContent('Alerta enviada a +56 9 2222 2222');
  });

  it('permite reportar incidencias y el operador las recibe junto con las alertas', async () => {
    const { user } = renderApp('/rutas', { userId: 'u-ciudadano' });
    await user.click(screen.getByRole('button', { name: 'Asistencia SOS' }));
    const dialog = screen.getByRole('dialog');
    await user.click(within(dialog).getByRole('tab', { name: 'Reportar incidencia' }));
    await user.click(within(dialog).getByRole('button', { name: 'Enviar reporte' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Selecciona el tipo de incidencia.');

    await user.selectOptions(within(dialog).getByLabelText('Tipo de incidencia'), 'falla');
    await user.type(within(dialog).getByLabelText('Descripción de la incidencia'), 'Se cortó la cadena');
    await user.click(within(dialog).getByRole('button', { name: 'Enviar reporte' }));
    expect(within(dialog).getByRole('status')).toHaveTextContent('Incidencia reportada');

    await user.click(within(dialog).getByRole('tab', { name: 'Pedir ayuda' }));
    await user.click(within(dialog).getByRole('button', { name: 'Enviar alerta con mi ubicación' }));
    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }));

    // El operador recibe las alertas
    await goTo(user, 'Perfil');
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await loginAs(user, 'Operador');
    await user.click(await screen.findByRole('tab', { name: 'Alertas' }));
    const table = screen.getByRole('table');
    expect(table).toHaveTextContent('Falla mecánica: Se cortó la cadena');
    expect(table).toHaveTextContent('Enviada a Central del operador');
    expect(within(table).getAllByText('Diego Ciudadano')).toHaveLength(2);
  });
});
