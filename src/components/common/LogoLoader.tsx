import logoImg from '../../assets/logo.jpg';

interface LogoLoaderProps {
  fullScreen?: boolean;
}

/** Centered Gradiant logo with spinning ring, reusable for page or route loading states. */
export function LogoLoader({ fullScreen = false }: LogoLoaderProps) {
  const containerClass = fullScreen
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-white/85 backdrop-blur-xs'
    : 'flex min-h-[60vh] items-center justify-center';

  return (
    <div aria-live="polite" aria-label="Loading" className={containerClass}>
      <div className="relative flex h-20 w-20 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-slate-200 border-t-[#0d9488]" />
        <img
          src={logoImg}
          alt="Gradiant"
          className="h-12 w-12 rounded-xl object-cover shadow-xs ring-1 ring-slate-200/80"
        />
      </div>
    </div>
  );
}
