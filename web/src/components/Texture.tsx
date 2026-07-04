interface TextureProps {
  /** Paper grain washes out fine image detail — turn off wherever the player needs to actually read an image (e.g. the mosaic). */
  grain?: boolean;
  vignette?: boolean;
}

/** Subtle paper-grain + vignette overlay, layered above content, pointer-events disabled. */
export function Texture({ grain = true, vignette = true }: TextureProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-40">
      {grain && <div className="paper-grain absolute inset-0" />}
      {vignette && <div className="vignette absolute inset-0" />}
    </div>
  );
}
