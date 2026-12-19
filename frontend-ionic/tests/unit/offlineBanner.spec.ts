import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, test, vi } from 'vitest';

import OfflineBanner from '@/components/OfflineBanner.vue';

function setOnline(value: boolean) {
  Object.defineProperty(window.navigator, 'onLine', { value, configurable: true });
}

describe('OfflineBanner (it. 28)', () => {
  afterEach(() => {
    setOnline(true);
    vi.restoreAllMocks();
  });

  test('sin conexión muestra la banda y al recuperarla desaparece sola', async () => {
    setOnline(false);
    const wrapper = mount(OfflineBanner);
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Sin conexión');

    setOnline(true);
    window.dispatchEvent(new Event('online'));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(false);
  });

  test('aunque onLine sea true, el evento app:offline de http la muestra y app:online la oculta', async () => {
    // Caso WebView de Android en emulador: onLine=true en modo avión.
    setOnline(true);
    const wrapper = mount(OfflineBanner);
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(false);

    window.dispatchEvent(new Event('app:offline'));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(true);

    window.dispatchEvent(new Event('app:online'));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(false);
  });

  test('con conexión no se muestra y aparece al perderla (offline)', async () => {
    setOnline(true);
    const wrapper = mount(OfflineBanner);
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(false);

    setOnline(false);
    window.dispatchEvent(new Event('offline'));
    await wrapper.vm.$nextTick();
    expect(wrapper.find('[data-testid="offline-banner"]').exists()).toBe(true);
  });
});
