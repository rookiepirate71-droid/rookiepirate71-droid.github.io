// PaletteSwitcher.tsx — one native button per palette; aria-pressed marks the active theme.
// Uses useTheme(); keyboard support is native (<button type="button">). No styling added here.

import { PALETTES } from "../palettes";
import { useTheme } from "../useTheme";

export function PaletteSwitcher() {
  const { theme, setTheme } = useTheme();

  return (
    <fieldset className="palette-switcher" role="group" aria-label="Color palette">
      {PALETTES.map((palette) => (
        <button
          key={palette.id}
          type="button"
          aria-pressed={theme === palette.id}
          onClick={() => setTheme(palette.id)}
        >
          {palette.name}
        </button>
      ))}
    </fieldset>
  );
}

export default PaletteSwitcher;
