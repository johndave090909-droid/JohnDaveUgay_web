import React, { useEffect, useRef, useState } from 'react';
import { profile } from '../data/profile';

// A cut-out black-and-white photo (transparent background) served from /public. The studio backdrop behind it is
// drawn in CSS, so the photo can be swapped for any other cut-out without touching the page.
const PHOTO_URL = '/portrait-photo.webp';

/**
 * The landing portrait: a low-key studio photograph on a charcoal backdrop, lit from behind the head, with a soft
 * vignette and a fine film grain over both so the cut-out and the backdrop read as one photograph.
 * Desktop: the figure stands in the space right of the text and runs off the bottom of the screen.
 * Phones: the head and shoulders fill the top of the screen above the scrolling panel.
 */
export const PortraitPhoto: React.FC = () => {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  // A cached photo can finish loading before React attaches onLoad
  useEffect(() => {
    if (imgRef.current?.complete) setLoaded(true);
  }, []);

  return (
    <div className="portrait-stage">
      <div className={`portrait-figure${loaded ? ' is-loaded' : ''}`}>
        <div className="portrait-glow" aria-hidden="true" />
        <img
          ref={imgRef}
          src={PHOTO_URL}
          alt={`Portrait of ${profile.name}`}
          width={2048}
          height={2048}
          decoding="async"
          fetchPriority="high"
          draggable={false}
          onLoad={() => setLoaded(true)}
        />
      </div>
      <div className="portrait-vignette" aria-hidden="true" />
      <div className="portrait-grain" aria-hidden="true" />
    </div>
  );
};
