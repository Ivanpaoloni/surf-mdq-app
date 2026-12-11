import { useState } from 'react';

interface LiveCamEmbedProps {
  spotName: string;
  url: string;
}

export default function LiveCamEmbed({ spotName, url }: LiveCamEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-700 dark:bg-zinc-900">
      <div className="relative aspect-video w-full bg-zinc-100 dark:bg-zinc-800">
        {isLoading && (
          <div
            aria-label="Cargando cámara en vivo"
            className="absolute inset-0 animate-pulse bg-zinc-200 dark:bg-zinc-700"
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
      <div className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
        <span className="text-zinc-500 dark:text-zinc-400">Fuente: Estado del Mar</span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300"
        >
          Abrir en sitio original
        </a>
      </div>
    </div>
  );
}
