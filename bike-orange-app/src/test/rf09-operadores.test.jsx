// RF-09 Gestión de operadores turísticos
import { screen, within } from '@testing-library/react';
import { renderApp, loginAs } from './utils';

describe('RF-09 Gestión de operadores turísticos', () => {
  it('el operador ve solo su propio catálogo de rutas', () => {
    renderApp('/operador', { userId: 'u-operador' });
    expect(screen.getByRole('heading', { name: 'Santiago Pedalea' })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Arte y Bohemia')).toBeInTheDocument();
    expect(within(table).getByText('Sabores del Sur')).toBeInTheDocument();
    expect(within(table).queryByText('Santiago Clásico')).not.toBeInTheDocument();
  });

  it('crea una ruta nueva que queda disponible para los usuarios de la app', async () => {
    const { user } = renderApp('/operador', { userId: 'u-operador' });
    await user.click(screen.getByRole('button', { name: '+ Nueva ruta' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Nombre de la ruta'), 'Ruta Forestal Express');
    await user.type(within(dialog).getByLabelText('Descripción'), 'Museos y Lastarria en una hora.');
    await user.selectOptions(within(dialog).getByLabelText('Estación de inicio'), 'st-forestal');

    // validación: mínimo 2 puntos de interés
    await user.click(within(dialog).getByRole('button', { name: /Museo Nacional de Bellas Artes/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('al menos 2 puntos de interés');

    await user.click(within(dialog).getByRole('button', { name: /Barrio Lastarria/ }));
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    expect(screen.getByRole('status')).toHaveTextContent('"Ruta Forestal Express" guardado y publicado en la app.');
    expect(within(screen.getByRole('table')).getByText('Ruta Forestal Express')).toBeInTheDocument();

    // el turista ve la nueva ruta con la marca del operador
    await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));
    await loginAs(user, 'Turista');
    await user.selectOptions(await screen.findByLabelText('Tiempo disponible'), '240');
    const card = screen.getByRole('article', { name: 'Ruta Forestal Express' });
    expect(card).toHaveTextContent('Santiago Pedalea');
    expect(card).toHaveTextContent('Museo Nacional de Bellas Artes');
  });

  it('administra puntos de interés con contenido en dos idiomas', async () => {
    const { user } = renderApp('/operador', { userId: 'u-operador' });
    await user.click(screen.getByRole('tab', { name: 'Puntos de interés' }));
    await user.click(screen.getByRole('button', { name: '+ Nuevo lugar' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Nombre del lugar'), 'Galería Cima');
    await user.selectOptions(within(dialog).getByLabelText('Categoría'), 'arte');
    await user.type(within(dialog).getByLabelText('Descripción en español'), 'Galería de arte contemporáneo.');
    await user.type(within(dialog).getByLabelText('Descripción en inglés'), 'Contemporary art gallery.');
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    const row = within(screen.getByRole('table')).getByText('Galería Cima').closest('tr');
    expect(row).toHaveTextContent('Arte');
    expect(row).toHaveTextContent('ES / EN');

    await user.click(within(row).getByRole('button', { name: 'Eliminar Galería Cima' }));
    expect(within(screen.getByRole('table')).queryByText('Galería Cima')).not.toBeInTheDocument();
  });

  it('edita horarios y precios de sus tours', async () => {
    const { user } = renderApp('/operador', { userId: 'u-operador' });
    await user.click(screen.getByRole('tab', { name: 'Tours y horarios' }));
    await user.click(screen.getByRole('button', { name: 'Editar Tour Arte y Bohemia al atardecer' }));
    const dialog = screen.getByRole('dialog');
    const sched = within(dialog).getByLabelText(/Horarios/);
    await user.clear(sched);
    await user.type(sched, '17:00, 19:30');
    const price = within(dialog).getByLabelText('Precio (CLP)');
    await user.clear(price);
    await user.type(price, '32000');
    await user.click(within(dialog).getByRole('button', { name: 'Guardar' }));
    const row = within(screen.getByRole('table')).getByText('Tour Arte y Bohemia al atardecer').closest('tr');
    expect(row).toHaveTextContent('17:00, 19:30');
    expect(row).toHaveTextContent('$32.000');
  });

  it('personaliza su marca (nombre, logo y color)', async () => {
    const { user } = renderApp('/operador', { userId: 'u-operador' });
    await user.click(screen.getByRole('tab', { name: 'Marca' }));
    const name = screen.getByLabelText('Nombre comercial');
    await user.clear(name);
    await user.type(name, 'Pedalea Santiago Premium');
    await user.click(screen.getByRole('button', { name: 'Guardar marca' }));
    expect(screen.getByRole('heading', { name: 'Pedalea Santiago Premium' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Marca actualizada');
  });
});
