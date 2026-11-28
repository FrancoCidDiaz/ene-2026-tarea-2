import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import { resetPosition } from '../store/position';

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetPosition();
});
