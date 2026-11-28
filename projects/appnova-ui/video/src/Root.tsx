import React from 'react';
import { Composition } from 'remotion';
import { UIAd } from './UIAd';
import cues from './cues.json';
export const Root: React.FC = () => (
  <Composition id="AppnovaUI" component={UIAd} width={1080} height={1920} fps={cues.fps} durationInFrames={cues.durationInFrames} />
);
