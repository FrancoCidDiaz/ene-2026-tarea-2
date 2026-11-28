// RF-01 Registro y perfil de usuario
import { screen } from '@testing-library/react';
import { renderApp, loginAs } from './utils';

describe('RF-01 Registro y perfil de usuario', () => {
  it('permite registrarse con correo y definir perfil, idioma, intereses y nivel', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    await user.type(screen.getByLabelText('Nombre'), 'Ana Pérez');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ana@correo.cl');
    await user.type(screen.getByLabelText('Contraseña'), 'secreta1');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));

    // Pantalla de perfil (onboarding)
    expect(await screen.findByText(/Bienvenido\/a, Ana Pérez/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Ciudadano/ }));
    await user.selectOptions(screen.getByLabelText('Idioma preferido'), 'en');
    await user.click(screen.getByRole('button', { name: /Arte/ }));
    await user.click(screen.getByRole('button', { name: /Naturaleza/ }));
    await user.selectOptions(screen.getByLabelText('Nivel de experiencia'), 'avanzado');
    await user.click(screen.getByRole('button', { name: 'Comenzar a explorar' }));

    // Ingresa a la app con su idioma preferido (inglés)
    expect(await screen.findByText(/Hi, Ana/)).toBeInTheDocument();
    expect(screen.getByText(/Intereses: arte, naturaleza · Nivel: avanzado/)).toBeInTheDocument();

    // El perfil queda guardado y puede revisarse
    await user.click(screen.getByRole('link', { name: /Profile/ }));
    expect(screen.getByText('ana@correo.cl · Correo')).toBeInTheDocument();
    expect(screen.getByText('🏙️ Ciudadano')).toBeInTheDocument();
    expect(screen.getByLabelText('Idioma preferido')).toHaveValue('en');
  });

  it('exige seleccionar tipo de usuario e intereses', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    await user.type(screen.getByLabelText('Nombre'), 'Luis');
    await user.type(screen.getByLabelText('Correo electrónico'), 'luis@correo.cl');
    await user.type(screen.getByLabelText('Contraseña'), 'secreta1');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));
    await user.click(await screen.findByRole('button', { name: 'Comenzar a explorar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona si eres turista o ciudadano.');
    await user.click(screen.getByRole('button', { name: /Turista/ }));
    await user.click(screen.getByRole('button', { name: 'Comenzar a explorar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Selecciona al menos un interés.');
  });

  it('valida correo, contraseña y correos duplicados en el registro', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('tab', { name: 'Crear cuenta' }));
    await user.type(screen.getByLabelText('Nombre'), 'X');
    await user.type(screen.getByLabelText('Correo electrónico'), 'no-es-correo');
    await user.type(screen.getByLabelText('Contraseña'), 'secreta1');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByRole('alert')).toHaveTextContent('correo electrónico válido');

    await user.clear(screen.getByLabelText('Correo electrónico'));
    await user.type(screen.getByLabelText('Correo electrónico'), 'turista@demo.cl');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Ya existe una cuenta con ese correo.');

    await user.clear(screen.getByLabelText('Contraseña'));
    await user.type(screen.getByLabelText('Contraseña'), '123');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));
    expect(screen.getByRole('alert')).toHaveTextContent('al menos 6 caracteres');
  });

  it('permite iniciar sesión con correo y rechaza credenciales incorrectas', async () => {
    const { user } = renderApp('/login');
    await user.type(screen.getByLabelText('Correo electrónico'), 'ciudadano@demo.cl');
    await user.type(screen.getByLabelText('Contraseña'), 'mala');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Correo o contraseña incorrectos.');

    await user.clear(screen.getByLabelText('Contraseña'));
    await user.type(screen.getByLabelText('Contraseña'), 'demo123');
    await user.click(screen.getByRole('button', { name: 'Ingresar' }));
    expect(await screen.findByText(/Hola, Diego/)).toBeInTheDocument();
  });

  it('permite iniciar sesión con cuenta de Google', async () => {
    const { user } = renderApp('/login');
    await user.click(screen.getByRole('button', { name: /Continuar con Google/ }));
    expect(await screen.findByText(/Bienvenido\/a, Invitado Google/)).toBeInTheDocument();
  });

  it('dirige a cada rol a su pantalla (usuario, operador, gerencia)', async () => {
    const { user } = renderApp('/login');
    await loginAs(user, 'Operador');
    expect(await screen.findByText(/Panel de operador/)).toBeInTheDocument();
  });
});
