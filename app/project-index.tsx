"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { disciplines, projectHref, projects, projectSnapshotSrc } from "../lib/projects";
import { ProjectTiltLink } from "./project-tilt-link";

const filters = ["All", ...disciplines] as const;

export function ProjectIndex() {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const visibleProjects = filter === "All" ? projects : projects.filter((project) => project.discipline === filter);

  return (
    <section id="projects" className="section project-index" aria-labelledby="projects-title">
      <div className="section-heading">
        <h2 id="projects-title">Project index</h2>
        <p className="mono muted project-count" role="status">{visibleProjects.length} projects</p>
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
              action={project.demo && (
                <Link className="button-secondary project-row-demo" href={project.demo} prefetch={false}
                  aria-label={`View Live Demo for ${project.name}`}>
                  View Live Demo
                </Link>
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
