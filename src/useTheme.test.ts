// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_THEME, PALETTES } from "./palettes";
import { useTheme } from "./useTheme";

const STORAGE_KEY = "3dmin.theme";

interface LocalStorageMock {
  getItem: ReturnType<typeof vi.fn>;
  setItem: ReturnType<typeof vi.fn>;
  removeItem: ReturnType<typeof vi.fn>;
  clear: ReturnType<typeof vi.fn>;
  key: ReturnType<typeof vi.fn>;
  readonly length: number;
  store: Map<string, string>;
}

function createLocalStorageMock(initial?: Record<string, string>): LocalStorageMock {
  const store = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    store,
    getItem: vi.fn((key: string): string | null => (store.has(key) ? store.get(key) ?? null : null)),
    setItem: vi.fn((key: string, value: string): void => {
      store.set(key, String(value));
    }),
    removeItem: vi.fn((key: string): void => {
      store.delete(key);
    }),
    clear: vi.fn((): void => {
      store.clear();
    }),
    key: vi.fn((index: number): string | null => Array.from(store.keys())[index] ?? null),
    get length(): number {
      return store.size;
    },
  };
}

let mock: LocalStorageMock;

function paletteFor(id: string) {
  const palette = PALETTES.find((entry) => entry.id === id);
  if (!palette) throw new Error(`missing palette ${id}`);
  return palette;
}

function cssVar(name: string): string {
  return document.documentElement.style.getPropertyValue(name);
}

beforeEach(() => {
  mock = createLocalStorageMock();
  vi.stubGlobal("localStorage", mock);
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.cssText = "";
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-theme");
  document.documentElement.style.cssText = "";
});

describe("useTheme", () => {
  it("defaults to DEFAULT_THEME when nothing is saved", () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
    expect(mock.setItem).toHaveBeenCalledWith(STORAGE_KEY, DEFAULT_THEME);
  });

  it("applies the matching palette CSS vars to documentElement on mount", () => {
    const { result } = renderHook(() => useTheme());
    const palette = paletteFor(result.current.theme);

    expect(document.documentElement.dataset.theme).toBe(palette.id);
    for (const [name, value] of Object.entries(palette.vars)) {
      expect(cssVar(name)).toBe(value);
    }
  });

  it("restores a saved valid theme from localStorage", () => {
    mock = createLocalStorageMock({ [STORAGE_KEY]: "retro-4" });
    vi.stubGlobal("localStorage", mock);

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe("retro-4");
    expect(document.documentElement.dataset.theme).toBe("retro-4");
    const palette = paletteFor("retro-4");
    for (const [name, value] of Object.entries(palette.vars)) {
      expect(cssVar(name)).toBe(value);
    }
  });

  it("falls back to DEFAULT_THEME for an invalid saved id", () => {
    mock = createLocalStorageMock({ [STORAGE_KEY]: "not-a-real-theme" });
    vi.stubGlobal("localStorage", mock);

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
  });

  it("setTheme applies dataset.theme, palette vars, and persists", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("one-bit");
    });

    expect(result.current.theme).toBe("one-bit");
    expect(document.documentElement.dataset.theme).toBe("one-bit");
    const palette = paletteFor("one-bit");
    for (const [name, value] of Object.entries(palette.vars)) {
      expect(cssVar(name)).toBe(value);
    }
    expect(mock.setItem).toHaveBeenLastCalledWith(STORAGE_KEY, "one-bit");
    expect(mock.store.get(STORAGE_KEY)).toBe("one-bit");
  });

  it("setTheme with an unknown id falls back to DEFAULT_THEME", () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("nope");
    });

    expect(result.current.theme).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
    expect(mock.setItem).toHaveBeenLastCalledWith(STORAGE_KEY, DEFAULT_THEME);
  });

  it("swallows storage errors when reading", () => {
    mock = createLocalStorageMock();
    mock.getItem.mockImplementation(() => {
      throw new Error("denied");
    });
    vi.stubGlobal("localStorage", mock);

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);
  });

  it("swallows storage errors when writing", () => {
    mock.setItem.mockImplementation(() => {
      throw new Error("denied");
    });

    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.setTheme("cool-mono");
    });

    expect(result.current.theme).toBe("cool-mono");
    expect(document.documentElement.dataset.theme).toBe("cool-mono");
    expect(cssVar("--accent")).toBe(paletteFor("cool-mono").vars["--accent"]);
  });

  it("is safe when localStorage does not exist", () => {
    vi.stubGlobal("localStorage", undefined);

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_THEME);

    act(() => {
      result.current.setTheme("retro-4");
    });
    expect(result.current.theme).toBe("retro-4");
    expect(document.documentElement.dataset.theme).toBe("retro-4");
  });
});
