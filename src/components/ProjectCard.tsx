export interface ProjectCardProps {
  title: string;
  role: string;
  year: string;
  summary: string;
}

export function ProjectCard({ title, role, year, summary }: ProjectCardProps) {
  return (
    <article className="card">
      <h3>{title}</h3>
      <p>
        {role} · {year}
      </p>
      <p>{summary}</p>
    </article>
  );
}
