import { useEffect, useState } from "react";

const MEDIA_QUERY = "(prefers-reduced-motion: reduce)";

function getMatchMedia(): typeof window.matchMedia | undefined {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return undefined;
  }
  return window.matchMedia;
}

function readReducedMotion(): boolean {
  const matchMedia = getMatchMedia();
  if (!matchMedia) return false;
  try {
    return matchMedia(MEDIA_QUERY).matches;
  } catch {
    return false;
  }
}

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(readReducedMotion);

  useEffect(() => {
    const matchMedia = getMatchMedia();
    if (!matchMedia) return;

    let mediaQueryList: MediaQueryList;
    try {
      mediaQueryList = matchMedia(MEDIA_QUERY);
    } catch {
      return;
    }

    const onChange = (event: MediaQueryListEvent): void => {
      setReduced(event.matches);
    };

    // Sync in case the value changed between render and subscription.
    setReduced(mediaQueryList.matches);

    if (typeof mediaQueryList.addEventListener === "function") {
      mediaQueryList.addEventListener("change", onChange);
      return () => {
        mediaQueryList.removeEventListener("change", onChange);
      };
    }

    return undefined;
  }, []);

  return reduced;
}
