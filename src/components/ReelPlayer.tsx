import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { reel } from '../data/reel';
import { ReelCover } from './Reel';
import { EXT } from './ui';

const OPEN_MS = 560;
const CLOSE_MS = 420;
const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
const EASE_IN_OUT = 'cubic-bezier(0.65, 0, 0.35, 1)';

interface Layout {
  w: number;
  h: number;
  padTop: number;
  padBottom: number;
  /** Very short windows (a phone held sideways): the video only, no caption. */
  compact: boolean;
}

/** The player's size: 9:16, as tall as the window allows once the close button and caption have room. */
function measure(): Layout {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const phone = vw <= 760;
  const compact = vh < 560;
  const padTop = compact ? 12 : phone ? 64 : 72;
  const padBottom = compact ? 12 : phone ? 20 : 32;
  const caption = compact ? 0 : 16 + (phone ? 106 : 98);
  let h = Math.min(vh - padTop - padBottom - caption, 820);
  let w = (h * 9) / 16;
  const maxW = vw - (phone ? 24 : 48);
  if (w > maxW) {
    w = maxW;
    h = (w * 16) / 9;
  }
  return { w: Math.round(w), h: Math.round(h), padTop, padBottom, compact };
}

/** Facebook's embedded player for the reel, sized to the stage. */
const embedSrc = ({ w, h }: Layout) =>
  `https://www.facebook.com/plugins/video.php?${new URLSearchParams({
    href: reel.url,
    show_text: 'false',
    width: String(w),
    height: String(h),
    autoplay: 'true',
    t: '0',
  })}`;

/** Transform that lays the stage (at `to`) over the thumbnail (at `from`): same width, same centre. */
function invert(from: DOMRect, to: DOMRect): string {
  const s = from.width / to.width;
  const dx = from.left + from.width / 2 - (to.left + to.width / 2);
  const dy = from.top + from.height / 2 - (to.top + to.height / 2);
  return `translate(${dx}px, ${dy}px) scale(${s})`;
}

/** Corner radius for the stage's frame that, once scaled down, matches the thumbnail's corners. */
const matchedRadius = (origin: HTMLElement, from: DOMRect, to: DOMRect) =>
  `${(parseFloat(getComputedStyle(origin).borderTopLeftRadius) || 0) * (to.width / from.width)}px`;

/**
 * The reel, full screen. It grows out of the thumbnail that opened it and shrinks back into it on close; the particle
 * portrait keeps moving behind a blur. Facebook's player loads once the stage has finished growing.
 */
export const ReelPlayer: React.FC<{
  open: boolean;
  originRef: React.RefObject<HTMLElement | null>;
  onClose: () => void;
  onExited: () => void;
}> = ({ open, originRef, onClose, onExited }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [layout, setLayout] = useState(measure);
  const [phase, setPhase] = useState<'enter' | 'open' | 'exit'>('enter');
  const [src, setSrc] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;

  // Open: start the stage over the thumbnail, then let it grow into place
  useLayoutEffect(() => {
    if (!open) return;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = measure();
    setLayout(size);
    setPhase('enter');
    // Size the stage now, before measuring it; the state update above lands in this same frame
    stage.style.width = `${size.w}px`;
    stage.style.height = `${size.h}px`;

    stage.style.transition = 'none';
    frame.style.transition = 'none';
    stage.style.transform = '';
    const to = stage.getBoundingClientRect();
    const origin = originRef.current;
    const from = origin?.getBoundingClientRect();
    stage.style.opacity = '0';
    if (!reduce && origin && from && from.width > 0) {
      stage.style.transform = invert(from, to);
      frame.style.borderRadius = matchedRadius(origin, from, to);
    } else if (!reduce) {
      stage.style.transform = 'scale(0.92)';
    }
    stage.getBoundingClientRect(); // commit the starting point before animating away from it

    const d = reduce ? 200 : OPEN_MS;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        stage.style.transition = `transform ${d}ms ${EASE_OUT}, opacity 200ms ease`;
        frame.style.transition = `border-radius ${d}ms ${EASE_OUT}`;
        stage.style.transform = '';
        stage.style.opacity = '';
        frame.style.borderRadius = '';
        setPhase('open');
      });
    });
    // Load Facebook's player only once the stage is in place, so the grow stays smooth
    const t = window.setTimeout(() => setSrc(embedSrc(measure())), d);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t);
    };
  }, [open, originRef]);

  // Close: stop the video, shrink back into the thumbnail and fade as the thumbnail reappears
  useEffect(() => {
    if (open) return;
    const stage = stageRef.current;
    const frame = frameRef.current;
    if (!stage || !frame) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setSrc(null);
    setLoaded(false);
    setPhase('exit');

    const d = reduce ? 200 : CLOSE_MS;
    const to = stage.getBoundingClientRect();
    const origin = originRef.current;
    const from = origin?.getBoundingClientRect();
    stage.style.transition = `transform ${d}ms ${EASE_IN_OUT}, opacity ${Math.round(d * 0.55)}ms ease ${Math.round(d * 0.45)}ms`;
    frame.style.transition = `border-radius ${d}ms ${EASE_IN_OUT}`;
    if (!reduce && origin && from && from.width > 0) {
      stage.style.transform = invert(from, to);
      frame.style.borderRadius = matchedRadius(origin, from, to);
    } else if (!reduce) {
      stage.style.transform = 'scale(0.94)';
    }
    stage.style.opacity = '0';
    const t = window.setTimeout(() => onExitedRef.current(), d);
    return () => window.clearTimeout(t);
  }, [open, originRef]);

  // Keyboard: focus starts on Close, Esc closes, Tab stays inside the player
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !rootRef.current) return;
      const items = Array.from(rootRef.current.querySelectorAll<HTMLElement>('button, a[href], iframe'));
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (!rootRef.current.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    const onResize = () => setLayout(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // The page behind stays put while the player is up (reading pages scroll; the landing page already does not).
  // The scrollbar's width is kept as padding so the page does not shift sideways.
  useEffect(() => {
    const html = document.documentElement;
    const gap = window.innerWidth - html.clientWidth;
    const prev = { overflow: html.style.overflow, paddingRight: html.style.paddingRight };
    html.style.overflow = 'hidden';
    if (gap > 0) html.style.paddingRight = `${gap}px`;
    return () => {
      html.style.overflow = prev.overflow;
      html.style.paddingRight = prev.paddingRight;
    };
  }, []);

  // Rendered at the end of <body> so no page layout or animation can clip or offset it
  return createPortal(
    <div
      ref={rootRef}
      className="reel-player"
      data-state={phase}
      role="dialog"
      aria-modal="true"
      aria-label={reel.title}
      style={{ paddingTop: layout.padTop, paddingBottom: layout.padBottom }}
    >
      <div className="reel-backdrop" onClick={onClose} aria-hidden="true" />

      <button ref={closeRef} type="button" onClick={onClose} className="reel-close reel-chrome" aria-label="Close the reel">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>

      <div ref={stageRef} className="reel-stage" style={{ width: layout.w, height: layout.h }}>
        <div className="reel-halo" aria-hidden="true" />
        <div ref={frameRef} className="reel-frame">
          <ReelCover />
          <span className="reel-shade" />
          {!loaded && (
            <span className="reel-chrome absolute inset-0 z-[5] grid place-items-center">
              <span className="flex flex-col items-center gap-[12px]">
                <span className="reel-spinner" />
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85">Loading the reel</span>
              </span>
            </span>
          )}
          {src && (
            <iframe
              src={src}
              title={`${reel.title} (Facebook reel)`}
              className={`reel-iframe${loaded ? ' is-loaded' : ''}`}
              allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              scrolling="no"
              onLoad={() => setLoaded(true)}
            />
          )}
          <span className="reel-ring" />
        </div>
      </div>

      {!layout.compact && (
        <div className="reel-chrome relative mt-[16px] max-w-[calc(100vw-24px)]" style={{ width: Math.max(layout.w, 300) }}>
          <p className="m-0 mb-[4px] font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">{reel.eyebrow}</p>
          <div className="flex items-center justify-between gap-[12px]">
            <h2 className="m-0 min-w-0 text-[17px] leading-[1.3] font-semibold text-white">{reel.title}</h2>
            <a
              href={reel.url}
              target="_blank"
              rel="noreferrer"
              aria-label="Watch on Facebook"
              className="shrink-0 inline-flex items-center gap-[6px] min-h-[36px] px-[12px] rounded-full border border-white/25 bg-black/40 text-[13.5px] text-white no-underline transition-colors hover:border-white"
            >
              Facebook <span aria-hidden="true">{EXT}</span>
            </a>
          </div>
          <p className="m-0 mt-[4px] text-[14.5px] leading-[1.45] text-[#bdbdbd]">{reel.caption}</p>
        </div>
      )}
    </div>,
    document.body
  );
};
