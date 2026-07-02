/** Subtle paper-grain + vignette overlay, layered above content, pointer-events disabled. */
export function Texture() {
  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      <div className="paper-grain absolute inset-0" />
      <div className="vignette absolute inset-0" />
    </div>
  );
}
