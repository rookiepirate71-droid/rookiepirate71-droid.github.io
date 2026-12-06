// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

const MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

type ChangeListener = (event: MediaQueryListEvent) => void;

interface MatchMediaStub {
  matchMediaFn: ReturnType<typeof vi.fn>;
  setMatches(next: boolean): void;
  listenerCount(): number;
  mql: MediaQueryList;
}

function createMatchMediaStub(initialMatches: boolean): MatchMediaStub {
  const listeners = new Set<ChangeListener>();
  const inner = {
    matches: initialMatches,
    media: MEDIA_QUERY,
    onchange: null,
    addEventListener: vi.fn((type: string, listener: ChangeListener) => {
      if (type === "change") listeners.add(listener);
    }),
    removeEventListener: vi.fn((type: string, listener: ChangeListener) => {
      if (type === "change") listeners.delete(listener);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  };
  const mql = inner as unknown as MediaQueryList;
  const matchMediaFn = vi.fn((_query: string) => mql);

  return {
    matchMediaFn,
    mql,
    setMatches(next: boolean) {
      inner.matches = next;
      const event = { matches: next, media: MEDIA_QUERY } as MediaQueryListEvent;
      for (const listener of [...listeners]) listener(event);
    },
    listenerCount() {
      return listeners.size;
    },
  };
}

let originalMatchMedia: typeof window.matchMedia;

beforeEach(() => {
  originalMatchMedia = window.matchMedia;
});

afterEach(() => {
  window.matchMedia = originalMatchMedia;
  vi.restoreAllMocks();
});

function installMatchMedia(stub: MatchMediaStub): void {
  window.matchMedia = stub.matchMediaFn as unknown as typeof window.matchMedia;
}

describe("usePrefersReducedMotion", () => {
  it("reads matchMedia('(prefers-reduced-motion: reduce)').matches initially", () => {
    const stub = createMatchMediaStub(true);
    installMatchMedia(stub);

    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(result.current).toBe(true);
    expect(stub.matchMediaFn).toHaveBeenCalledWith(MEDIA_QUERY);
  });

  it("returns false when prefers-reduced-motion does not match", () => {
    const stub = createMatchMediaStub(false);
    installMatchMedia(stub);

    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(result.current).toBe(false);
  });

  it("subscribes to 'change' events and updates", () => {
    const stub = createMatchMediaStub(false);
    installMatchMedia(stub);

    const { result } = renderHook(() => usePrefersReducedMotion());
    expect(result.current).toBe(false);
    expect(stub.mql.addEventListener).toHaveBeenCalledWith("change", expect.any(Function));
    expect(stub.listenerCount()).toBe(1);

    act(() => {
      stub.setMatches(true);
    });
    expect(result.current).toBe(true);

    act(() => {
      stub.setMatches(false);
    });
    expect(result.current).toBe(false);
  });

  it("cleans up the subscription on unmount", () => {
    const stub = createMatchMediaStub(true);
    installMatchMedia(stub);

    const { unmount } = renderHook(() => usePrefersReducedMotion());
    expect(stub.listenerCount()).toBe(1);

    unmount();

    expect(stub.mql.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
    expect(stub.listenerCount()).toBe(0);
    // No errors when emitting after unmount.
    stub.setMatches(false);
  });

  it("returns false when matchMedia is undefined", () => {
    window.matchMedia = undefined as unknown as typeof window.matchMedia;

    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(result.current).toBe(false);
  });

  it("returns false when matchMedia is not a function", () => {
    window.matchMedia = null as unknown as typeof window.matchMedia;

    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(result.current).toBe(false);
  });
});
