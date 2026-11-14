import React, { useCallback, useEffect, useRef, useState } from 'react';
import { reel } from '../data/reel';
import { track } from '../lib/analytics';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Joins class names, skipping false ones. Keep each Tailwind class inside a plain string: Tailwind cannot read a class
 * written straight against a template expression (`foo${x}`), and then never generates it.
 */
const cx = (...names: (string | false)[]) => names.filter(Boolean).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Whether the reel player is open. Opening adds a history entry, so the browser's Back button closes it. With
 * `linkHash` (the landing page) that entry is an address, #/reel, that can be linked to; without it (other pages)
 * the address stays the same, so closing never changes the page. `setOrigin` marks the cover the player grows out
 * of and shrinks back into.
 */
export function useReel(linkHash?: string) {
  const [open, setOpen] = useState(() => !!linkHash && window.location.hash === linkHash);
  // True from opening until the closing animation ends
  const [mounted, setMounted] = useState(open);
  const originRef = useRef<HTMLElement | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const pushed = useRef(false);

  useEffect(() => {
    const onPop = () => {
      const want = linkHash
        ? window.location.hash === linkHash
        : (window.history.state as { reel?: boolean } | null)?.reel === true;
      if (!want) pushed.current = false;
      if (want) setMounted(true);
      setOpen(want);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [linkHash]);

  const show = useCallback(
    (source: string) => {
      // Some browsers (Safari) do not focus a clicked button; then focus returns to the cover's button instead
      const active = document.activeElement;
      returnFocus.current = active instanceof HTMLElement && active !== document.body ? active : null;
      if (!linkHash || window.location.hash !== linkHash) {
        window.history.pushState({ reel: true }, '', linkHash ?? window.location.href);
        pushed.current = true;
      }
      setMounted(true);
      setOpen(true);
      track('reel_open', { source });
    },
    [linkHash]
  );

  const hide = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // the popstate listener closes the player
    } else {
      // Arrived on #/reel directly: drop it from the address without leaving the page
      if (linkHash) window.history.replaceState(null, '', '#/');
      setOpen(false);
    }
  }, [linkHash]);

  // Focus goes back to whatever opened the player, or to the cover's button
  const exited = useCallback(() => {
    setMounted(false);
    const back = returnFocus.current?.isConnected ? returnFocus.current : originRef.current?.closest('button');
    back?.focus({ preventScroll: true });
    returnFocus.current = null;
  }, []);

  const setOrigin = useCallback((el: HTMLElement | null) => {
    originRef.current = el;
  }, []);

  return { open, mounted, originRef, setOrigin, show, hide, exited };
}

/** The reel's cover: a frame from the reel, or the portrait tinted lavender and screened into dots. */
export const ReelCover: React.FC = () => (
  <span className={cx('reel-cover', reel.cover.dots && 'reel-cover--dots')} aria-hidden="true">
    <img src={reel.cover.src} alt="" draggable={false} style={{ objectPosition: reel.cover.position }} />
  </span>
);

const PlayIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 5.2v13.6L19 12 8 5.2Z" fill="currentColor" />
  </svg>
);

/** Round play button with a lavender ring pulsing out of it. */
export const PlayBadge: React.FC<{ size?: number }> = ({ size = 36 }) => (
  <span className="reel-play" style={{ width: size, height: size }} aria-hidden="true">
    <PlayIcon size={Math.round(size * 0.44)} />
  </span>
);

const durationLabel = reel.duration ? ` · ${reel.duration}` : '';

/** Turns the card a few degrees toward the cursor, as the portrait's camera follows it. Mouse only. */
function useTilt(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const nx = clamp((x - (r.left + r.width / 2)) / (window.innerWidth / 2), -1, 1);
      const ny = clamp((y - (r.top + r.height / 2)) / (window.innerHeight / 2), -1, 1);
      el.style.setProperty('--ry', `${(-nx * 9).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-ny * 7).toFixed(2)}deg`);
    };
    const onMove = (e: MouseEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

interface TriggerProps {
  /** Hidden while the player is open: the player has grown out of it. */
  hidden: boolean;
  setOrigin: (el: HTMLElement | null) => void;
  onOpen: () => void;
}

/** Desktop: a phone-shaped card that floats in the corner of the portrait. */
export const ReelCard: React.FC<TriggerProps> = ({ hidden, setOrigin, onOpen }) => {
  const tiltRef = useRef<HTMLSpanElement | null>(null);
  useTilt(tiltRef);
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cx('reel-card reel-trigger pointer-events-auto', hidden && 'is-hidden')}
      aria-haspopup="dialog"
      aria-label={`Play the reel: ${reel.title}`}
    >
      <span ref={tiltRef} className="reel-tilt">
        <span ref={setOrigin} className="reel-frame">
          <ReelCover />
          <span className="reel-shade" />
          <span className="reel-ring" />
          <span className="absolute top-[12px] left-[12px] z-[4] px-[8px] py-[3px] rounded-full border border-white/15 bg-black/50 font-mono text-[10px] uppercase tracking-[0.14em] text-white/85">
            {reel.duration ? `Reel · ${reel.duration}` : 'Featured reel'}
          </span>
          <span className="absolute inset-x-0 bottom-0 z-[4] p-[14px] text-left">
            <span className="flex items-center gap-[10px]">
              <PlayBadge size={34} />
              <span className="font-mono text-[10px] leading-[1.35] uppercase tracking-[0.12em] text-[var(--accent-soft)]">
                {reel.eyebrow}
              </span>
            </span>
            <span className="block mt-[10px] text-[15px] leading-[1.3] font-medium text-white">{reel.title}</span>
          </span>
        </span>
      </span>
    </button>
  );
};

/** Desktop windows too small for the card: a pill with a round thumbnail. */
export const ReelPill: React.FC<TriggerProps> = ({ hidden, setOrigin, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className={cx('reel-pill reel-trigger pointer-events-auto', hidden && 'is-hidden')}
    aria-haspopup="dialog"
    aria-label={`Play the reel: ${reel.title}`}
  >
    <span ref={setOrigin} className="reel-frame relative w-[36px] h-[36px] shrink-0 rounded-full shadow-none">
      <ReelCover />
      <span className="absolute inset-0 z-[4] grid place-items-center">
        <PlayBadge size={22} />
      </span>
    </span>
    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--accent-soft)]">Reel</span>
    <span>{reel.title}</span>
  </button>
);

/** Reading pages: a large cover with a play button in the middle. Size it with `className`. */
export const ReelThumb: React.FC<TriggerProps & { className?: string }> = ({ hidden, setOrigin, onOpen, className = '' }) => (
  <button
    type="button"
    onClick={onOpen}
    className={`reel-thumb ${className}`}
    aria-haspopup="dialog"
    aria-label={`Play the reel: ${reel.title}`}
  >
    <span ref={setOrigin} className={cx('reel-frame reel-trigger w-full h-full', hidden && 'is-hidden')}>
      <ReelCover />
      <span className="reel-shade" />
      <span className="reel-ring" />
      <span className="absolute inset-0 z-[4] grid place-items-center">
        <PlayBadge size={60} />
      </span>
      <span className="absolute left-[14px] bottom-[14px] z-[4] font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/85">
        Reel{durationLabel}
      </span>
    </span>
  </button>
);

/** Phones: a row in the panel under the introduction. */
export const ReelRow: React.FC<TriggerProps> = ({ hidden, setOrigin, onOpen }) => (
  <button
    type="button"
    onClick={onOpen}
    className="reel-row group mt-[28px] w-full flex items-center gap-[16px] p-[10px] pr-[16px] rounded-[18px] border border-white/15 bg-white/[0.04] text-left cursor-pointer transition-colors hover:border-[var(--accent)] active:border-[var(--accent)]"
    aria-haspopup="dialog"
  >
    <span
      ref={setOrigin}
      className={cx(
        'reel-frame reel-trigger relative w-[64px] shrink-0 aspect-[9/16] rounded-[12px] shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_10px_30px_-12px_rgba(170,136,255,0.7)]',
        hidden && 'is-hidden'
      )}
    >
      <ReelCover />
      <span className="reel-ring" />
      <span className="absolute inset-0 z-[4] grid place-items-center">
        <PlayBadge size={26} />
      </span>
    </span>
    <span className="flex-1 min-w-0">
      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)]">
        {reel.eyebrow}
        {durationLabel}
      </span>
      <span className="block mt-[4px] text-[17px] leading-[1.3] font-medium text-white">{reel.title}</span>
      <span className="block mt-[3px] text-[14.5px] leading-[1.45] text-[#b5b5b5]">{reel.caption}</span>
    </span>
  </button>
);
