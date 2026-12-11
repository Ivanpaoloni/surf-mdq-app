import { Video } from 'lucide-react';
import type { SpotCamera } from '../services/surfRating';

interface SpotCameraLinksProps {
  cameras: SpotCamera[];
  compact?: boolean;
}

export default function SpotCameraLinks({ cameras, compact = false }: SpotCameraLinksProps) {
  return (
    <>
      {cameras.map((camera) => (
        <a
          key={`${camera.source}-${camera.url}`}
          href={camera.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Abrir cámara en ${camera.label}`}
          aria-label={`Abrir cámara en ${camera.label}`}
          className={
            compact
              ? 'inline-flex h-9 w-9 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 hover:text-slate-950 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 lg:w-auto lg:px-3'
              : 'inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700 dark:focus-visible:ring-zinc-600'
          }
        >
          <Video size={15} strokeWidth={1.75} className="shrink-0 text-slate-600 dark:text-slate-300" />
          <span className={compact ? 'hidden lg:inline' : undefined}>{camera.label}</span>
        </a>
      ))}
    </>
  );
}
