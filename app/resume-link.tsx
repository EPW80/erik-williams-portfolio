export function ResumeLink({ className = "button-secondary" }: { className?: string }) {
  return (
    <a className={className} href="/Erik_Williams_Resume.pdf" download>
      <svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 2v8m-3-3 3 3 3-3M3 11v2a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-2" />
      </svg>
      Download Resume
    </a>
  );
}
