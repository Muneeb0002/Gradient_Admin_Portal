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
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-[#DCE4EE] border-t-[#0070BB]" />
        <img
          src="/newGrandiantLogo.png"
          alt="Gradiant"
          className="h-14 w-14 rounded-full bg-white p-1.5 object-contain shadow-xs ring-1 ring-[#DCE4EE]"
        />
      </div>
    </div>
  );
}
