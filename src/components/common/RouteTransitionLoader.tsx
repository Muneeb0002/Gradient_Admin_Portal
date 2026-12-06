import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LogoLoader } from './LogoLoader';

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

  return <LogoLoader fullScreen />;
}
