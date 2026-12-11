import React from 'react';
import { Composition } from 'remotion';

import {
  PrologEpisode2,
  TOTAL_FRAMES_PROLOG,
} from './VideoProlog-2';

import { SegitigaMisterius, TOTAL_FRAMES } from './Video';
import { Episode3dan4, TOTAL_FRAMES_EP34 } from './Video3dan4';
import { Episode6, TOTAL_FRAMES_EP6 } from './Video6';
import { Episode7, TOTAL_FRAMES_EP7 } from './Video7';
import { Episode3, TOTAL_FRAMES_EP3 } from './Video3';
import { Episode4, TOTAL_FRAMES_EP4 } from './Video4';
import { Episode5, TOTAL_FRAMES_EP5 } from './Video5';
import { CastPreview } from './Cast';
import { CastPreview2 } from './Cast2';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Prologdandua"
        component={PrologEpisode2}
        durationInFrames={TOTAL_FRAMES_PROLOG}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp2"
        component={SegitigaMisterius}
        durationInFrames={TOTAL_FRAMES}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="Video3dan4"
        component={Episode3dan4}
        durationInFrames={TOTAL_FRAMES_EP34}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp3"
        component={Episode3}
        durationInFrames={TOTAL_FRAMES_EP3}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp4"
        component={Episode4}
        durationInFrames={TOTAL_FRAMES_EP4}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp5"
        component={Episode5}
        durationInFrames={TOTAL_FRAMES_EP5}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp6"
        component={Episode6}
        durationInFrames={TOTAL_FRAMES_EP6}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="SegitigaMisteriusEp7"
        component={Episode7}
        durationInFrames={TOTAL_FRAMES_EP7}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="CastPreview2"
        component={CastPreview2}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
      />

      <Composition
        id="CastPreview"
        component={CastPreview}
        durationInFrames={1}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
