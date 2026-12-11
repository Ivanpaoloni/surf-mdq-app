import { useState } from 'react';

interface LiveCamEmbedProps {
  spotName: string;
  cameraLabel: string;
  url: string;
}

export default function LiveCamEmbed({ spotName, cameraLabel, url }: LiveCamEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
      <div className="relative aspect-video w-full bg-slate-100">
        {isLoading && (
          <div
            aria-label="Cargando cámara en vivo"
            className="absolute inset-0 animate-pulse bg-slate-200"
          />
        )}
        <iframe
          title={`Cámara en vivo de ${spotName}`}
          src={url}
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
          loading="lazy"
          onLoad={() => setIsLoading(false)}
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <div className="flex items-center justify-between gap-3 bg-slate-50 px-3 py-2 text-xs text-slate-500">
        <span>{cameraLabel}</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-medium text-sky-600 hover:underline"
        >
          Abrir en sitio original
        </a>
      </div>
    </div>
  );
}
