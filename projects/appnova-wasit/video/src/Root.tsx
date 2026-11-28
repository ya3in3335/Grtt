import React from 'react';
import { Composition } from 'remotion';
import { Ad } from './Ad';
import spec from './spec.json';
export const Root: React.FC = () => (
  <Composition id="AppnovaWasit" component={Ad} width={spec.width} height={spec.height}
    fps={spec.fps} durationInFrames={spec.durationInFrames} />
);
