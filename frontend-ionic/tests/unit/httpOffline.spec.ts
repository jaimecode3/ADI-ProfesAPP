import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';

import http from '@/services/http';

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', { value, configurable: true });
}

describe('http sin conexión (it. 28)', () => {
  beforeEach(() => setActivePinia(createPinia()));
  afterEach(() => setOnline(true));

  test('una mutación offline se rechaza sin llamar al backend (status 0)', async () => {
    setOnline(false);
    await expect(http.post('/profesores', { nombre: 'X' })).rejects.toMatchObject({
      status: 0,
      message: expect.stringContaining('Sin conexión'),
    });
  });
});
