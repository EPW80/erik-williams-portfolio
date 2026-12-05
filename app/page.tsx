import Image from "next/image";
import { featuredProjectSlugs, getProject, projectHref, projectSnapshotSrc } from "../lib/projects";
import { ProjectIndex } from "./project-index";
import { ProjectTiltLink } from "./project-tilt-link";
import { ResumeLink } from "./resume-link";

export default function Home() {
  return (
    <main id="main-content" className="shell">
      <section className="hero" aria-labelledby="home-title">
        <div className="hero-copy">
          <p className="eyebrow mono"><span className="accent-dot" aria-hidden="true" /> Project portfolio</p>
          <h1 id="home-title">Erik<br />Williams<span>.</span></h1>
          <p className="hero-description">Digital products, storefronts, and the systems behind them.</p>
          <div className="hero-actions">
            <a className="button-primary" href="#selected">Explore the work <span aria-hidden="true">↓</span></a>
            <ResumeLink />
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <Image src="/art/hero.webp" alt="" fill unoptimized preload sizes="(max-width: 720px) 100vw, 50vw" />
        </div>
      </section>

      <section id="selected" className="section selected" aria-labelledby="selected-title">
        <div className="section-heading">
          <h2 id="selected-title">Selected work</h2>
          <a className="text-link mono" href="#projects">View all projects <span aria-hidden="true">↘</span></a>
        </div>
        <div className="feature-grid">
          {featuredProjectSlugs.map((slug) => {
            const project = getProject(slug)!;

            return (
              <ProjectTiltLink className="feature-card" href={projectHref(slug)} key={slug}>
                <div className="feature-art">
                  <Image src={projectSnapshotSrc(slug)} alt="" width={1280} height={853} unoptimized />
                </div>
                <div className="feature-copy">
                  <p className="mono">{project.discipline}</p>
                  <h3>{project.name}<span className="project-arrow" aria-hidden="true">↗</span></h3>
                  <p>{project.summary}</p>
                </div>
              </ProjectTiltLink>
            );
          })}
        </div>
      </section>

      <ProjectIndex />

      <section id="about" className="section about" aria-labelledby="about-title">
        <h2 id="about-title">About</h2>
        <div>
          <p>I’m Erik Williams. My projects span product websites, commerce, and internal tools.</p>
          <p>I’m drawn to the work that makes a product dependable, from connecting a storefront to an affiliate system to making sure a reference page points to the right source.</p>
        </div>
      </section>
    </main>
  );
}
