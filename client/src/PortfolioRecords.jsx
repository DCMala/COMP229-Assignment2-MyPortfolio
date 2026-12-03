import { useSession } from "./session";
import Records from "./Records";
import { portfolioFields } from "./record-fields";

export default function PortfolioRecords({ projects = false }) {
  const { user } = useSession();
  const label = projects ? "Project" : "Qualification";
  return (
    <main>
      <h2>{projects ? "Projects" : "Education & Qualifications"}</h2>
      <Records key={user?.id ?? "guest"} collection={projects ? "projects" : "qualifications"} label={label} fields={portfolioFields}
        renderRecord={record => (
          <>
            <h3>{record.title}</h3>
            {projects && record.image && <img className="project-image" src={record.image.replace(/\.jpg$/, ".webp")} loading="lazy" decoding="async" width="300" height="220" alt={record.title} />}
            {record.description && <p className="record-description">{record.description}</p>}
            {record.completion && <p>Completion date: <time dateTime={record.completion.slice(0, 10)}>{record.completion.slice(0, 10)}</time></p>}
          </>
        )} />
    </main>
  );
}
