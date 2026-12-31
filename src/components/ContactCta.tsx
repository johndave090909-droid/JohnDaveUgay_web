import React from 'react';
import { profile } from '../data/profile';
import { hrefFor } from '../lib/hashRoute';
import { Button, ButtonRow, Note } from './ui';

/** The end of a project or case study: what to do next. `about` becomes the email's subject. */
export const ContactCta: React.FC<{ about: string; noun: string }> = ({ about, noun }) => (
  <Note className="mt-[64px]">
    <h2 className="m-0 text-[21px] leading-[1.3] font-semibold text-white">Want to talk about this {noun}?</h2>
    <p className="mt-[8px] mb-0 text-[16.5px] leading-[1.65] text-[#d6d6d6]">
      I am looking for a Spring/Summer 2027 internship, and I am happy to walk you through how I did it.
    </p>
    <ButtonRow className="mt-[20px]">
      <Button href={`mailto:${profile.email}?subject=${encodeURIComponent(`About: ${about}`)}`}>Email me</Button>
      <Button href={hrefFor('resume')} variant="secondary">
        Read my resume
      </Button>
    </ButtonRow>
  </Note>
);
