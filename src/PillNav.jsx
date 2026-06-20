import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import './PillNav.css';

function PillNav({
  items,
  activeHref = '#home',
  ease = 'power3.out',
  baseColor = '#f1f1ec',
  pillColor = '#050505',
  hoveredPillTextColor = '#050505',
  pillTextColor = '#f1f1ec',
}) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [currentHref, setCurrentHref] = useState(activeHref);
  const circleRefs = useRef([]);
  const tlRefs = useRef([]);
  const logoRef = useRef(null);
  const navItemsRef = useRef(null);
  const hamburgerRef = useRef(null);
  const mobileMenuRef = useRef(null);

  useEffect(() => {
    const layout = () => {
      circleRefs.current.forEach((circle, index) => {
        if (!circle?.parentElement) return;
        const pill = circle.parentElement;
        const { width, height } = pill.getBoundingClientRect();
        const radius = ((width * width) / 4 + height * height) / (2 * height);
        const diameter = Math.ceil(2 * radius) + 2;
        const delta = Math.ceil(radius - Math.sqrt(Math.max(0, radius * radius - (width * width) / 4))) + 1;
        const originY = diameter - delta;
        const label = pill.querySelector('.pill-label');
        const hoverLabel = pill.querySelector('.pill-label-hover');

        circle.style.width = `${diameter}px`;
        circle.style.height = `${diameter}px`;
        circle.style.bottom = `-${delta}px`;

        gsap.set(circle, { xPercent: -50, scale: 0, transformOrigin: `50% ${originY}px` });
        if (label) gsap.set(label, { y: 0 });
        if (hoverLabel) gsap.set(hoverLabel, { y: height + 18, opacity: 0 });

        tlRefs.current[index]?.kill();
        const tl = gsap.timeline({ paused: true });
        tl.to(circle, { scale: 1.18, duration: 0.7, ease, overwrite: 'auto' }, 0);
        if (label) tl.to(label, { y: -(height + 8), duration: 0.7, ease, overwrite: 'auto' }, 0);
        if (hoverLabel) tl.to(hoverLabel, { y: 0, opacity: 1, duration: 0.7, ease, overwrite: 'auto' }, 0);
        tlRefs.current[index] = tl;
      });
    };

    layout();
    window.addEventListener('resize', layout);
    gsap.fromTo(logoRef.current, { scale: 0.86, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.45, ease });
    gsap.fromTo(navItemsRef.current, { y: -12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, ease });
    return () => window.removeEventListener('resize', layout);
  }, [items, ease]);

  useEffect(() => {
    const syncFromHash = () => {
      setCurrentHref(window.location.hash || '#home');
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleEnter = (index) => tlRefs.current[index]?.tweenTo(tlRefs.current[index].duration(), { duration: 0.28, ease });
  const handleLeave = (index) => tlRefs.current[index]?.tweenTo(0, { duration: 0.22, ease });

  const toggleMobileMenu = () => {
    const next = !isMobileMenuOpen;
    setIsMobileMenuOpen(next);
    const lines = hamburgerRef.current?.querySelectorAll('.hamburger-line');

    if (lines?.length) {
      gsap.to(lines[0], { rotation: next ? 45 : 0, y: next ? 3 : 0, duration: 0.25, ease });
      gsap.to(lines[1], { rotation: next ? -45 : 0, y: next ? -3 : 0, duration: 0.25, ease });
    }

    if (mobileMenuRef.current) {
      if (next) {
        gsap.set(mobileMenuRef.current, { visibility: 'visible' });
        gsap.to(mobileMenuRef.current, { opacity: 1, y: 0, duration: 0.25, ease });
      } else {
        gsap.to(mobileMenuRef.current, {
          opacity: 0,
          y: 10,
          duration: 0.2,
          ease,
          onComplete: () => gsap.set(mobileMenuRef.current, { visibility: 'hidden' }),
        });
      }
    }
  };

  const cssVars = {
    '--base': baseColor,
    '--pill-bg': pillColor,
    '--hover-text': hoveredPillTextColor,
    '--pill-text': pillTextColor,
  };

  return (
    <div className="pill-nav-container" style={cssVars}>
      <nav className="pill-nav" aria-label="主导航">
        <a className="pill-logo" href="#home" aria-label="返回首页" ref={logoRef}>
          <span className="logo-g">G</span>
          <span className="logo-y">Y</span>
        </a>
        <div className="pill-nav-items desktop-only" ref={navItemsRef}>
          <ul className="pill-list" role="menubar">
            {items.map((item, index) => (
              <li key={item.href} role="none">
                <a
                  role="menuitem"
                  href={item.href}
                  className={`pill${currentHref === item.href ? ' is-active' : ''}`}
                  aria-current={currentHref === item.href ? 'page' : undefined}
                  onClick={() => setCurrentHref(item.href)}
                  onMouseEnter={() => handleEnter(index)}
                  onMouseLeave={() => handleLeave(index)}
                >
                  <span
                    className="hover-circle"
                    aria-hidden="true"
                    ref={(element) => {
                      circleRefs.current[index] = element;
                    }}
                  />
                  <span className="label-stack">
                    <span className="pill-label">{item.label}</span>
                    <span className="pill-label-hover" aria-hidden="true">{item.label}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <button className="mobile-menu-button mobile-only" type="button" onClick={toggleMobileMenu} ref={hamburgerRef} aria-label="打开菜单">
          <span className="hamburger-line" />
          <span className="hamburger-line" />
        </button>
      </nav>
      <div className="mobile-menu-popover mobile-only" ref={mobileMenuRef}>
        <ul className="mobile-menu-list">
          {items.map((item) => (
            <li key={item.href}>
              <a
                className={`mobile-menu-link${currentHref === item.href ? ' is-active' : ''}`}
                href={item.href}
                onClick={() => {
                  setCurrentHref(item.href);
                  setIsMobileMenuOpen(false);
                }}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default PillNav;
