import { useEffect, useState } from 'react';
import type { World } from '../data/types';
import { loadLabelFont } from './labelFont';
import { buildMapGeometry, type MapGeometry } from './mapGeometry';

export function useMapGeometry(world: World): MapGeometry | null {
  const [geometry, setGeometry] = useState<MapGeometry | null>(null);

  useEffect(() => {
    let isActive = true;
    void loadLabelFont().then((font) => {
      if (isActive) setGeometry(buildMapGeometry(world, font));
    });
    return () => {
      isActive = false;
    };
  }, [world]);

  return geometry;
}
