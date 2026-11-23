import { useEffect, useRef, useState, type CSSProperties } from 'react';
import '../../styles/intro-splash.css';
import BrandLogo from '../common/BrandLogo';

const SESSION_KEY = 'bloomi.intro.seen';

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  try {
    return sessionStorage.getItem(SESSION_KEY) !== '1';
  } catch {
    // Skip when session storage is unavailable so navigation cannot repeat it.
    return false;
  }
}

/** One automatic brand introduction per browser-tab session. */
export default function IntroSplash() {
  const [mobile] = useState(() => window.matchMedia('(max-width: 767px), (pointer: coarse) and (max-height: 500px)').matches);
  const [visible, setVisible] = useState(shouldShowIntro);
  const [ready, setReady] = useState(!mobile);
  const splash = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;
    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch {
      setVisible(false);
      return;
    }
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const dismissIfReduced = () => { if (motion.matches) setVisible(false); };
    dismissIfReduced();
    motion.addEventListener('change', dismissIfReduced);
    let cancelled = false;
    let timeout: number | undefined;
    let logoTimeout: number | undefined;
    let frame: number | undefined;
    const start = () => {
      if (cancelled) return;
      window.clearTimeout(logoTimeout);
      // Allow the mobile logo to paint before starting the sequence.
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          if (cancelled) return;
          setReady(true);
          // Safety margin if a browser delays CSS animation events.
          timeout = window.setTimeout(() => setVisible(false), (mobile ? 4000 : 2500) + 500);
        });
      });
    };
    if (mobile) {
      let started = false;
      const startOnce = () => { if (!started) { started = true; start(); } };
      // A slow or failed image must never hold the page indefinitely.
      logoTimeout = window.setTimeout(startOnce, 1800);
      const logo = splash.current?.querySelector('img');
      if (logo) void logo.decode().then(startOnce, startOnce);
      else startOnce();
    } else {
      timeout = window.setTimeout(() => setVisible(false), 3000);
    }
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
      window.clearTimeout(logoTimeout);
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      motion.removeEventListener('change', dismissIfReduced);
    };
  }, [visible, mobile]);

  if (!visible) return null;
  return <div ref={splash} className="intro-splash" data-ready={ready} style={{ '--intro-speed': mobile ? 1.6 : 1 } as CSSProperties} aria-hidden="true" onAnimationEnd={event => {
    if (event.target === event.currentTarget && event.animationName === 'intro-splash-exit') setVisible(false);
  }}>
    <div className="intro-splash-text">
      <BrandLogo className="intro-splash-brand" priority/>
      <div className="intro-splash-words">
        <span className="intro-splash-word intro-splash-buy">Compra</span>
        <span className="intro-splash-word intro-splash-enjoy">Disfruta</span>
        <span className="intro-splash-word intro-splash-bloom">Florece</span>
      </div>
      <p className="intro-splash-tagline">A tu manera <span>♡</span></p>
    </div>
  </div>;
}
