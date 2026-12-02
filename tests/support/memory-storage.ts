/**
 * An in-memory stand-in for `localStorage`, for DOM tests.
 *
 * Node's own built-in `localStorage` global (stable since Node 22) shadows happy-dom's in the
 * `dom` Vitest project, so the real one is unreachable there. Tests install this with
 * `vi.stubGlobal("localStorage", createMemoryStorage())` and undo it with `vi.unstubAllGlobals()`.
 *
 * `throwOnRead` / `throwOnWrite` reproduce the browsers where touching storage throws (storage
 * disabled, a sandboxed frame, a full quota) so a test can prove a feature degrades instead of
 * crashing.
 */
export type MemoryStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
  /** A copy of what is stored right now; handy for asserting that nothing was written. */
  snapshot(): Record<string, string>;
};

export type MemoryStorageOptions = {
  readonly throwOnRead?: boolean;
  readonly throwOnWrite?: boolean;
  readonly initial?: Readonly<Record<string, string>>;
};

export function createMemoryStorage(
  options: MemoryStorageOptions = {},
): MemoryStorage {
  let store: Record<string, string> = { ...options.initial };

  const denied = () =>
    new DOMException("Storage is not available", "SecurityError");

  return {
    getItem(key) {
      if (options.throwOnRead) throw denied();
      return key in store ? store[key] : null;
    },
    setItem(key, value) {
      if (options.throwOnWrite) throw denied();
      store = { ...store, [key]: String(value) };
    },
    removeItem(key) {
      if (options.throwOnWrite) throw denied();
      store = Object.fromEntries(
        Object.entries(store).filter(([stored]) => stored !== key),
      );
    },
    clear() {
      store = {};
    },
    snapshot() {
      return { ...store };
    },
  };
}
