import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock ResizeObserver for Recharts components inside jsdom
class ResizeObserverMock {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = ResizeObserverMock;

// Default fetch mock so CyberSafeProvider's initial progress load doesn't fail silently in unrelated page tests
if (!globalThis.fetch) {
  globalThis.fetch = vi.fn();
}
