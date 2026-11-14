// The featured reel, shown on the landing page and the Recommendations page. Change it here; nothing else needs
// editing.
//
// Both pages show a cover. Facebook's player, and everything else from Facebook, loads only when a visitor opens it.
// The reel has to be public to play inside the site.

export const reel = {
  /** The reel's full Facebook address (facebook.com/reel/<id>). A /share/ short link may not play in the embed. */
  url: 'https://www.facebook.com/reel/2309938369592242/',
  /** The Facebook account that posted it, credited on the Recommendations page. */
  postedBy: 'Felix Tai',
  eyebrow: 'Emerging Leaders Spotlight',
  title: 'What I can do for your team',
  caption: 'My boss on what I bring to a team, then me on how I do it.',
  /** Shown on the covers, such as '1:24'. Leave '' to hide it. */
  duration: '',
  /**
   * The cover: a frame from the reel in public/reel/. `position` picks which part shows when the frame is cropped to
   * 9:16. Set `dots: true` to tint it lavender and screen it into dots like the particle portrait.
   */
  cover: { src: '/reel/cover.webp', position: '50% 50%', dots: false },
};

/** Address that opens the landing page with the reel playing, so the reel can be linked to directly. */
export const REEL_HASH = '#/reel';
