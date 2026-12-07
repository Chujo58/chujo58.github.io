import type { SVGProps } from "react";
import { useLayoutEffect, useRef, useState } from 'react';

interface AutoFitSvgProps extends SVGProps<SVGSVGElement> {
  d: string;
  strokeWidth?: number;
}

interface AutoFitClipSvgProps {
  id: string;
  d: string;
}

export function AutoFitSvg({ d, strokeWidth = 0, ...props }: AutoFitSvgProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [bounds, setBounds] = useState({ viewBox: '0 0 0 0', maxWidth: 0 });

  useLayoutEffect(() => {
    if (!pathRef.current || !d) return;

    const { x, y, width, height } = pathRef.current.getBBox();
    const pad = Number(strokeWidth) / 2 || 0;

    setBounds({
      viewBox: `${x - pad} ${y - pad} ${width + pad * 2} ${height + pad * 2}`,
      maxWidth: width + pad * 2,
    });
  }, [d, strokeWidth]);

  return (
    <svg
      viewBox={bounds.viewBox}
      style={{
        display: 'block',
        width: '100%',
        maxWidth: `${bounds.maxWidth}px`,
        height: 'auto',
      }}
      {...props}
    >
      <path ref={pathRef} d={d} strokeWidth={strokeWidth} />
    </svg>
  );
}

export function AutoFitClipSvg({ id, d }: AutoFitClipSvgProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const [transform, setTransform] = useState('');

  useLayoutEffect(() => {
    if (!pathRef.current || !d) return;

    const { x, y, width, height } = pathRef.current.getBBox();
    if (!width || !height) return;

    setTransform(
      `translate(${-x / width} ${-y / height}) scale(${1 / width} ${1 / height})`,
    );
  }, [d]);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
      }}
    >
      <defs>
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={d} transform={transform} />
        </clipPath>
      </defs>
      <path ref={pathRef} d={d} />
    </svg>
  );
}
