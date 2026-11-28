// RF-08 Valoración de experiencias (rutas, tours y puntos de interés)
import { screen, within } from '@testing-library/react';
import { renderApp } from './utils';

describe('RF-08 Valoración de experiencias', () => {
  it('permite calificar de 1 a 5 estrellas y comentar un punto de interés; actualiza el promedio', async () => {
    const { user } = renderApp('/lugar/poi-armas', { userId: 'u-turista' });
    expect(screen.getByTestId('avg-poi-armas')).toHaveTextContent('3 ★ (1)');

    await user.click(screen.getByRole('button', { name: 'Publicar opinión' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona una calificación de 1 a 5 estrellas.');

    await user.click(screen.getByRole('radio', { name: '5 estrellas' }));
    await user.type(screen.getByLabelText('Comentario'), 'Hermosa plaza y muy buena audioguía');
    await user.click(screen.getByRole('button', { name: 'Publicar opinión' }));

    expect(screen.getByRole('status')).toHaveTextContent('Tu opinión fue publicada');
    expect(screen.getByText('Hermosa plaza y muy buena audioguía')).toBeInTheDocument();
    expect(screen.getByTestId('avg-poi-armas')).toHaveTextContent('4 ★ (2)');
  });

  it('permite calificar una ruta', async () => {
    const { user } = renderApp('/ruta/rt-arte', { userId: 'u-ciudadano' });
    const section = screen.getByRole('region', { name: 'Califica esta ruta' });
    expect(within(section).getByTestId('avg-rt-arte')).toHaveTextContent('4 ★ (1)');
    await user.click(within(section).getByRole('radio', { name: '2 estrellas' }));
    await user.click(within(section).getByRole('button', { name: 'Publicar opinión' }));
    expect(within(section).getByTestId('avg-rt-arte')).toHaveTextContent('3 ★ (2)');
    expect(within(section).getByText('Diego Ciudadano')).toBeInTheDocument();
  });

  it('permite calificar un tour realizado desde "Mis reservas"', async () => {
    const { user } = renderApp('/reservar', { userId: 'u-ciudadano' });
    // Diego tiene completado el tour Santiago Verde (R-1004)
    await user.click(screen.getAllByRole('button', { name: /Calificar tour/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Calificar tour' });
    await user.click(within(dialog).getByRole('radio', { name: '4 estrellas' }));
    await user.type(within(dialog).getByLabelText('Comentario'), 'Buen guía');
    await user.click(within(dialog).getByRole('button', { name: 'Publicar opinión' }));
    expect(within(dialog).getByText('Buen guía')).toBeInTheDocument();
  });

  it('las calificaciones se muestran en las tarjetas de rutas', () => {
    renderApp('/rutas', { userId: 'u-turista' });
    const card = screen.getByRole('article', { name: 'Santiago Clásico' });
    expect(card).toHaveTextContent('★ 5 (1)');
  });
});
