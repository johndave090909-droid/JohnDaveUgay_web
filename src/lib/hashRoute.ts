import { useEffect, useState } from 'react';

export type PageId =
  | 'home'
  | 'about'
  | 'projects'
  | 'recommendations'
  | 'case-studies'
  | 'resume'
  | 'how-i-work'
  | 'links'
  | 'not-found';

export interface Page {
  id: Exclude<PageId, 'home' | 'not-found'>;
  label: string;
  num: string;
  /** One line under the label in the menus. */
  blurb: string;
  /** The three main pages get the big rows on the landing page. */
  primary?: boolean;
}

// The landing page (#/) shows the portrait; every page below is a plain page of its own.
export const PAGES: Page[] = [
  { id: 'about', label: 'About', num: '01', blurb: 'Who you would be hiring, and what I am looking for', primary: true },
  { id: 'projects', label: 'Projects', num: '02', blurb: 'What I could build for you, shown in work already in use', primary: true },
  { id: 'recommendations', label: 'Recommendations', num: '03', blurb: 'What it is like to have me on your team', primary: true },
  { id: 'case-studies', label: 'Case studies', num: '04', blurb: 'How I would take on a problem of yours, start to finish' },
  { id: 'resume', label: 'Resume', num: '05', blurb: 'Read it here or download the PDF' },
  { id: 'how-i-work', label: 'How I work', num: '06', blurb: 'What working with me looks like, day to day' },
  { id: 'links', label: 'Contact', num: '07', blurb: 'Email, LinkedIn and GitHub' },
];

export const pageById = (id: PageId) => PAGES.find((p) => p.id === id);

export interface Route {
  page: PageId;
  item?: string;
  /** Where to scroll to when the visitor is returning to this page. Unset for a fresh visit, which opens at the top. */
  returnTo?: number;
}

const isPage = (s: string): s is PageId => s === 'home' || PAGES.some((p) => p.id === s);

function decode(s: string): string {
  try {
    return decodeURIComponent(s);
  } catch {
    return s; // a stray % in a mistyped address
  }
}

/** URL shape: #/ for the landing page (#/reel opens it with the reel), #/page or #/page/item for the rest. */
export function parseHash(hash: string = window.location.hash): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const item = parts[1] ? decode(parts[1]) : undefined;
  const name = parts[0] ?? 'home';
  if (name === 'reel') return { page: 'home', item };
  // The page is called Contact everywhere a visitor sees it
  if (name === 'contact') return { page: 'links', item };
  return { page: isPage(name) ? name : 'not-found', item };
}

export function hrefFor(page: PageId, item?: string): string {
  if (page === 'home') return '#/';
  return item ? `#/${page}/${encodeURIComponent(item)}` : `#/${page}`;
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scrolls the page to an element. Sections carry a scroll margin so they clear the sticky header. */
export function scrollToId(id: string, smooth = true) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: smooth && !reducedMotion() ? 'smooth' : 'auto', block: 'start' });
}

export function scrollToTop(smooth = true) {
  window.scrollTo({ top: 0, behavior: smooth && !reducedMotion() ? 'smooth' : 'auto' });
}

// ---------- Scroll memory ----------
// Back and Forward return to where the visitor was on a page; following a link opens the page at its top. Each history
// entry gets a key in history.state. A new entry has none yet, which is how a link is told apart from Back.

const STORE = 'scroll-memory';
const memory: { entries: Record<string, number>; pages: Record<string, number> } = (() => {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORE) ?? '');
    if (saved?.entries && saved?.pages) return saved;
  } catch {
    // nothing saved yet, or storage is blocked
  }
  return { entries: {}, pages: {} };
})();
let entry = '';
let entryHash = '';
let keepPlace = false;

/** Call as a link is followed, to open its page where the visitor last left it. Used by "All projects" and the like. */
export function returnToPlace() {
  keepPlace = true;
}

/** Notes which history entry is now open, and returns the position to restore, if any. */
function enterEntry(): number | undefined {
  const state = window.history.state as { key?: string } | null;
  entryHash = window.location.hash;
  let y: number | undefined;
  if (state?.key) {
    entry = state.key;
    y = memory.entries[entry];
  } else {
    entry = Math.random().toString(36).slice(2);
    window.history.replaceState({ ...state, key: entry }, '');
    if (keepPlace) y = memory.pages[entryHash];
  }
  keepPlace = false;
  return y;
}

/** A fresh object on every hashchange, so effects keyed on it re-run even when the route repeats. */
export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => ({ ...parseHash(), returnTo: enterEntry() }));
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    const onChange = () => setRoute({ ...parseHash(), returnTo: enterEntry() });
    const onScroll = () => {
      memory.entries[entry] = memory.pages[entryHash] = window.scrollY;
    };
    const onLeave = () => {
      try {
        sessionStorage.setItem(STORE, JSON.stringify(memory));
      } catch {
        // storage is blocked; positions last until the tab reloads
      }
    };
    window.addEventListener('hashchange', onChange);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onLeave);
    return () => {
      window.removeEventListener('hashchange', onChange);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onLeave);
    };
  }, []);
  return route;
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}
