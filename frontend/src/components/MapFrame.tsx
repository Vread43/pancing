import { ReactNode } from 'react';
import MapCompass from './MapCompass';

interface MapFrameProps {
  children: ReactNode;
  className?: string;
}

export default function MapFrame({ children, className = '' }: MapFrameProps) {
  return (
    <div className={`map-frame ${className}`}>
      <div className="map-frame-inner">
        {children}
        <div className="map-frame-compass">
          <MapCompass />
        </div>
      </div>
    </div>
  );
}
