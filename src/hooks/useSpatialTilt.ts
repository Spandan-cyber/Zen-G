import React, { useRef } from 'react';

export function useSpatialTilt(_options?: any) {
  const cardRef = useRef<HTMLDivElement>(null);

  return {
    cardRef,
    style: {} as React.CSSProperties,
    isHovered: false,
    bind: {},
  };
}

