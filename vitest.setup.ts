import '@testing-library/jest-dom/vitest';

const memoryStore = new Map<string, string>();

const storageMock: Storage = {
  get length() {
    return memoryStore.size;
  },
  clear() {
    memoryStore.clear();
  },
  getItem(key: string) {
    return memoryStore.get(key) ?? null;
  },
  key(index: number) {
    return Array.from(memoryStore.keys())[index] ?? null;
  },
  removeItem(key: string) {
    memoryStore.delete(key);
  },
  setItem(key: string, value: string) {
    memoryStore.set(key, String(value));
  },
};

if (
  typeof window !== 'undefined' &&
  (!window.localStorage || typeof window.localStorage.setItem !== 'function')
) {
  Object.defineProperty(window, 'localStorage', {
    value: storageMock,
    configurable: true,
  });
}
