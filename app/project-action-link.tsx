import Link from "next/link";

export function ProjectDemoLink({ href, name }: { href: string; name: string }) {
  return (
    <ProjectActionLink
      href={href}
      label="View Live Demo"
      accessibleLabel={`View Live Demo for ${name} (opens in a new tab)`}
      openInNewTab
    />
  );
}

export function ProjectActionLink({ href, label, accessibleLabel, openInNewTab }: {
  href: string;
  label: string;
  accessibleLabel?: string;
  openInNewTab?: boolean;
}) {
  return (
    <Link className="button-secondary project-action-button" href={href} prefetch={false}
      target={openInNewTab ? "_blank" : undefined}
      rel={openInNewTab ? "noopener" : undefined}
      aria-label={accessibleLabel}>
      {label}
      <svg aria-hidden="true" focusable="false" width="14" height="14" viewBox="0 0 14 14"
        fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3.5 10.5l7-7m-5 0h5v5" />
      </svg>
    </Link>
  );
}
