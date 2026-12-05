import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import logoImg from '../../assets/logo.jpg';

export function RouteTransitionLoader() {
  const { pathname } = useLocation();
  const isFirstRender = useRef(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const showTimer = window.setTimeout(() => {
      setVisible(true);
    }, 0);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Loading page"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0f172a]/80 backdrop-blur-sm transition-opacity"
    >
      <div className="relative flex h-28 w-28 items-center justify-center">
        {/* Outer rotating gradient ring */}
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-[#2dd4bf] border-r-[#0d9488]" />
        {/* Subtle inner glow ring */}
        <div className="absolute inset-2 animate-pulse rounded-full border border-[#2dd4bf]/30" />
        {/* Centered Gradiant Logo */}
        <img
          src={logoImg}
          alt="Gradiant Logo"
          className="h-20 w-20 rounded-2xl object-cover shadow-lg ring-2 ring-[#2dd4bf]/40"
        />
      </div>
      <p className="mt-4 text-xs font-medium tracking-widest text-[#5eead4] uppercase">
        Loading...
      </p>
    </div>
  );
}
