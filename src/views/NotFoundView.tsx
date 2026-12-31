import React from 'react';
import { hrefFor } from '../lib/hashRoute';
import { Button, ButtonRow, Container, PageIntro } from '../components/ui';

/** Shown for an address that matches no page, project or case study. */
export const NotFoundView: React.FC = () => (
  <Container>
    <PageIntro
      eyebrow="Not found"
      title="There is no page at this address"
      lead="The link may be mistyped or out of date. Everything on the site is one step from here."
    >
      <ButtonRow className="mt-[26px]">
        <Button href={hrefFor('home')}>Go to the home page</Button>
        <Button href={hrefFor('projects')} variant="secondary">
          See my projects
        </Button>
        <Button href={hrefFor('resume')} variant="secondary">
          Read my resume
        </Button>
      </ButtonRow>
    </PageIntro>
  </Container>
);
