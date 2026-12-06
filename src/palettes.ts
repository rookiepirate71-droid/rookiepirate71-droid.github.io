export type Palette = { id: string; name: string; vars: Record<string, string>; colors: string[] };

export const DEFAULT_THEME = "paper-terracotta";

export const PALETTES: Palette[] = [
  {
    id: "paper-terracotta",
    name: "Paper & Terracotta",
    vars: { "--bg": "#F4F1EA", "--ink": "#1A1A1A", "--accent": "#C2553A", "--surface": "#ECE7DD", "--muted": "#6B665D" },
    colors: ["#F4F1EA", "#1A1A1A", "#C2553A"],
  },
  {
    id: "one-bit",
    name: "1-bit Paper & Ink",
    vars: { "--bg": "#FBFAF7", "--ink": "#0B0B0B", "--accent": "#0B0B0B", "--surface": "#FBFAF7", "--muted": "#0B0B0B" },
    colors: ["#FBFAF7", "#0B0B0B"],
  },
  {
    id: "retro-4",
    name: "Retro 4-color",
    vars: { "--bg": "#F4ECD8", "--ink": "#1A1A1A", "--accent": "#E07A3F", "--surface": "#E9E0C8", "--muted": "#2B5D8A" },
    colors: ["#F4ECD8", "#1A1A1A", "#2B5D8A", "#E07A3F"],
  },
  {
    id: "cool-mono",
    name: "Cool mono + blue",
    vars: { "--bg": "#EEF0F2", "--ink": "#23262B", "--accent": "#3B6FD4", "--surface": "#E2E6EA", "--muted": "#5A6068" },
    colors: ["#EEF0F2", "#23262B", "#3B6FD4"],
  },
];
