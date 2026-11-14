import React from 'react';
import { recommendations } from '../data/recommendations';
import { links, profile } from '../data/profile';
import { reel } from '../data/reel';
import { Button, ButtonRow, Container, EXT, Eyebrow, Note, PageIntro, Reading } from '../components/ui';
import { ReelThumb, useReel } from '../components/Reel';
import { ReelPlayer } from '../components/ReelPlayer';

const ask = `mailto:${profile.email}?subject=${encodeURIComponent('A few words for your portfolio')}`;
const linkedin = links.find((l) => l.id === 'linkedin')?.url;

/** The reel: my boss and I on camera. It plays on this page; `#/recommendations/reel` links straight to it. */
const ReelFeature: React.FC = () => {
  const r = useReel();
  const play = () => r.show('recommendations');
  return (
    <section
      id="rec-reel"
      aria-label={reel.eyebrow}
      className="anchor mt-[40px] flex flex-col sm:flex-row gap-[22px] sm:gap-[28px] rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-[16px] sm:p-[20px]"
    >
      <ReelThumb
        hidden={r.open}
        setOrigin={r.setOrigin}
        onOpen={play}
        className="w-full max-w-[280px] sm:w-[220px] sm:max-w-none shrink-0"
      />
      <div className="min-w-0 flex flex-col justify-center sm:py-[8px]">
        <Eyebrow>{reel.eyebrow}</Eyebrow>
        <h2 className="mt-[10px] mb-0 text-[24px] sm:text-[26px] leading-[1.25] font-semibold text-white">{reel.title}</h2>
        <Reading className="mt-[12px]">
          <p>{reel.caption}</p>
        </Reading>
        <p className="m-0 mt-[8px] text-[15px] text-[var(--muted)]">Posted by {reel.postedBy} on Facebook</p>
        <ButtonRow className="mt-[22px]">
          <button
            type="button"
            onClick={play}
            className="inline-flex items-center justify-center gap-[10px] min-h-[46px] px-[20px] rounded-full border-0 bg-[var(--accent)] text-[15.5px] font-medium text-black cursor-pointer transition-colors duration-150 hover:bg-[var(--accent-soft)]"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3.5v17L21 12 6 3.5Z" fill="currentColor" />
            </svg>
            Play the reel
          </button>
          <Button href={reel.url} variant="secondary" external>
            Watch on Facebook {EXT}
          </Button>
        </ButtonRow>
      </div>
      {r.mounted && <ReelPlayer open={r.open} originRef={r.originRef} onClose={r.hide} onExited={r.exited} />}
    </section>
  );
};

/** The reel, then recommendations in full, or a short note while there are none written yet. */
export const RecommendationsView: React.FC = () => (
  <Container>
    <PageIntro
      eyebrow="03 · Recommendations"
      title="Recommendations"
      lead="What it is like to have me on your team, from people who have."
    />

    <ReelFeature />

    {recommendations.length === 0 ? (
      <Note className="mt-[32px]">
        <h2 className="m-0 text-[20px] font-semibold text-white">Written recommendations: coming soon</h2>
        <Reading className="mt-[10px]">
          <p>
            I am collecting these now. If we have worked together and you would like to add a few words, email me and I
            will put them here with your name, your role and when we worked together.
          </p>
        </Reading>
        <ButtonRow className="mt-[22px]">
          <Button href={ask}>Email me a recommendation</Button>
          {linkedin && (
            <Button href={linkedin} variant="secondary" external>
              Recommend me on LinkedIn {EXT}
            </Button>
          )}
        </ButtonRow>
      </Note>
    ) : (
      <>
        <ul className="m-0 mt-[32px] p-0 list-none flex flex-col gap-[20px]">
          {recommendations.map((r) => (
            <li key={r.id} id={`rec-${r.id}`} className="anchor">
              <figure className="m-0 rounded-[16px] border border-[var(--line)] bg-[var(--card)] p-[24px] sm:p-[28px]">
                <blockquote className="m-0">
                  <p className="m-0 text-[18px] sm:text-[19px] leading-[1.7] text-white">“{r.quote}”</p>
                </blockquote>
                <figcaption className="mt-[18px] pt-[16px] border-t border-[var(--line)]">
                  <span className="block text-[17px] font-semibold text-white">{r.name}</span>
                  <span className="block mt-[2px] text-[15px] text-[var(--muted)]">
                    {r.role} · {r.relationship} · {r.date}
                  </span>
                  {r.link && (
                    <a
                      href={r.link}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-block mt-[8px] text-[15px] text-[var(--accent)] underline underline-offset-[4px]"
                    >
                      See the original {EXT}
                    </a>
                  )}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <Note className="mt-[32px]">
          <Reading>
            <p>Worked with me? I would be glad to add your words here.</p>
          </Reading>
          <ButtonRow className="mt-[16px]">
            <Button href={ask}>Email me a recommendation</Button>
          </ButtonRow>
        </Note>
      </>
    )}
  </Container>
);
