import React from 'react';
import { Composition } from 'remotion';
import { RealAd } from './RealAd';
import cues from './cues.json';
export const Root: React.FC = () => (
  <Composition id="AppnovaReal" component={RealAd} width={1080} height={1920} fps={cues.fps} durationInFrames={cues.durationInFrames} />
);
