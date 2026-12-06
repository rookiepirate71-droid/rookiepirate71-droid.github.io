import { ProjectCard } from "./ProjectCard";

// Placeholder projects only — replace with real work. No invented clients or results.
const PLACEHOLDER_PROJECTS = [
  {
    title: "Project one",
    role: "Studio",
    year: "Year",
    summary: "Placeholder — replace with a real project.",
  },
  {
    title: "Project two",
    role: "Studio",
    year: "Year",
    summary: "Placeholder — replace with a real project.",
  },
  {
    title: "Project three",
    role: "Studio",
    year: "Year",
    summary: "Placeholder — replace with a real project.",
  },
] as const;

export function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <h2 id="work-title">Work</h2>
      <div className="grid">
        {PLACEHOLDER_PROJECTS.map((project) => (
          <ProjectCard key={project.title} {...project} />
        ))}
      </div>
    </section>
  );
}
