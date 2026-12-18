"use client";

import { useState } from "react";
import Image from "next/image";
import { disciplines, projectHref, projects, projectSnapshotSrc } from "../lib/projects";
import { ProjectActionLink, ProjectDemoLink } from "./project-action-link";
import { ProjectTiltLink } from "./project-tilt-link";

const filters = ["All", ...disciplines] as const;

export function ProjectIndex() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const visibleProjects = filter === "All" ? projects : projects.filter((project) => project.discipline === filter);

  return (
    <section id="projects" className="section project-index" aria-labelledby="projects-title">
      <div className="section-heading">
        <h2 id="projects-title">Project index</h2>
        <p className="mono muted project-count" role="status">
          {visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}
        </p>
      </div>
      <div className="filters" role="group" aria-label="Filter projects">
        {filters.map((option) => (
          <button type="button" className="filter" key={option} aria-pressed={filter === option} onClick={() => setFilter(option)}>
            {option}
          </button>
        ))}
      </div>
      <ul className="project-list">
        {visibleProjects.map((project) => (
          <li key={project.slug}>
            <ProjectTiltLink
              className="project-row"
              href={projectHref(project.slug)}
              action={(project.demo || project.deployments?.length) && (
                <div className="project-row-actions">
                  {project.demo && <ProjectDemoLink href={project.demo} name={project.name} />}
                  {project.deployments?.map(({ url, label, prominent }) => prominent ? (
                    <ProjectActionLink key={url} href={url} label={label} openInNewTab
                      accessibleLabel={`${project.name} ${label.toLowerCase()} (opens in a new tab)`} />
                  ) : (
                    <a key={url} className="text-link project-deployment-link" href={url}
                      target="_blank" rel="noopener"
                      aria-label={`${project.name} ${label.toLowerCase()} (opens in a new tab)`}>
                      {label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}
            >
              <div className="project-thumbnail">
                <Image src={projectSnapshotSrc(project.slug, "thumb")} alt="" width={240} height={160} unoptimized />
              </div>
              <div className="project-row-title">
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
              </div>
              <span className="row-category mono muted">{project.discipline}</span>
              <span className="project-arrow" aria-hidden="true">↗</span>
            </ProjectTiltLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
