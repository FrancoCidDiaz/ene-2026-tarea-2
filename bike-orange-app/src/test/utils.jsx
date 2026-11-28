import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { AppProvider, createInitialState } from '../store/AppStore';
import App from '../App';

// Renderiza la app completa con datos mock, opcionalmente con una sesión iniciada.
export function renderApp(path = '/', { userId = null, mutate } = {}) {
  const state = createInitialState();
  state.currentUserId = userId;
  if (mutate) mutate(state);
  const user = userEvent.setup();
  const utils = render(
    <AppProvider initialState={state} persist={false}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </AppProvider>,
  );
  return { user, ...utils };
}

export async function goTo(user, navLabel) {
  const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
  await user.click(within(nav).getByRole('link', { name: new RegExp(navLabel, 'i') }));
}

export async function loginAs(user, demoLabel) {
  await user.click(screen.getByRole('button', { name: demoLabel }));
}

export const futureDate = (days = 3) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};
