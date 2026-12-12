
import { useRef, useEffect, useState } from "react";
import { createFactEngine } from "../lib/three-engine";
import Spinner from "./Spinner";

export default function Model3DViewer({
  builder,
  glbUrl,
  className = "h-72",
}) {
  const canvasRef = useRef(null);
  const [loading, setLoading] = useState(!!glbUrl);
  const [error, setError] = useState(false);

  useEffect(() => {
    setError(false);

    const engine = createFactEngine(canvasRef.current, {
      builder,
      glbUrl,
      onLoading: setLoading,
      onError: () => setError(true),
    });

    return () => engine.dispose();
  }, [builder, glbUrl]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-cyan-900/50 bg-[#061321] ${className}`}
    >
      <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-md border border-cyan-400/20 bg-[#061321]/80 px-3 py-1.5 backdrop-blur">
        <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
        <span className="font-mono text-[10px] tracking-widest text-cyan-300">
          3D VIEWER
        </span>
      </div>

      <div className="absolute bottom-4 right-4 z-10 font-mono text-[9px] tracking-widest text-cyan-500/60">
        X / Y / Z
      </div>

      <canvas
        ref={canvasRef}
        className="h-full w-full"
      />

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#061321]/70 text-cyan-200">
          <Spinner className="h-4 w-4" />
          <span className="text-xs">
            Chargement du modèle 3D...
          </span>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#061321]/90 text-xs text-red-400">
          Impossible de charger le modèle 3D.
        </div>
      )}
    </div>
  );
}
