import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects, projectSnapshotSrc } from "../../../lib/projects";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project ? { title: project.name, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const snapshotSrc = projectSnapshotSrc(project.slug);
  const relatedProjects = projects.filter(({ slug: relatedSlug }) => project.related?.includes(relatedSlug));

  return (
    <main id="main-content" className="shell detail">
      <Link className="text-link mono back-link" href="/#projects"><span aria-hidden="true">←</span> Project index</Link>

      <div className="detail-heading">
        <p className="eyebrow mono"><span className="accent-dot" aria-hidden="true" /> {project.discipline}</p>
        <h1>{project.name}</h1>
        <p className="detail-summary">{project.summary}</p>
      </div>

      <figure className="detail-snapshot">
        <a className="detail-snapshot-link" href={snapshotSrc}>
          <Image className="detail-art" src={snapshotSrc} alt={project.snapshotAlt} width={1280} height={853} unoptimized />
          <span className="detail-snapshot-action mono">View full size <span aria-hidden="true">↗</span></span>
        </a>
        <figcaption className="mono muted">Concept illustration</figcaption>
      </figure>

      <div className="detail-content">
        <aside className="detail-meta" aria-label="Project information">
          <dl>
            <div><dt className="mono">Lifecycle</dt><dd>{project.phase}</dd></div>
            {project.paused && <div><dt className="mono">Reporting</dt><dd>Paused</dd></div>}
            {project.credit && <div><dt className="mono">Project credit</dt><dd>{project.credit}</dd></div>}
          </dl>
        </aside>
        <div className="detail-body">
          <section>
            <h2>The project</h2>
            <p>{project.story}</p>
          </section>
          <section>
            <h2>Next step</h2>
            <p>{project.focus}</p>
          </section>
          {relatedProjects.length > 0 && (
            <section>
              <h2>Related projects</h2>
              <ul className="related-list">
                {relatedProjects.map((related) => (
                  <li key={related.slug}><Link className="text-link" href={projectHref(related.slug)} prefetch={false}>{related.name} <span aria-hidden="true">↗</span></Link></li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
