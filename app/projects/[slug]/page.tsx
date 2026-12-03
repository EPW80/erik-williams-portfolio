import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { featuredProjects, getProject, projectHref, projects } from "../../../lib/projects";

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

  const artwork = featuredProjects.find((feature) => feature.slug === slug);
  const relatedProjects = projects.filter(({ slug: relatedSlug }) => project.related?.includes(relatedSlug));

  return (
    <main id="main-content" className="shell detail">
      <Link className="text-link mono back-link" href="/#projects"><span aria-hidden="true">←</span> Project index</Link>

      <div className="detail-heading">
        <p className="eyebrow mono"><span className="accent-dot" aria-hidden="true" /> {project.discipline}</p>
        <h1>{project.name}</h1>
        <p className="detail-summary">{project.summary}</p>
      </div>

      {artwork && <div className={`detail-art art-${artwork.position}`} aria-hidden="true" />}

      <div className="detail-content">
        <aside className="detail-meta" aria-label="Project information">
          <dl>
            <div><dt className="mono">Lifecycle</dt><dd>{project.phase}</dd></div>
            {project.paused && <div><dt className="mono">Reporting</dt><dd>Paused</dd></div>}
            {project.credit && <div><dt className="mono">Project credit</dt><dd>{project.credit}</dd></div>}
          </dl>
          <p className="snapshot mono">Notion snapshot · Dec 2, 2026</p>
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
