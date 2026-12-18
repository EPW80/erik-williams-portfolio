import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projectHref, projects, projectSnapshotSrc } from "../../../lib/projects";
import { ProjectActionLink } from "../../project-action-link";
import { ProjectIllustration } from "../../project-illustration";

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

  const relatedProjects = projects.filter(({ slug: relatedSlug }) => project.related?.includes(relatedSlug));

  return (
    <main id="main-content" className="shell detail">
      <Link className="text-link mono back-link" href="/#projects"><span aria-hidden="true">←</span> Project index</Link>

      <div className="detail-heading">
        <p className="eyebrow mono"><span className="accent-dot" aria-hidden="true" /> {project.discipline}</p>
        <h1>{project.name}</h1>
        <p className="detail-summary">{project.summary}</p>
      </div>

      {project.introVideo ? (
        <figure className="detail-snapshot detail-video">
          <video
            controls
            playsInline
            preload="metadata"
            width={1200}
            height={1200}
            poster={projectSnapshotSrc(project.slug)}
            aria-labelledby="project-intro-caption"
          >
            <source src={project.introVideo} type="video/mp4" />
            <a className="text-link" href={project.introVideo}>Open the intro video</a>
          </video>
          <figcaption id="project-intro-caption" className="mono muted">Intro video · 9 seconds</figcaption>
        </figure>
      ) : (
        <ProjectIllustration src={projectSnapshotSrc(project.slug)} alt={project.snapshotAlt} />
      )}

      <div className="detail-content">
        <aside className="detail-meta" aria-label="Project information">
          <dl>
            <div><dt className="mono">Lifecycle</dt><dd>{project.phase}</dd></div>
            {project.paused && <div><dt className="mono">Reporting</dt><dd>Paused</dd></div>}
            {project.credit && <div><dt className="mono">Project credit</dt><dd>{project.credit}</dd></div>}
            {project.demo && (
              <div>
                <dt className="mono">Interactive demo</dt>
                <dd><Link className="text-link" href={project.demo}>View live demo <span aria-hidden="true">↗</span></Link></dd>
              </div>
            )}
            {project.website && (
              <div>
                <dt className="mono">Website</dt>
                <dd><a className="text-link" href={project.website.url}>{project.website.label} <span aria-hidden="true">↗</span></a></dd>
              </div>
            )}
            {!!project.deployments?.length && (
              <div>
                <dt className="mono">Deployments</dt>
                {project.deployments.map(({ url, label, prominent }) => (
                  <dd key={url}>
                    {prominent
                      ? <ProjectActionLink href={url} label={label} />
                      : <a className="text-link" href={url}>{label} <span aria-hidden="true">↗</span></a>}
                  </dd>
                ))}
              </div>
            )}
            {project.repository && (
              <div>
                <dt className="mono">Source code</dt>
                <dd><a className="text-link" href={project.repository}>View on GitHub <span aria-hidden="true">↗</span></a></dd>
              </div>
            )}
          </dl>
        </aside>
        <div className="detail-body">
          <section>
            <h2>The project</h2>
            <p>{project.story}</p>
          </section>
          {project.focus && (
            <section>
              <h2>Next step</h2>
              <p>{project.focus}</p>
            </section>
          )}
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
