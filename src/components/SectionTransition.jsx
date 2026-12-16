import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { part } from '../content.js';
import { SECTIONS, sectionOf } from '../sections.js';
import { SwitchContext, useSwitchSection } from '../switch.js';

// Keep in step with the curtain animations in store.css.
const CLOSE_MS = 520;
const HOLD_MS = 620;
const OPEN_MS = 760;
const LONGEST_WAIT_MS = 1800;

const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

// The timer can run out a frame before the curtain meets in the middle, and the page must never show through.
async function curtainShut() {
  await pause(CLOSE_MS);
  const halves = document.getAnimations().filter((animation) => animation.animationName === 'curtain-shut');
  await Promise.race([Promise.allSettled(halves.map((animation) => animation.finished)), pause(CLOSE_MS)]);
}

// Waits behind the curtain until the new page has its data and first picture, but never for long.
async function pageReady() {
  const deadline = performance.now() + LONGEST_WAIT_MS;
  while (document.querySelector('#main-content .state-loading') && performance.now() < deadline) await pause(40);
  const picture = document.querySelector('#main-content img');
  if (picture) await Promise.race([picture.decode().catch(() => {}), pause(Math.max(0, deadline - performance.now()))]);
}

// Closes a black curtain, changes the page behind it, and opens it again.
export function SectionTransition({ children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [curtain, setCurtain] = useState(null); // { section, phase: 'closing' | 'opening' }
  const busy = useRef(false);
  const alive = useRef(true);
  const stage = useRef(null);

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);

  const switchTo = useCallback(async (section, to = '/' + section) => {
    if (busy.current) return;
    if (sectionOf(pathname) === section || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      navigate(to);
      return;
    }
    busy.current = true;
    // Scale around what is on screen, not around the middle of a long page.
    stage.current?.style.setProperty('--stage-origin', `${window.scrollY + window.innerHeight / 2}px`);
    setCurtain({ section, phase: 'closing' });
    await curtainShut();
    if (alive.current) {
      navigate(to);
      await pause(HOLD_MS);
      await pageReady();
    }
    if (alive.current) {
      stage.current?.style.setProperty('--stage-origin', `${window.innerHeight / 2}px`);
      setCurtain({ section, phase: 'opening' });
      await pause(OPEN_MS);
    }
    busy.current = false;
    if (alive.current) setCurtain(null);
  }, [navigate, pathname]);

  return (
    <SwitchContext.Provider value={switchTo}>
      <div ref={stage} className={'storefront' + (curtain ? ' stage-' + curtain.phase : '')}>{children}</div>
      {curtain && (
        <div className={'curtain curtain-' + curtain.phase} aria-hidden="true" data-testid="curtain">
          <div className="curtain-title">
            <span className="curtain-brand">{part('store-menu', 'header').brand}</span>
            <span className="curtain-rule" />
            <span className="curtain-mask"><span>{SECTIONS[curtain.section].name}</span></span>
          </div>
        </div>
      )}
    </SwitchContext.Provider>
  );
}

// A normal link, so opening it in a new tab still works, that plays the transition on a plain click.
export function SectionLink({ section, to = '/' + section, ...props }) {
  const switchTo = useSwitchSection();
  const onClick = (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    switchTo(section, to);
  };
  return <Link to={to} onClick={onClick} {...props} />;
}

// A link typed in the admin panel: a page of the shop, or any other address.
export function ContentLink({ to, ...props }) {
  if (!to.startsWith('/')) return <a href={to} {...props} />;
  const section = sectionOf(to);
  return section ? <SectionLink section={section} to={to} {...props} /> : <Link to={to} {...props} />;
}

export function SectionSwitch() {
  const current = sectionOf(useLocation().pathname);
  return (
    <nav className="section-switch" aria-label="Shop section" data-active={current}>
      {Object.entries(SECTIONS).map(([key, { name }]) => (
        <SectionLink key={key} section={key} aria-current={key === current ? 'true' : undefined}>{name}</SectionLink>
      ))}
    </nav>
  );
}
