import React, { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';
import { REEL_HASH } from '../data/reel';
import { PAGES, hrefFor, useMediaQuery } from '../lib/hashRoute';
import { Brand } from './Brand';
import { PortraitPhoto } from './PortraitPhoto';
import { ReelCard, ReelPill, ReelRow, useReel } from './Reel';
import { ReelPlayer } from './ReelPlayer';

const mail = `mailto:${profile.email}`;

// Desktop text column: min(620px, 54vw). The portrait centres itself in the space to its right
// (.portrait-stage in index.css uses the same numbers).

/** Name, one sentence and availability, written to the employer reading them. */
const Intro: React.FC = () => (
  <>
    <p className="m-0 font-mono text-[12px] uppercase tracking-[0.14em] text-[var(--accent)]">
      Supply chain student · BYU–Hawaii
    </p>
    <h1 className="mt-[12px] mb-0 text-[40px] min-[761px]:text-[clamp(44px,4.6vw,60px)] leading-[1.04] font-semibold text-white tracking-[-0.015em]">
      {profile.name}
    </h1>
    <p className="mt-[18px] mb-0 text-[18px] min-[761px]:text-[20px] leading-[1.55] text-[#e2e2e2] max-w-[36ch]">
      I find where your operation is losing time and money, then build the software that fixes it. A 90-person culinary
      department already runs on mine.
    </p>
    <p className="self-start mt-[18px] mb-0 inline-flex items-center gap-[10px] rounded-full border border-white/15 bg-black/40 px-[14px] py-[8px] text-[14.5px] text-[#e2e2e2]">
      <span aria-hidden="true" className="w-[8px] h-[8px] rounded-full bg-[var(--accent)] shadow-[0_0_10px_var(--accent)]" />
      {profile.availability}
    </p>
  </>
);

/** Where to go: the three main pages as big rows, the rest as a short list under them. */
const PageMenu: React.FC = () => {
  const primary = PAGES.filter((p) => p.primary);
  const secondary = PAGES.filter((p) => !p.primary);
  return (
    <nav aria-label="Pages" className="mt-[36px] [@media(max-height:820px)]:min-[761px]:mt-[24px]">
      <ul className="m-0 p-0 list-none border-t border-white/15">
        {primary.map((p) => (
          <li key={p.id} className="border-b border-white/15">
            <a href={hrefFor(p.id)} className="group flex items-center gap-[18px] py-[16px] [@media(max-height:820px)]:min-[761px]:py-[10px] no-underline">
              <span className="font-mono text-[12px] text-[var(--muted)] w-[22px] shrink-0">{p.num}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[22px] font-medium leading-[1.25] text-white">{p.label}</span>
                <span className="block mt-[2px] text-[15.5px] leading-[1.45] text-[#b5b5b5]">{p.blurb}</span>
              </span>
              <span
                aria-hidden="true"
                className="text-[22px] text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-[4px]"
              >
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-[26px] [@media(max-height:820px)]:min-[761px]:mt-[16px] mb-[6px] font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--muted)]">More</p>
      <ul className="m-0 p-0 list-none grid grid-cols-2 gap-x-[24px]">
        {secondary.map((p) => (
          <li key={p.id}>
            <a
              href={hrefFor(p.id)}
              className="group flex items-center justify-between gap-[10px] py-[11px] [@media(max-height:820px)]:min-[761px]:py-[7px] border-b border-white/10 text-[16.5px] text-[#dedede] no-underline hover:text-white"
            >
              {p.label}
              <span aria-hidden="true" className="text-[var(--accent)] transition-transform group-hover:translate-x-[3px]">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

const topButton =
  'inline-flex items-center justify-center min-h-[44px] px-[18px] rounded-full border text-[15px] font-medium no-underline transition-colors';

/** The two things an employer comes for, always in reach at the top of the screen. */
const TopActions: React.FC = () => (
  <div className="flex items-center gap-[10px]">
    <a href={hrefFor('resume')} className={`${topButton} border-white/30 bg-black/40 text-white hover:border-white`}>
      Resume
    </a>
    <a href={mail} className={`${topButton} border-white bg-white text-black hover:bg-[#dedede]`}>
      Email me
    </a>
  </div>
);

/** On short screens part of the menu sits below the fold. This says so, and scrolls to it; it goes once that shows. */
const MoreBelow: React.FC<{ columnRef: React.RefObject<HTMLDivElement | null> }> = ({ columnRef }) => {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = columnRef.current;
    if (!el) return;
    const update = () => setShow(el.scrollHeight - el.clientHeight - el.scrollTop > 48);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener('scroll', update, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
    };
  }, [columnRef]);
  if (!show) return null;
  return (
    <div className="absolute bottom-[10px] left-0 z-[11] w-[min(620px,54vw)] px-[clamp(24px,4vw,56px)] flex justify-end pointer-events-none">
      <button
        type="button"
        onClick={() => {
          const el = columnRef.current;
          const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          el?.scrollTo({ top: el.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
        }}
        className="pointer-events-auto min-h-[34px] px-[14px] rounded-full border border-white/25 bg-[#161616] text-[14px] text-white cursor-pointer hover:border-white transition-colors"
      >
        More pages <span aria-hidden="true" className="text-[var(--accent)]">↓</span>
      </button>
    </div>
  );
};

/**
 * The first page: the studio portrait, a short introduction, the featured reel and the way into every page.
 * The portrait appears here and nowhere else.
 */
export const Landing: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 760px)');
  const columnRef = useRef<HTMLDivElement | null>(null);
  // Room for the reel card beside the portrait; smaller desktop windows get the compact pill
  const roomForCard = useMediaQuery('(min-width: 1100px) and (min-height: 640px)');
  const reelState = useReel(REEL_HASH);
  const trigger = {
    hidden: reelState.open,
    setOrigin: reelState.setOrigin,
  };

  return (
    <main className="fixed inset-0 bg-[#1b1b1b] overflow-hidden">
      <PortraitPhoto />

      {isMobile ? (
        <>
          <div className="fixed inset-x-0 top-0 z-20 h-[96px] bg-gradient-to-b from-[#121212]/90 to-transparent pointer-events-none" aria-hidden="true" />
          <header className="fixed inset-x-0 top-0 z-30 h-[72px] px-5 flex items-center justify-between">
            <Brand compact />
            <TopActions />
          </header>
          <div className="fixed inset-0 z-10 overflow-y-auto overscroll-y-contain no-scrollbar">
            {/* The portrait shows through this gap; the panel scrolls up over it */}
            <div className="h-[52vh] min-h-[260px]" aria-hidden="true" />
            <div className="relative min-h-[60vh] rounded-t-[22px] border-t border-white/15 bg-[#0e0e0e]/85 backdrop-blur-[8px] px-5 pt-[14px] pb-[calc(48px+env(safe-area-inset-bottom))]">
              <div className="mx-auto mb-[22px] w-[40px] h-[4px] rounded-full bg-white/25" aria-hidden="true" />
              <Intro />
              <ReelRow {...trigger} onOpen={() => reelState.show('row')} />
              <PageMenu />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="landing-shade absolute inset-y-0 left-0 z-[1] w-[min(860px,72vw)] pointer-events-none" aria-hidden="true" />
          <header className="absolute inset-x-0 top-0 z-20 h-[88px] px-[clamp(24px,4vw,56px)] flex items-center justify-between">
            <Brand compact />
            <TopActions />
          </header>
          <div ref={columnRef} className="landing-scroll absolute inset-y-0 left-0 z-10 w-[min(620px,54vw)] overflow-y-auto no-scrollbar">
            <div className="min-h-full flex flex-col justify-center px-[clamp(24px,4vw,56px)] pt-[104px] pb-[48px] [@media(max-height:820px)]:min-[761px]:pt-[88px]">
              <Intro />
              <PageMenu />
            </div>
          </div>
          <MoreBelow columnRef={columnRef} />
          <div className="absolute right-[clamp(24px,4vw,56px)] bottom-[28px] z-10 flex pointer-events-none">
            {roomForCard ? (
              <ReelCard {...trigger} onOpen={() => reelState.show('card')} />
            ) : (
              <ReelPill {...trigger} onOpen={() => reelState.show('pill')} />
            )}
          </div>
        </>
      )}

      {reelState.mounted && (
        <ReelPlayer
          open={reelState.open}
          originRef={reelState.originRef}
          onClose={reelState.hide}
          onExited={reelState.exited}
        />
      )}
    </main>
  );
};
