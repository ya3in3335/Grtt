import React from 'react';
import { Composition } from 'remotion';
import { PhoneAd } from './PhoneAd';
import cues from './cues.json';
export const Root: React.FC = () => (
  <Composition id="AppnovaPhone" component={PhoneAd} width={1080} height={1920} fps={cues.fps} durationInFrames={cues.durationInFrames} />
);
