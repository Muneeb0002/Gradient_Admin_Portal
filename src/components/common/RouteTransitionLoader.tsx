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
      className="fixed inset-0 z-50 flex items-center justify-center bg-white/85 backdrop-blur-xs"
    >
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
