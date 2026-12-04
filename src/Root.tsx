import React from 'react';
import { Composition } from 'remotion';
import { SegitigaMisterius, FPS, TOTAL_FRAMES } from './Video';
import { Episode3, TOTAL_FRAMES_EP3 } from './Video3';
import { Episode4, TOTAL_FRAMES_EP4 } from './Video4';
import { Episode5, TOTAL_FRAMES_EP5 } from './Video5';
import { Prolog, TOTAL_FRAMES_PROLOG } from './Prolog';
import { CastPreview } from './Cast';
import { CastPreview2 } from './Cast2';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="SegitigaMisteriusEp2"
        component={SegitigaMisterius}
        durationInFrames={TOTAL_FRAMES}
        fps={FPS}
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
        id="SegitigaMisteriusProlog"
        component={Prolog}
        durationInFrames={TOTAL_FRAMES_PROLOG}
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
