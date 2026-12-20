// One label and look for every demo's reset, so visitors learn it once.
export function ResetDemo({ onReset }: { onReset: () => void }) {
  return (
    <button type="button" className="demo-reset" onClick={onReset}>
      <span aria-hidden="true">↺</span> Reset demo
    </button>
  );
}
