import type { CSSProperties, ReactElement } from "react";

/** Clearly-marked example request. Placeholder values only; no real secrets. */
const EXAMPLE_REQUEST = [
  "// Example request only — placeholder values; not a real endpoint or API key.",
  'const baseURL = "https://api.tensorline.example/v1"; // example base URL (.example TLD)',
  'const model = "Example-7B-Chat"; // example model',
  "",
  'const response = await fetch(baseURL + "/chat/completions", {',
  '  method: "POST",',
  "  headers: {",
  '    "Content-Type": "application/json",',
  '    Authorization: "Bearer <API key>", // API key placeholder — no real secrets',
  "  },",
  "  body: JSON.stringify({",
  "    model,",
  '    messages: [{ role: "user", content: "Hello!" }],',
  "  }),",
  "});",
].join("\n");

/** Frosted-glass panel styling (self-contained; no external CSS required). */
const glassStyle: CSSProperties = {
  borderRadius: "16px",
  border: "1px solid color-mix(in srgb, var(--ink, #1a1a1a) 14%, transparent)",
  background: "color-mix(in srgb, var(--surface, #ece7dd) 72%, transparent)",
  backdropFilter: "blur(12px) saturate(140%)",
  WebkitBackdropFilter: "blur(12px) saturate(140%)",
  padding: "1.25rem",
};

export function CodeSnippet(): ReactElement {
  return (
    <section id="api" aria-labelledby="api-title">
      <h2 id="api-title">API</h2>
      <div className="glass" style={glassStyle}>
        <p>
          Example request against a placeholder endpoint — nothing here is a real
          endpoint or secret.
        </p>
        <pre style={{ overflowX: "auto" }}>
          <code>{EXAMPLE_REQUEST}</code>
        </pre>
        <p className="note">
          OpenAI-compatible: use any OpenAI client; set baseURL to your endpoint
          and send your API key in the Authorization header. Example only.
        </p>
      </div>
    </section>
  );
}

export default CodeSnippet;
